import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Car, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useVehicle } from "@/context/VehicleContext";
import type { Vehicle } from "@shared/schema";

// Fallback data
const FALLBACK_MAKES = ["Toyota", "BMW", "Ford", "Mercedes-Benz", "Peugeot", "Renault", "Volkswagen", "Honda", "Chevrolet", "Hyundai", "Kia", "Nissan"];
const FALLBACK_MODELS: Record<string, string[]> = {
  "Toyota": ["Corolla", "Camry", "Hilux", "Yaris", "Land Cruiser"],
  "BMW": ["1 Series", "3 Series", "5 Series", "X1", "X3"],
  "Ford": ["Fiesta", "Focus", "Fusion", "Mustang", "F-150"],
  "Mercedes-Benz": ["A-Class", "C-Class", "E-Class", "S-Class", "CLA"],
  "Peugeot": ["206", "207", "208", "301", "307"],
  "Renault": ["Clio", "Megane", "Symbol", "Kangoo", "Logan"],
  "Volkswagen": ["Golf", "Polo", "Passat", "Tiguan", "Caddy"],
  "Honda": ["Civic", "Accord", "CR-V", "City"],
  "Chevrolet": ["Spark", "Sail", "Cruze", "Captiva", "Malibu"],
  "Hyundai": ["Accent", "Elantra", "Sonata", "Tucson", "Santa Fe"],
  "Kia": ["Picanto", "Rio", "Cerato", "Sportage", "Sorento"],
  "Nissan": ["Sunny", "Sentra", "Micra", "Juke", "Qashqai"],
};
const FALLBACK_YEARS = Array.from({ length: 26 }, (_, i) => 2025 - i);

interface VehicleSelectorProps {
  onVehicleSelect?: (vehicle: Vehicle | null) => void;
  compact?: boolean;
}

