import type { CartLine } from "./types";

/**
 * Cart state lives in a browser cookie — no database table, per spec.
 */
const CART_COOKIE = "alderash.cart";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export const readCart = (): CartLine[] => {
  try {
    const match = document.cookie
      .split("; ")
      .find((c) => c.startsWith(`${CART_COOKIE}=`));
    if (!match) return [];
    const parsed = JSON.parse(decodeURIComponent(match.slice(CART_COOKIE.length + 1)));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is CartLine =>
        l && typeof l.productId === "number" && typeof l.quantity === "number" && l.quantity > 0
    );
  } catch {
    return [];
  }
};

export const writeCart = (lines: CartLine[]): void => {
  document.cookie = `${CART_COOKIE}=${encodeURIComponent(
    JSON.stringify(lines)
  )}; path=/; max-age=${MAX_AGE}; SameSite=Lax`;
};
