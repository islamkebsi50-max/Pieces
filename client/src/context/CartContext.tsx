import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Part, CartItem } from "@shared/schema";

interface CartContextType {
  items: CartItem[];
  addItem: (part: Part, quantity?: number) => void;
  removeItem: (partId: number) => void;
  updateQuantity: (partId: number, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addItem = useCallback((part: Part, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.part.id === part.id);
      if (existing) {
        return prev.map((item) =>
          item.part.id === part.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, item.part.stock) }
            : item
        );
      }
      return [...prev, { part, quantity: Math.min(quantity, part.stock) }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((partId: number) => {
    setItems((prev) => prev.filter((item) => item.part.id !== partId));
  }, []);

  const updateQuantity = useCallback((partId: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(partId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.part.id === partId
          ? { ...item, quantity: Math.min(quantity, item.part.stock) }
          : item
      )
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getTotal = useCallback(() => {
    return items.reduce((sum, item) => sum + item.part.price * item.quantity, 0);
  }, [items]);

  const getItemCount = useCallback(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getTotal,
        getItemCount,
        isOpen,
        setIsOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
