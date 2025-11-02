'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

interface CartItem {
  cartItemId: string; // Unique ID for this cart item (productId + variantId combination)
  productId: string;
  title: string;
  price: number;
  quantity: number;
  image?: string;
  slug?: string;
  variantName?: string;
  variantId?: string;
  formData?: Record<string, any>; // Custom form data
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity' | 'cartItemId'> & { quantity?: number }) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  getCartCount: () => number;
  getCartTotal: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load cart from localStorage
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        // Migrate old cart format to new format with cartItemId
        const migratedCart = parsed.map((item: any) => ({
          ...item,
          cartItemId: item.cartItemId || `${item.productId}-${item.variantId || 'default'}`,
        }));
        setCart(migratedCart);
      } catch (error) {
        console.error('Error loading cart:', error);
      }
    }
  }, []);

  // Save to localStorage whenever cart changes
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('cart', JSON.stringify(cart));
      // Dispatch custom event for header update
      window.dispatchEvent(new Event('cartUpdated'));
    }
  }, [cart, mounted]);

  const addToCart = (item: Omit<CartItem, 'quantity' | 'cartItemId'> & { quantity?: number }) => {
    setCart((prev) => {
      // Generate unique cart item ID from productId + variantId
      const cartItemId = `${item.productId}-${item.variantId || 'default'}`;
      
      // Find existing item with same cartItemId
      const existingItem = prev.find((i) => i.cartItemId === cartItemId);
      
      if (existingItem) {
        const updated = prev.map((i) =>
          i.cartItemId === cartItemId
            ? { ...i, quantity: i.quantity + (item.quantity || 1) }
            : i
        );
        toast.success('تعداد محصول در سبد خرید به‌روز شد');
        return updated;
      } else {
        toast.success('محصول به سبد خرید اضافه شد');
        return [...prev, { ...item, quantity: item.quantity || 1, cartItemId }];
      }
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
    toast.success('محصول از سبد حذف شد');
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
  };

  const getCartCount = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartCount,
        getCartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

