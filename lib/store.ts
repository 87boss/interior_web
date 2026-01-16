import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
};

type UserState = {
  isLoggedIn: boolean;
  isVip: boolean;
  name: string;
  login: (name: string, isVip: boolean) => void;
  logout: () => void;
  upgradeToVip: () => void;
};

type CartState = {
  items: CartItem[];
  addItem: (product: any, quantity?: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  total: () => number;
};

export const useUser = create<UserState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      isVip: false,
      name: '',
      login: (name, isVip) => set({ isLoggedIn: true, name, isVip }),
      logout: () => set({ isLoggedIn: false, name: '', isVip: false }),
      upgradeToVip: () => set({ isVip: true }),
    }),
    { name: 'user-storage' }
  )
);

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, quantity = 1) => {
        const items = get().items;
        const existing = items.find((i) => i.id === product.id);
        if (existing) {
          set({
            items: items.map((i) =>
              i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
            ),
          });
        } else {
          set({ items: [...items, { ...product, quantity }] });
        }
      },
      removeItem: (id) =>
        set({ items: get().items.filter((i) => i.id !== id) }),
      clearCart: () => set({ items: [] }),
      total: () => get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    }),
    { name: 'cart-storage' }
  )
);
