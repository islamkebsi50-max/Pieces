import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { 
  Filter, 
  SlidersHorizontal, 
  X, 
  Search,
  ChevronDown,
  ChevronUp,
  Package
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { VehicleSelector } from "@/components/VehicleSelector";
import { ProductCard } from "@/components/ProductCard";
import { useVehicle } from "@/context/VehicleContext";
import type { Part, Vehicle, PartWithCompatibility } from "@shared/schema";
import { CATEGORIES } from "@shared/schema";

type SortOption = "price-asc" | "price-desc" | "name" | "newest";

export default function ProductCatalog() {
  const searchParams = useSearch();
  const params = new URLSearchParams(searchParams);
  const urlCategory = params.get("category");
  const urlSearch = params.get("search");
  const urlVehicleId = params.get("vehicleId");

  const { selectedVehicle } = useVehicle();
  const [searchQuery, setSearchQuery] = useState(urlSearch || "");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    urlCategory ? [urlCategory] : []
  );
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [vehicleSectionOpen, setVehicleSectionOpen] = useState(true);
  const [categorySectionOpen, setCategorySectionOpen] = useState(true);

  useEffect(() => {
    if (urlCategory && !selectedCategories.includes(urlCategory)) {
      setSelectedCategories([urlCategory]);
    }
  }, [urlCategory]);

  useEffect(() => {
    if (urlSearch) {
      setSearchQuery(urlSearch);
    }
  }, [urlSearch]);

  const vehicleIdToUse = urlVehicleId ? parseInt(urlVehicleId) : selectedVehicle?.id;

  const { data: parts = [], isLoading } = useQuery<Part[]>({
    queryKey: ["/api/parts"],
  });

  const { data: compatiblePartIds = [] } = useQuery<number[]>({
    queryKey: ["/api/vehicles", vehicleIdToUse, "parts"],
    enabled: !!vehicleIdToUse,
  });

  const filteredParts = useMemo(() => {
    let result = [...parts];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (part) =>
          part.name.toLowerCase().includes(query) ||
          part.description.toLowerCase().includes(query) ||
          part.oem_number.toLowerCase().includes(query) ||
          part.category.toLowerCase().includes(query)
      );
    }

    if (selectedCategories.length > 0) {
      result = result.filter((part) => selectedCategories.includes(part.category));
    }

    if (vehicleIdToUse && compatiblePartIds.length > 0) {
      result = result.filter((part) => compatiblePartIds.includes(part.id));
    }

    if (inStockOnly) {
      result = result.filter((part) => part.stock > 0);
    }

    result = result.filter(
      (part) => part.price >= priceRange[0] && part.price <= priceRange[1]
    );

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "newest":
        result.sort((a, b) => b.id - a.id);
        break;
    }

    return result;
  }, [parts, searchQuery, selectedCategories, vehicleIdToUse, compatiblePartIds, inStockOnly, priceRange, sortBy]);

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setInStockOnly(false);
    setPriceRange([0, 1000]);
  };

  const activeFiltersCount =
    selectedCategories.length +
    (inStockOnly ? 1 : 0) +
    (priceRange[0] > 0 || priceRange[1] < 1000 ? 1 : 0) +
    (searchQuery ? 1 : 0);

  const FilterContent = () => (
    <div className="space-y-6">
      <Collapsible open={vehicleSectionOpen} onOpenChange={setVehicleSectionOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between px-0 font-semibold">
            Vehicle Filter
            {vehicleSectionOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4">
          <VehicleSelector compact />
        </CollapsibleContent>
      </Collapsible>

      <Collapsible open={categorySectionOpen} onOpenChange={setCategorySectionOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between px-0 font-semibold">
            Categories
            {categorySectionOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4 space-y-2">
          {CATEGORIES.map((category) => (
            <label
              key={category}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Checkbox
                checked={selectedCategories.includes(category)}
                onCheckedChange={() => toggleCategory(category)}
                data-testid={`checkbox-category-${category.toLowerCase().replace(/\s+/g, "-")}`}
              />
              <span className="text-sm">{category}</span>
            </label>
          ))}
        </CollapsibleContent>
      </Collapsible>

      <div className="space-y-4">
        <h3 className="font-semibold">Availability</h3>
        <label className="flex items-center gap-2 cursor-pointer">
          <Checkbox
            checked={inStockOnly}
            onCheckedChange={(checked) => setInStockOnly(checked === true)}
            data-testid="checkbox-in-stock"
          />
          <span className="text-sm">In Stock Only</span>
        </label>
      </div>

      {activeFiltersCount > 0 && (
        <Button
          variant="outline"
          className="w-full"
          onClick={clearFilters}
          data-testid="button-clear-filters"
        >
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="hidden lg:block w-64 shrink-0">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Filter className="w-5 h-5" />
                  <h2 className="font-semibold text-lg">Filters</h2>
                </div>
                <FilterContent />
              </CardContent>
            </Card>
          </aside>

          <main className="flex-1">
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search parts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-catalog-search"
                />
              </div>
              <div className="flex gap-2">
                <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="lg:hidden">
                      <SlidersHorizontal className="w-4 h-4 mr-2" />
                      Filters
                      {activeFiltersCount > 0 && (
                        <Badge className="ml-2">{activeFiltersCount}</Badge>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80">
                    <SheetHeader>
                      <SheetTitle className="flex items-center gap-2">
                        <Filter className="w-5 h-5" />
                        Filters
                      </SheetTitle>
                    </SheetHeader>
                    <div className="mt-6">
                      <FilterContent />
                    </div>
                  </SheetContent>
                </Sheet>

                <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                  <SelectTrigger className="w-44" data-testid="select-sort">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Name (A-Z)</SelectItem>
                    <SelectItem value="price-asc">Price: Low to High</SelectItem>
                    <SelectItem value="price-desc">Price: High to Low</SelectItem>
                    <SelectItem value="newest">Newest First</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(selectedCategories.length > 0 || selectedVehicle || searchQuery) && (
              <div className="flex flex-wrap gap-2 mb-6">
                {searchQuery && (
                  <Badge variant="secondary" className="gap-1">
                    Search: {searchQuery}
                    <button
                      onClick={() => setSearchQuery("")}
                      className="ml-1 rounded-full hover:bg-muted p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                )}
                {selectedCategories.map((category) => (
                  <Badge key={category} variant="secondary" className="gap-1">
                    {category}
                    <button
                      onClick={() => toggleCategory(category)}
                      className="ml-1 rounded-full hover:bg-muted p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                {selectedVehicle && (
                  <Badge variant="secondary" className="gap-1">
                    {selectedVehicle.year} {selectedVehicle.make} {selectedVehicle.model}
                  </Badge>
                )}
              </div>
            )}

            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground" data-testid="text-results-count">
                {isLoading ? (
                  "Loading..."
                ) : (
                  <>
                    Showing <span className="font-medium text-foreground">{filteredParts.length}</span>{" "}
                    {filteredParts.length === 1 ? "part" : "parts"}
                  </>
                )}
              </p>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 9 }).map((_, i) => (
                  <Card key={i} className="flex flex-col">
                    <Skeleton className="aspect-square rounded-t-md" />
                    <CardContent className="p-4 space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-5 w-full" />
                      <Skeleton className="h-4 w-24" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredParts.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Package className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">No parts found</h3>
                  <p className="text-muted-foreground mb-4 max-w-sm">
                    We couldn't find any parts matching your criteria. Try adjusting your filters or search query.
                  </p>
                  <Button onClick={clearFilters} data-testid="button-clear-all">
                    Clear All Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredParts.map((part) => (
                  <ProductCard
                    key={part.id}
                    part={part}
                    isCompatible={
                      vehicleIdToUse
                        ? compatiblePartIds.includes(part.id)
                        : undefined
                    }
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
