import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { 
  ShoppingCart, 
  ChevronLeft, 
  Package, 
  Check, 
  AlertCircle,
  Minus,
  Plus,
  Car,
  Truck,
  Shield,
  RotateCcw
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCart } from "@/context/CartContext";
import { ProductCard } from "@/components/ProductCard";
import type { Part, Vehicle } from "@shared/schema";

interface PartWithVehicles extends Part {
  compatibleVehicles?: Vehicle[];
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

  const { data: part, isLoading, error } = useQuery<PartWithVehicles>({
    queryKey: ["/api/parts", id],
  });

  const { data: compatibleVehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["/api/parts", id, "vehicles"],
    enabled: !!id,
  });

  const { data: allParts = [] } = useQuery<Part[]>({
    queryKey: ["/api/parts"],
  });

  const relatedParts = allParts.filter(
    (p) => p.category === part?.category && p.id !== part?.id
  );

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !part) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8 text-destructive" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Part Not Found</h1>
        <p className="text-muted-foreground mb-4">
          The part you're looking for doesn't exist or has been removed.
        </p>
        <Button asChild>
          <Link href="/catalog">Back to Catalog</Link>
        </Button>
      </div>
    );
  }

  const getStockStatus = () => {
    if (part.stock === 0) {
      return { 
        label: "Out of Stock", 
        color: "text-destructive", 
        bgColor: "bg-destructive/10",
        icon: AlertCircle 
      };
    }
    if (part.stock <= 10) {
      return { 
        label: `Only ${part.stock} left`, 
        color: "text-orange-600 dark:text-orange-400", 
        bgColor: "bg-orange-100 dark:bg-orange-900/30",
        icon: AlertCircle 
      };
    }
    return { 
      label: "In Stock", 
      color: "text-green-600 dark:text-green-400", 
      bgColor: "bg-green-100 dark:bg-green-900/30",
      icon: Check 
    };
  };

  const stockStatus = getStockStatus();
  const StockIcon = stockStatus.icon;

  const handleAddToCart = () => {
    addItem(part, quantity);
    setQuantity(1);
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/catalog">
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Catalog
          </Link>
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <Card className="overflow-hidden">
              <div className="aspect-square bg-muted flex items-center justify-center">
                {part.image_url ? (
                  <img
                    src={part.image_url}
                    alt={part.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Package className="w-32 h-32 text-muted-foreground/30" />
                )}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div>
              <Badge variant="outline" className="mb-3">
                {part.category}
              </Badge>
              <h1 className="text-3xl font-bold mb-2" data-testid="text-product-name">
                {part.name}
              </h1>
              <p className="font-mono text-sm text-muted-foreground" data-testid="text-product-oem">
                OEM: {part.oem_number}
              </p>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold" data-testid="text-product-price">
                ${part.price.toFixed(2)}
              </span>
            </div>

            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md ${stockStatus.bgColor}`}>
              <StockIcon className={`w-4 h-4 ${stockStatus.color}`} />
              <span className={`font-medium ${stockStatus.color}`} data-testid="text-product-stock">
                {stockStatus.label}
              </span>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">Quantity:</span>
                <div className="flex items-center border rounded-md">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-none"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    data-testid="button-decrease-quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-12 text-center" data-testid="text-quantity">
                    {quantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-none"
                    onClick={() => setQuantity(Math.min(part.stock, quantity + 1))}
                    disabled={quantity >= part.stock}
                    data-testid="button-increase-quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full"
                disabled={part.stock === 0}
                onClick={handleAddToCart}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {part.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="flex items-center gap-3 text-sm">
                <Truck className="w-5 h-5 text-primary" />
                <span>Free shipping over $100</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Shield className="w-5 h-5 text-primary" />
                <span>Quality guaranteed</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <RotateCcw className="w-5 h-5 text-primary" />
                <span>30-day returns</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Check className="w-5 h-5 text-primary" />
                <span>OEM-spec quality</span>
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="description" className="mt-12">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="description" data-testid="tab-description">
              Description
            </TabsTrigger>
            <TabsTrigger value="specifications" data-testid="tab-specifications">
              Specifications
            </TabsTrigger>
            <TabsTrigger value="compatibility" data-testid="tab-compatibility">
              Compatible Vehicles
            </TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <p className="text-muted-foreground leading-relaxed" data-testid="text-product-description">
                  {part.description}
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="specifications" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">OEM Number</TableCell>
                      <TableCell className="font-mono">{part.oem_number}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Category</TableCell>
                      <TableCell>{part.category}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Stock</TableCell>
                      <TableCell>{part.stock} units</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="compatibility" className="mt-6">
            <Card>
              <CardContent className="p-6">
                {compatibleVehicles.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Car className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No specific vehicle compatibility data available.</p>
                    <p className="text-sm mt-1">This part may be universal or compatibility is pending.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Year</TableHead>
                        <TableHead>Make</TableHead>
                        <TableHead>Model</TableHead>
                        <TableHead>Engine</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {compatibleVehicles.map((vehicle) => (
                        <TableRow key={vehicle.id}>
                          <TableCell>{vehicle.year}</TableCell>
                          <TableCell>{vehicle.make}</TableCell>
                          <TableCell>{vehicle.model}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {vehicle.engine_type}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {relatedParts.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold mb-6">Related Parts</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {relatedParts
                .filter((p) => p.id !== part.id)
                .slice(0, 4)
                .map((relatedPart) => (
                  <ProductCard key={relatedPart.id} part={relatedPart} />
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
