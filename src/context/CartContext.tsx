import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { readCart, writeCart } from "../lib/cart";
import * as api from "../lib/api";
import type { CartLine, DetailedCartLine, Product } from "../lib/types";
import { useToast } from "./ToastContext";

interface CartApi {
  lines: CartLine[];
  detailed: DetailedCartLine[];
  count: number;
  subtotal: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  add: (product: Product, quantity?: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
  productById: (id: number) => Product | undefined;
}

const CartContext = createContext<CartApi | null>(null);

export const useCart = (): CartApi => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [lines, setLines] = useState<CartLine[]>(() => readCart());
  const [products, setProducts] = useState<Product[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { push } = useToast();

  useEffect(() => {
    let alive = true;
    api.listProducts().then((r) => {
      if (r.error === null && alive) setProducts(r.data);
    });
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: CartLine[]) => {
    setLines(next);
    writeCart(next);
  }, []);

  const add = useCallback(
    (product: Product, quantity = 1) => {
      setLines((prev) => {
        const existing = prev.find((l) => l.productId === product.id);
        const next = existing
          ? prev.map((l) =>
              l.productId === product.id
                ? { ...l, quantity: Math.min(99, l.quantity + quantity) }
                : l
            )
          : [...prev, { productId: product.id, quantity: Math.min(99, quantity) }];
        writeCart(next);
        return next;
      });
      push(`${product.name} added to the basket`);
    },
    [push]
  );

  const setQuantity = useCallback(
    (productId: number, quantity: number) => {
      const next =
        quantity <= 0
          ? lines.filter((l) => l.productId !== productId)
          : lines.map((l) =>
              l.productId === productId ? { ...l, quantity: Math.min(99, quantity) } : l
            );
      persist(next);
    },
    [lines, persist]
  );

  const remove = useCallback(
    (productId: number) => persist(lines.filter((l) => l.productId !== productId)),
    [lines, persist]
  );

  const clear = useCallback(() => persist([]), [persist]);

  const detailed = useMemo<DetailedCartLine[]>(
    () =>
      lines
        .map((l) => {
          const product = products.find((p) => p.id === l.productId);
          return product ? { ...l, product } : null;
        })
        .filter((x): x is DetailedCartLine => x !== null),
    [lines, products]
  );

  const count = useMemo(() => lines.reduce((s, l) => s + l.quantity, 0), [lines]);

  const subtotal = useMemo(
    () => Math.round(detailed.reduce((s, l) => s + l.product.price * l.quantity, 0) * 100) / 100,
    [detailed]
  );

  const productById = useCallback(
    (id: number) => products.find((p) => p.id === id),
    [products]
  );

  return (
    <CartContext.Provider
      value={{
        lines,
        detailed,
        count,
        subtotal,
        drawerOpen,
        setDrawerOpen,
        add,
        setQuantity,
        remove,
        clear,
        productById,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
