'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, CartItem } from '../types';
import { COUPONS, Order, priceCart } from '../cart/pricing';

interface CartContextType {
  cart: CartItem[];
  /** False until the saved cart has been read, so pages do not flash an empty cart. */
  isCartReady: boolean;
  wishlist: string[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  addToCart: (product: Product, quantity?: number, selectedColor?: string) => void;
  /** Without a colour, every colour of the product is meant. */
  removeFromCart: (productId: string, color?: string) => void;
  updateQuantity: (productId: string, quantity: number, color?: string) => void;
  clearCart: () => void;
  coupon: string;
  /** False when the code does not exist. */
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  /** Orders placed in this browser, newest first. */
  orders: Order[];
  lastOrder: Order | null;
  /** Turns the cart into an order and empties it. */
  placeOrder: (details: Pick<Order, 'name' | 'email' | 'phone' | 'address' | 'shipping' | 'payment'>) => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  totalCartItems: number;
  cartSubtotal: number;
  notification: string | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartReady, setIsCartReady] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const lastOrder = orders[0] ?? null;
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Load initial cart & wishlist from localStorage on client mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('rafzo_cart');
      const savedWishlist = localStorage.getItem('rafzo_wishlist');
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      const savedCoupon = localStorage.getItem('rafzo_coupon');
      if (savedCoupon && COUPONS[savedCoupon]) setCoupon(savedCoupon);
      const savedOrders = localStorage.getItem('rafzo_orders');
      if (savedOrders) setOrders(JSON.parse(savedOrders));
    } catch {
      // ignore SSR or storage errors
    }
    setIsCartReady(true);
  }, []);

  // Save cart & wishlist changes
  useEffect(() => {
    if (!isCartReady) return;
    try {
      localStorage.setItem('rafzo_cart', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, isCartReady]);

  useEffect(() => {
    if (!isCartReady) return;
    try {
      localStorage.setItem('rafzo_wishlist', JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, isCartReady]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const addToCart = (product: Product, quantity = 1, selectedColor = product.colors[0]?.name) => {
    if (product.stock <= 0) {
      showNotification(`${product.name} is out of stock`);
      return;
    }
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.product._id === product._id && item.selectedColor === selectedColor
      );

      if (existingIndex > -1) {
        return prevCart.map((item, i) => (i === existingIndex ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) } : item));
      } else {
        return [...prevCart, { product, quantity, selectedColor }];
      }
    });

    showNotification(`Added ${product.name} to your cart`);
  };

  const isLine = (item: CartItem, productId: string, color?: string) =>
    item.product._id === productId && (color === undefined || item.selectedColor === color);

  const removeFromCart = (productId: string, color?: string) => {
    setCart((prev) => prev.filter((item) => !isLine(item, productId, color)));
  };

  const updateQuantity = (productId: string, quantity: number, color?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, color);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (isLine(item, productId, color) ? { ...item, quantity } : item))
    );
  };

  const saveCoupon = (code: string) => {
    setCoupon(code);
    try {
      localStorage.setItem('rafzo_coupon', code);
    } catch {
      // ignore
    }
  };

  const applyCoupon = (input: string) => {
    const code = input.trim().toUpperCase();
    if (!COUPONS[code]) return false;
    saveCoupon(code);
    return true;
  };

  const removeCoupon = () => saveCoupon('');

  const clearCart = () => {
    setCart([]);
    removeCoupon();
  };

  const placeOrder: CartContextType['placeOrder'] = (details) => {
    const placedAt = new Date().toISOString();
    const order: Order = {
      ...details,
      id: `RFZ-${Date.now().toString().slice(-10)}`,
      placedAt,
      steps: [placedAt],
      items: cart,
      totals: priceCart(cart, coupon, details.shipping),
    };
    const next = [order, ...orders].slice(0, 10);
    setOrders(next);
    try {
      localStorage.setItem('rafzo_orders', JSON.stringify(next));
    } catch {
      // ignore
    }
    clearCart();
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showNotification('Removed from your wishlist');
        return prev.filter((id) => id !== productId);
      } else {
        showNotification('Added to your wishlist ❤️');
        return [...prev, productId];
      }
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartReady,
        coupon,
        applyCoupon,
        removeCoupon,
        orders,
        lastOrder,
        placeOrder,
        wishlist,
        isCartOpen,
        setIsCartOpen,
        quickViewProduct,
        setQuickViewProduct,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        totalCartItems,
        cartSubtotal,
        notification,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
