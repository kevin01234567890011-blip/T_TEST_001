export type Role = "CUSTOMER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentMethod = "CASH_ON_DELIVERY";

export interface Profile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: number;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: string;
  user_id: string;
  total_amount: number;
  status: OrderStatus;
  payment_method: PaymentMethod;
  phone: string;
  address: string;
  created_at: string;
  updated_at: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
  customer_name?: string;
  customer_email?: string;
}

export interface CartLine {
  productId: number;
  quantity: number;
}

export interface DetailedCartLine extends CartLine {
  product: Product;
}

export type ApiResult<T> =
  | { data: T; error: null }
  | { data: null; error: string };

export const ok = <T,>(data: T): ApiResult<T> => ({ data, error: null });
export const fail = <T,>(error: string): ApiResult<T> => ({
  data: null,
  error,
});

export const isOk = <T,>(r: ApiResult<T>): r is { data: T; error: null } =>
  r.error === null;

export const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];