export function VehicleSelector({ onVehicleSelect, compact = false }: VehicleSelectorProps) {
  const { selectedVehicle, setSelectedVehicle } = useVehicle();
  const [selectedMake, setSelectedMake] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  // Load Makes with timeout fallback
  useEffect(() => {
    console.log("🔄 Loading makes...");
    setIsLoading(true);
    
    const timeoutId = setTimeout(() => {
      console.warn("⏱️  API timeout - using fallback makes");
      setMakes(FALLBACK_MAKES);
      setUsingFallback(true);
      setIsLoading(false);
    }, 2000);

    fetch("/api/vehicles/makes")
      .then(res => res.json())
      .then(data => {
        clearTimeout(timeoutId);
        if (Array.isArray(data) && data.length > 0) {
          console.log("✓ Makes loaded from API:", data);
          setMakes(data);
          setUsingFallback(false);
        } else {
          console.log("✓ API returned empty, using fallback");
          setMakes(FALLBACK_MAKES);
          setUsingFallback(true);
        }
        setIsLoading(false);
      })
      .catch(err => {
        clearTimeout(timeoutId);
        console.error("✗ Error loading makes, using fallback:", err);
        setMakes(FALLBACK_MAKES);
        setUsingFallback(true);
        setIsLoading(false);
      });
  }, []);

  // Load Models when Make changes
  useEffect(() => {
    if (!selectedMake) {
      setModels([]);
      return;
    }
    
    console.log(`🔄 Loading models for ${selectedMake}...`);
    const timeoutId = setTimeout(() => {
      console.warn(`⏱️  Models API timeout for ${selectedMake} - using fallback`);
      setModels(FALLBACK_MODELS[selectedMake] || []);
    }, 2000);

    fetch(`/api/vehicles/models?make=${encodeURIComponent(selectedMake)}`)
      .then(res => res.json())
      .then(data => {
        clearTimeout(timeoutId);
        if (Array.isArray(data) && data.length > 0) {
          console.log(`✓ Models loaded for ${selectedMake}:`, data);
          setModels(data);
        } else {
          console.log(`✓ API returned empty for ${selectedMake}, using fallback`);
          setModels(FALLBACK_MODELS[selectedMake] || []);
        }
      })
      .catch(err => {
        clearTimeout(timeoutId);
        console.error(`✗ Error loading models for ${selectedMake}, using fallback:`, err);
        setModels(FALLBACK_MODELS[selectedMake] || []);
      });
  }, [selectedMake]);

  // Load Years when Make and Model change
  useEffect(() => {
    if (!selectedMake || !selectedModel) {
      setYears([]);
      return;
    }
    
    console.log(`🔄 Loading years for ${selectedMake} ${selectedModel}...`);
    const timeoutId = setTimeout(() => {
      console.warn(`⏱️  Years API timeout - using fallback`);
      setYears(FALLBACK_YEARS);
    }, 2000);

    fetch(`/api/vehicles/years?make=${encodeURIComponent(selectedMake)}&model=${encodeURIComponent(selectedModel)}`)
      .then(res => res.json())
      .then(data => {
        clearTimeout(timeoutId);
        if (Array.isArray(data) && data.length > 0) {
          console.log(`✓ Years loaded for ${selectedMake} ${selectedModel}:`, data);
          setYears(data);
        } else {
          console.log(`✓ API returned empty for years, using fallback`);
          setYears(FALLBACK_YEARS);
        }
      })
      .catch(err => {
        clearTimeout(timeoutId);
        console.error(`✗ Error loading years, using fallback:`, err);
        setYears(FALLBACK_YEARS);
      });
  }, [selectedMake, selectedModel]);

  const matchedVehicle: Vehicle | null = selectedMake && selectedModel && selectedYear
    ? {
        id: 0,
        make: selectedMake,
        model: selectedModel,
        year: parseInt(selectedYear),
        engine_type: "",
      }
    : null;

  useEffect(() => {
    setSelectedModel("");
    setSelectedYear("");
  }, [selectedMake]);

  useEffect(() => {
    setSelectedYear("");
  }, [selectedModel]);

  useEffect(() => {
    if (matchedVehicle) {
      setSelectedVehicle(matchedVehicle);
      onVehicleSelect?.(matchedVehicle);
    }
  }, [matchedVehicle, setSelectedVehicle, onVehicleSelect]);

  // Debug: Log when component mounts
  useEffect(() => {
    console.log("🚗 VehicleSelector component mounted - " + (usingFallback ? "Using FALLBACK data" : "Using API data"));
    console.log("Current makes:", makes);
  }, []);

  const handleMakeChange = (value: string) => {
    setSelectedMake(value);
    setSelectedVehicle(null);
  };

  const handleModelChange = (value: string) => {
    setSelectedModel(value);
    setSelectedVehicle(null);
  };

  const handleYearChange = (value: string) => {
    setSelectedYear(value);
  };

  const clearSelection = () => {
    setSelectedMake("");
    setSelectedModel("");
    setSelectedYear("");
    setSelectedVehicle(null);
    onVehicleSelect?.(null);
  };

  if (selectedVehicle && compact) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="gap-2 py-1.5 px-3">
          <Car className="w-3 h-3" />
          {selectedVehicle.year} {selectedVehicle.make} {selectedVehicle.model}
          <button
            onClick={clearSelection}
            className="ml-1 rounded-full p-0.5 hover:bg-muted"
            data-testid="button-clear-vehicle"
          >
            <X className="w-3 h-3" />
          </button>
        </Badge>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-4 ${compact ? "sm:flex-row sm:items-end" : ""}`}>
      <div className={`grid gap-4 ${compact ? "sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-3"}`}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Make</label>
          <Select value={selectedMake} onValueChange={handleMakeChange} disabled={isLoading}>
            <SelectTrigger data-testid="select-make">
              <SelectValue placeholder="Select make" />
            </SelectTrigger>
            <SelectContent>
              {makes.map((make) => (
                <SelectItem key={make} value={make}>
                  {make}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Model</label>
          <Select
            value={selectedModel}
            onValueChange={handleModelChange}
            disabled={!selectedMake || isLoading}
          >
            <SelectTrigger data-testid="select-model">
              <SelectValue placeholder="Select model" />
            </SelectTrigger>
            <SelectContent>
              {models.map((model) => (
                <SelectItem key={model} value={model}>
                  {model}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Year</label>
          <Select
            value={selectedYear}
            onValueChange={handleYearChange}
            disabled={!selectedModel || isLoading}
          >
            <SelectTrigger data-testid="select-year">
              <SelectValue placeholder="Select year" />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedVehicle && !compact && (
        <div className="flex items-center justify-between p-3 bg-accent rounded-md">
          <div className="flex items-center gap-2">
            <Car className="w-5 h-5 text-primary" />
            <span className="font-medium">
              {selectedVehicle.year} {selectedVehicle.make} {selectedVehicle.model}
            </span>
            <span className="text-sm text-muted-foreground">
              ({selectedVehicle.engine_type})
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearSelection}
            data-testid="button-clear-vehicle-selection"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
