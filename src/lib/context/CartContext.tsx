'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Product, CartItem } from '../types';
import { toCartProduct } from '../data/catalog';
import { Order, priceCart } from '../cart/pricing';
import { useCatalog } from './CatalogContext';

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
  couponPercent: number;
  /** Answers with what is wrong with the code, or with nothing when it counts. */
  applyCoupon: (code: string) => Promise<string>;
  removeCoupon: () => void;
  /** Orders placed in this browser, newest first. */
  orders: Order[];
  lastOrder: Order | null;
  /** Sends the cart to the shop as an order and empties it. Answers with what went wrong, or with nothing. */
  placeOrder: (details: OrderDetails) => Promise<string>;
  /** Takes over what the shop knows about an order that was placed in this browser. */
  updateOrder: (order: Order) => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  totalCartItems: number;
  cartSubtotal: number;
  notification: string | null;
}

export type OrderDetails = Pick<Order, 'name' | 'email' | 'phone' | 'shipping' | 'payment'> & { street: string; city: string; postalCode: string };

const NO_COUPON = { code: '', percent: 0 };
const OFFLINE = 'The shop did not answer. Check your connection and try again.';

/** Sends JSON and reads the answer. */
async function post<T>(address: string, body: unknown): Promise<{ data?: T; error?: string; changed?: boolean }> {
  try {
    const response = await fetch(address, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const answer = await response.json();
    return response.ok ? { data: answer } : { error: answer.error ?? OFFLINE, changed: answer.changed };
  } catch {
    return { error: OFFLINE };
  }
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { products } = useCatalog();
  const [saved, setCart] = useState<CartItem[]>([]);
  // The cart was saved on another day, so name, price, picture and stock come from the shop as it is now
  const cart = useMemo(
    () =>
      saved.map((item) => {
        const now = products.find(({ slug }) => slug === item.product.slug);
        if (!now) return item;
        return { ...item, product: toCartProduct(now), quantity: now.stock > 0 ? Math.min(item.quantity, now.stock) : item.quantity };
      }),
    [saved, products]
  );
  const [isCartReady, setIsCartReady] = useState(false);
  const [coupon, setCoupon] = useState(NO_COUPON);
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
      // It may have ended since the last visit
      if (savedCoupon) post<typeof NO_COUPON>('/api/coupon', { code: savedCoupon }).then(({ data }) => data && setCoupon(data));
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
      localStorage.setItem('rafzo_cart', JSON.stringify(saved));
    } catch {
      // ignore
    }
  }, [saved, isCartReady]);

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

  const saveCoupon = (next: typeof NO_COUPON) => {
    setCoupon(next);
    try {
      localStorage.setItem('rafzo_coupon', next.code);
    } catch {
      // ignore
    }
  };

  const applyCoupon = async (code: string) => {
    if (!code.trim()) return 'Enter a coupon code';
    const { data, error = '' } = await post<typeof NO_COUPON>('/api/coupon', { code });
    if (data) saveCoupon(data);
    return error;
  };

  const removeCoupon = () => saveCoupon(NO_COUPON);

  const clearCart = () => {
    setCart([]);
    removeCoupon();
  };

  const saveOrders = (next: Order[]) => {
    setOrders(next);
    try {
      localStorage.setItem('rafzo_orders', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const placeOrder: CartContextType['placeOrder'] = async (details) => {
    const { data, error = '', changed } = await post<Order>('/api/orders', {
      ...details,
      coupon: coupon.code,
      items: cart.map(({ product, quantity, selectedColor }) => ({ slug: product.slug, quantity, color: selectedColor })),
      // The shop adds up itself. If it comes to another total, the customer sees that one before ordering.
      total: priceCart(cart, coupon.percent, details.shipping).total,
    });
    if (!data) {
      if (changed) {
        router.refresh();
        if (coupon.code) post<typeof NO_COUPON>('/api/coupon', { code: coupon.code }).then((answer) => !answer.data && removeCoupon());
      }
      return error;
    }
    saveOrders([data, ...orders].slice(0, 10));
    clearCart();
    return '';
  };

  const updateOrder = (order: Order) => {
    if (orders.some(({ id }) => id === order.id)) saveOrders(orders.map((old) => (old.id === order.id ? order : old)));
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
        coupon: coupon.code,
        couponPercent: coupon.percent,
        applyCoupon,
        removeCoupon,
        orders,
        lastOrder,
        placeOrder,
        updateOrder,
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
