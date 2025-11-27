import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { 
  ArrowRight, 
  Truck, 
  Shield, 
  CreditCard, 
  Wrench,
  Car,
  Cog,
  Filter,
  Zap,
  CircleDot,
  Gauge,
  Fan,
  Fuel,
  Square
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { VehicleSelector } from "@/components/VehicleSelector";
import { ProductCard } from "@/components/ProductCard";
import { useVehicle } from "@/context/VehicleContext";
import type { Part, Vehicle } from "@shared/schema";
import { CATEGORIES } from "@shared/schema";

interface Brand {
  id: number;
  name: string;
  logo_url: string | null;
}

const CATEGORY_ICONS: Record<string, typeof Wrench> = {
  "Engine Parts": Cog,
  "Brakes": CircleDot,
  "Filters": Filter,
  "Electrical": Zap,
  "Suspension": Gauge,
  "Transmission": Wrench,
  "Exhaust": Fan,
  "Cooling": Fan,
  "Fuel System": Fuel,
  "Body Parts": Square,
};

export default function HomePage() {
  const [, setLocation] = useLocation();
  const { selectedVehicle } = useVehicle();

  const { data: popularParts = [], isLoading: partsLoading } = useQuery<Part[]>({
    queryKey: ["/api/parts"],
  });

  const { data: brands = [], isLoading: brandsLoading } = useQuery<Brand[]>({
    queryKey: ["/api/brands"],
  });

  const handleVehicleSelect = (vehicle: Vehicle | null) => {
    if (vehicle) {
      setLocation(`/catalog?vehicleId=${vehicle.id}`);
    }
  };

  const handleBrandClick = (brandName: string) => {
    setLocation(`/catalog?make=${encodeURIComponent(brandName)}`);
  };

  return (
    <div className="min-h-screen">
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-accent/10 overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%239C92AC%22%20fill-opacity%3D%220.03%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50"></div>
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 relative">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4" data-testid="text-hero-title">
              Find the Right Parts
              <br />
              <span className="text-primary">for Your Vehicle</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Premium quality auto parts with OEM compatibility matching. 
              Shop with confidence from our extensive catalog.
            </p>
          </div>

          <Card className="max-w-3xl mx-auto">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Car className="w-5 h-5 text-primary" />
                <h2 className="font-semibold">Select Your Vehicle</h2>
              </div>
              <VehicleSelector onVehicleSelect={handleVehicleSelect} />
              <div className="mt-4 flex justify-center">
                <Button asChild size="lg">
                  <Link href="/catalog" data-testid="link-find-parts">
                    <Wrench className="w-4 h-4 mr-2" />
                    Find Compatible Parts
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-2" data-testid="text-brands-title">
              Shop by Brand
            </h2>
            <p className="text-muted-foreground">
              Browse parts for your favorite vehicle brands
            </p>
          </div>

          {brandsLoading ? (
            <div className="flex gap-4 overflow-x-auto pb-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex-shrink-0">
                  <Skeleton className="w-24 h-32 rounded-lg" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 scroll-smooth">
              {brands.map((brand) => (
                <button
                  key={brand.id}
                  onClick={() => handleBrandClick(brand.name)}
                  className="flex-shrink-0"
                  data-testid={`brand-card-${brand.name.toLowerCase()}`}
                >
                  <Card className="w-24 h-32 hover-elevate cursor-pointer transition-transform">
                    <CardContent className="p-3 h-full flex flex-col items-center justify-center text-center gap-2">
                      {brand.logo_url ? (
                        <img
                          src={brand.logo_url}
                          alt={brand.name}
                          className="w-14 h-14 object-contain"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                          <Car className="w-6 h-6 text-primary" />
                        </div>
                      )}
                      <span className="text-xs font-semibold leading-tight">{brand.name}</span>
                    </CardContent>
                  </Card>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-12 border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Truck className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Free Shipping</h3>
                <p className="text-sm text-muted-foreground">On orders over $100</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Quality Guarantee</h3>
                <p className="text-sm text-muted-foreground">OEM-spec parts warranty</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <CreditCard className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Secure Checkout</h3>
                <p className="text-sm text-muted-foreground">Encrypted payments</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold" data-testid="text-categories-title">
                Shop by Category
              </h2>
              <p className="text-muted-foreground mt-1">
                Browse our complete selection of auto parts
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category] || Wrench;
              return (
                <Link
                  key={category}
                  href={`/catalog?category=${encodeURIComponent(category)}`}
                >
                  <Card className="group hover-elevate cursor-pointer h-full">
                    <CardContent className="p-4 flex flex-col items-center text-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Icon className="w-7 h-7 text-primary" />
                      </div>
                      <span className="font-medium text-sm">{category}</span>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-accent/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold" data-testid="text-popular-title">
                Popular Parts
              </h2>
              <p className="text-muted-foreground mt-1">
                Best-selling auto parts from our catalog
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/catalog" data-testid="link-view-all">
                View All
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>

          {partsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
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
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {popularParts.slice(0, 8).map((part) => (
                <ProductCard key={part.id} part={part} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <Card className="bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                Need Help Finding Parts?
              </h2>
              <p className="text-primary-foreground/80 mb-6 max-w-xl mx-auto">
                Our vehicle compatibility system makes it easy to find the exact parts 
                that fit your car. Select your vehicle and we'll show you what works.
              </p>
              <Button variant="secondary" size="lg" asChild>
                <Link href="/catalog" data-testid="link-browse-catalog">
                  Browse Full Catalog
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      <footer className="border-t py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
                  <Wrench className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-bold">AutoParts Pro</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Your trusted source for quality auto parts and accessories.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <nav className="flex flex-col gap-2">
                <Link href="/catalog" className="text-sm text-muted-foreground hover:text-foreground">
                  All Parts
                </Link>
                <Link href="/catalog?category=Engine%20Parts" className="text-sm text-muted-foreground hover:text-foreground">
                  Engine Parts
                </Link>
                <Link href="/catalog?category=Brakes" className="text-sm text-muted-foreground hover:text-foreground">
                  Brakes
                </Link>
              </nav>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Customer Service</h4>
              <nav className="flex flex-col gap-2">
                <span className="text-sm text-muted-foreground">Contact Us</span>
                <span className="text-sm text-muted-foreground">Shipping Info</span>
                <span className="text-sm text-muted-foreground">Returns</span>
              </nav>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>1-800-AUTO-PARTS</p>
                <p>support@autopartspro.com</p>
              </div>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} AutoParts Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
