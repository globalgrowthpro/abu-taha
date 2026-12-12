import { createContext, useContext, useEffect, useRef, useState, type Context, type ReactNode } from "react";
import { isProductVisible, products as seedProducts, seedOrders, type Order, type OrderStatus, type Product } from "./data";

export type CartItem = { key: string; productId: string; name: string; image: string; variant: string; unitPrice: number; qty: number };
export type Customer = { name: string; phone: string; email: string };
export type Address = { id: string; label: string; area: string; details: string; isDefault: boolean };
export type AuditEntry = { at: string; by: string; action: string };

type State = { cart: CartItem[]; favorites: string[]; orders: Order[]; products: Product[]; audit: AuditEntry[]; branchId: string; user: Customer | null; addresses: Address[] };

type Ctx = State & {
  visibleProducts: Product[];
  addToCart: (item: Omit<CartItem, "key"> & { key?: string }) => void;
  setQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleFavorite: (id: string) => void;
  placeOrder: (o: Omit<Order, "id" | "createdAt" | "history" | "status">) => Order;
  setOrderStatus: (id: string, s: OrderStatus) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  addProduct: (p: Product) => void;
  setBranchId: (id: string) => void;
  login: (u: Customer) => void;
  logout: () => void;
  addAddress: (a: Omit<Address, "id" | "isDefault">) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  cartCount: number;
};

// A hot reload can load this module a second time in the same page. Keep one context
// object per page so a provider from one copy still reaches consumers from the other.
const g = globalThis as typeof globalThis & { __abutahaStoreCtx?: Context<Ctx | null> };
const StoreCtx = (g.__abutahaStoreCtx ??= createContext<Ctx | null>(null));
const KEY = "abutaha-store-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ cart: [], favorites: [], orders: seedOrders, products: seedProducts, audit: [], branchId: "tahrir", user: null, addresses: [] });
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState((s) => ({ ...s, ...JSON.parse(raw) }));
    } catch { /* ignore */ }
    loaded.current = true;
  }, []);
  useEffect(() => { if (loaded.current) localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);

  const log = (s: State, action: string): AuditEntry[] => [{ at: new Date().toISOString(), by: "مدير النظام", action }, ...s.audit].slice(0, 200);

  const ctx: Ctx = {
    ...state,
    visibleProducts: state.products.filter(isProductVisible),
    cartCount: state.cart.reduce((a, c) => a + c.qty, 0),
    addToCart: (item) => setState((s) => {
      const key = item.key ?? `${item.productId}|${item.variant}`;
      const ex = s.cart.find((c) => c.key === key);
      const cart = ex ? s.cart.map((c) => (c.key === key ? { ...c, qty: c.qty + item.qty } : c)) : [...s.cart, { ...item, key }];
      return { ...s, cart };
    }),
    setQty: (key, qty) => setState((s) => ({ ...s, cart: s.cart.map((c) => (c.key === key ? { ...c, qty: Math.max(1, Math.min(99, qty)) } : c)) })),
    removeFromCart: (key) => setState((s) => ({ ...s, cart: s.cart.filter((c) => c.key !== key) })),
    clearCart: () => setState((s) => ({ ...s, cart: [] })),
    toggleFavorite: (id) => setState((s) => ({ ...s, favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),
    placeOrder: (o) => {
      const maxId = Math.max(...state.orders.map((x) => Number(x.id)));
      const now = new Date().toISOString();
      const order: Order = { ...o, id: String(maxId + 1), createdAt: now, status: "new", history: [{ status: "new", at: now, by: "العميل" }] };
      setState((s) => ({ ...s, orders: [order, ...s.orders], cart: [] }));
      return order;
    },
    setOrderStatus: (id, status) => setState((s) => ({
      ...s,
      orders: s.orders.map((o) => (o.id === id ? { ...o, status, history: [...o.history, { status, at: new Date().toISOString(), by: "مدير النظام" }] } : o)),
      audit: log(s, `تغيير حالة الطلب #${id}`),
    })),
    updateProduct: (id, patch) => setState((s) => ({ ...s, products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)), audit: log(s, `تعديل المنتج ${id}`) })),
    addProduct: (p) => setState((s) => ({ ...s, products: [...s.products, p], audit: log(s, `إضافة المنتج ${p.name}`) })),
    setBranchId: (branchId) => setState((s) => ({ ...s, branchId })),
    login: (user) => setState((s) => ({ ...s, user })),
    logout: () => setState((s) => ({ ...s, user: null })),
    addAddress: (a) => setState((s) => ({ ...s, addresses: [...s.addresses, { ...a, id: String(Date.now()), isDefault: s.addresses.length === 0 }] })),
    removeAddress: (id) => setState((s) => {
      const rest = s.addresses.filter((x) => x.id !== id);
      if (rest.length && !rest.some((x) => x.isDefault)) rest[0] = { ...rest[0]!, isDefault: true };
      return { ...s, addresses: rest };
    }),
    setDefaultAddress: (id) => setState((s) => ({ ...s, addresses: s.addresses.map((x) => ({ ...x, isDefault: x.id === id })) })),
  };
  return <StoreCtx.Provider value={ctx}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
}
