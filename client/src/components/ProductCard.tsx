import { Link } from "wouter";
import { ShoppingCart, Package, AlertCircle } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/context/CartContext";
import type { Part } from "@shared/schema";

interface ProductCardProps {
  part: Part;
  isCompatible?: boolean;
}

export function ProductCard({ part, isCompatible }: ProductCardProps) {
  const { addItem } = useCart();

  const getStockStatus = () => {
    if (part.stock === 0) {
      return { label: "Out of Stock", variant: "destructive" as const, color: "text-destructive" };
    }
    if (part.stock <= 10) {
      return { label: `Only ${part.stock} left`, variant: "secondary" as const, color: "text-orange-500" };
    }
    return { label: "In Stock", variant: "secondary" as const, color: "text-green-600 dark:text-green-400" };
  };

  const stockStatus = getStockStatus();

  return (
    <Card className="group flex flex-col h-full hover-elevate transition-all duration-200" data-testid={`card-product-${part.id}`}>
      <Link href={`/product/${part.id}`}>
        <div className="relative aspect-square bg-muted rounded-t-md overflow-hidden">
          {part.image_url ? (
            <img
              src={part.image_url}
              alt={part.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="w-16 h-16 text-muted-foreground/40" />
            </div>
          )}
          {isCompatible !== undefined && (
            <div className="absolute top-2 right-2">
              <Badge variant={isCompatible ? "default" : "secondary"}>
                {isCompatible ? "Compatible" : "Check Fit"}
              </Badge>
            </div>
          )}
        </div>
      </Link>

      <CardContent className="flex-1 p-4">
        <Link href={`/product/${part.id}`}>
          <div className="space-y-2">
            <Badge variant="outline" className="text-xs">
              {part.category}
            </Badge>
            <h3 className="font-semibold text-base line-clamp-2 group-hover:text-primary transition-colors" data-testid={`text-product-name-${part.id}`}>
              {part.name}
            </h3>
            <p className="text-xs font-mono text-muted-foreground" data-testid={`text-oem-${part.id}`}>
              OEM: {part.oem_number}
            </p>
          </div>
        </Link>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex flex-col gap-3">
        <div className="flex items-center justify-between w-full">
          <span className="text-xl font-bold" data-testid={`text-price-${part.id}`}>
            ${part.price.toFixed(2)}
          </span>
          <span className={`text-xs font-medium ${stockStatus.color}`} data-testid={`text-stock-${part.id}`}>
            {stockStatus.label}
          </span>
        </div>
        <Button
          className="w-full"
          disabled={part.stock === 0}
          onClick={(e) => {
            e.preventDefault();
            addItem(part);
          }}
          data-testid={`button-add-to-cart-${part.id}`}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {part.stock === 0 ? "Out of Stock" : "Add to Cart"}
        </Button>
      </CardFooter>
    </Card>
  );
}
