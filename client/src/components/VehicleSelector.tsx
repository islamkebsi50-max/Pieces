import { useState, useEffect, useMemo } from "react";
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

interface VehicleSelectorProps {
  onVehicleSelect?: (vehicle: Vehicle | null) => void;
  compact?: boolean;
}

export function VehicleSelector({ onVehicleSelect, compact = false }: VehicleSelectorProps) {
  const { selectedVehicle, setSelectedVehicle } = useVehicle();
  const [selectedMake, setSelectedMake] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");

  const { data: vehicles = [], isLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const makes = useMemo(() => {
    const uniqueMakes = Array.from(new Set(vehicles.map((v) => v.make)));
    return uniqueMakes.sort();
  }, [vehicles]);

  const models = useMemo(() => {
    if (!selectedMake) return [];
    const filteredModels = vehicles
      .filter((v) => v.make === selectedMake)
      .map((v) => v.model);
    return Array.from(new Set(filteredModels)).sort();
  }, [vehicles, selectedMake]);

  const years = useMemo(() => {
    if (!selectedMake || !selectedModel) return [];
    const filteredYears = vehicles
      .filter((v) => v.make === selectedMake && v.model === selectedModel)
      .map((v) => v.year);
    return Array.from(new Set(filteredYears)).sort((a, b) => b - a);
  }, [vehicles, selectedMake, selectedModel]);

  const matchedVehicle = useMemo(() => {
    if (!selectedMake || !selectedModel || !selectedYear) return null;
    return vehicles.find(
      (v) =>
        v.make === selectedMake &&
        v.model === selectedModel &&
        v.year === parseInt(selectedYear)
    ) || null;
  }, [vehicles, selectedMake, selectedModel, selectedYear]);

  useEffect(() => {
    if (matchedVehicle) {
      setSelectedVehicle(matchedVehicle);
      onVehicleSelect?.(matchedVehicle);
    }
  }, [matchedVehicle, setSelectedVehicle, onVehicleSelect]);

  const handleMakeChange = (value: string) => {
    setSelectedMake(value);
    setSelectedModel("");
    setSelectedYear("");
    setSelectedVehicle(null);
  };

  const handleModelChange = (value: string) => {
    setSelectedModel(value);
    setSelectedYear("");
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
