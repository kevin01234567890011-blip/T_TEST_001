import { isSupabaseConfigured, supabase } from "./supabaseClient";
import * as mock from "./mock";
import type {
  ApiResult,
  OrderStatus,
  OrderWithItems,
  Product,
  Profile,
} from "./types";
import { fail, ok } from "./types";

/**
 * Single data-access layer. Every call goes through the official
 * Supabase client when credentials are configured; otherwise it is
 * served by the schema-identical in-browser demo store.
 */

const mapAuthError = (message: string): string => {
  if (/invalid login credentials/i.test(message)) return "Invalid email or password.";
  if (/already registered/i.test(message)) return "An account with this email already exists. Sign in instead.";
  if (/at least 6 characters/i.test(message)) return "Password must be at least 6 characters.";
  return message;
};

export interface RegisterInput {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
}

export interface OrderLineInput {
  productId: number;
  quantity: number;
  unitPrice: number;
}

/* ---------------- auth ---------------- */

export const getSessionProfile = async (): Promise<Profile | null> => {
  if (!isSupabaseConfigured || !supabase) return mock.mockGetSessionProfile();
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user?.id;
  if (!userId) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  return (profile as Profile) ?? null;
};

export const signIn = async (
  email: string,
  password: string
): Promise<ApiResult<Profile>> => {
  if (!isSupabaseConfigured || !supabase) {
    const r = await mock.mockSignIn(email, password);
    return r.profile ? ok(r.profile) : fail(r.error ?? "Sign in failed.");
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return fail(mapAuthError(error.message));
  const profile = await getSessionProfile();
  return profile ? ok(profile) : fail("Signed in, but no profile was found.");
};

export const register = async (
  input: RegisterInput
): Promise<ApiResult<Profile>> => {
  if (!isSupabaseConfigured || !supabase) {
    const r = await mock.mockSignUp(input);
    return r.profile ? ok(r.profile) : fail(r.error ?? "Registration failed.");
  }
  // Role is hardcoded — registration can only ever create CUSTOMER accounts.
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        first_name: input.first_name,
        last_name: input.last_name,
        phone: input.phone,
        address: input.address,
        role: "CUSTOMER",
      },
    },
  });
  if (error) return fail(mapAuthError(error.message));
  const userId = data.user?.id;
  if (!userId)
    return fail("Check your inbox — this project requires email confirmation before sign in.");
  await supabase.from("profiles").upsert(
    {
      id: userId,
      email: input.email,
      first_name: input.first_name,
      last_name: input.last_name,
      phone: input.phone,
      address: input.address,
      role: "CUSTOMER",
    },
    { onConflict: "id" }
  );
  const profile = await getSessionProfile();
  return profile
    ? ok(profile)
    : fail("Check your inbox — confirm your email, then sign in.");
};

export const signOut = async (): Promise<void> => {
  if (!isSupabaseConfigured || !supabase) return mock.mockSignOut();
  await supabase.auth.signOut();
};

export const updateProfile = async (
  id: string,
  patch: { first_name: string; last_name: string; phone: string; address: string }
): Promise<ApiResult<Profile>> => {
  if (!isSupabaseConfigured || !supabase) {
    const r = await mock.mockUpdateProfile(id, patch);
    return r.profile ? ok(r.profile) : fail(r.error ?? "Update failed.");
  }
  const { error } = await supabase
    .from("profiles")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return fail(error.message);
  const profile = await getSessionProfile();
  return profile ? ok(profile) : fail("Profile could not be reloaded.");
};

/* ---------------- catalog ---------------- */

export const listProducts = async (): Promise<ApiResult<Product[]>> => {
  if (!isSupabaseConfigured || !supabase) return ok(await mock.mockListProducts());
  const { data, error } = await supabase.from("products").select("*").order("id");
  if (error) return fail(error.message);
  return ok((data as Product[]) ?? []);
};

export const getProduct = async (id: number): Promise<ApiResult<Product | null>> => {
  if (!isSupabaseConfigured || !supabase) return ok(await mock.mockGetProduct(id));
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) return fail(error.message);
  return ok((data as Product) ?? null);
};

/* ---------------- orders ---------------- */

export const createOrder = async (input: {
  userId: string;
  phone: string;
  address: string;
  lines: OrderLineInput[];
}): Promise<ApiResult<OrderWithItems>> => {
  if (!input.lines.length) return fail("Your basket is empty.");
  if (!isSupabaseConfigured || !supabase) {
    const r = await mock.mockCreateOrder(input);
    return r.order ? ok(r.order) : fail(r.error ?? "Order failed.");
  }
  const total =
    Math.round(input.lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0) * 100) / 100;
  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      user_id: input.userId,
      total_amount: total,
      status: "PENDING",
      payment_method: "CASH_ON_DELIVERY",
      phone: input.phone,
      address: input.address,
    })
    .select()
    .single();
  if (error || !order) return fail(error?.message ?? "Order could not be created.");
  const { error: itemsError } = await supabase.from("order_items").insert(
    input.lines.map((l) => ({
      order_id: order.id,
      product_id: l.productId,
      quantity: l.quantity,
      unit_price: l.unitPrice,
    }))
  );
  if (itemsError) return fail(itemsError.message);
  return ok({
    ...(order as OrderWithItems),
    items: input.lines.map((l, i) => ({
      id: `${order.id}-${i}`,
      order_id: order.id,
      product_id: l.productId,
      quantity: l.quantity,
      unit_price: l.unitPrice,
    })),
  });
};

export const listMyOrders = async (userId: string): Promise<ApiResult<OrderWithItems[]>> => {
  if (!isSupabaseConfigured || !supabase) return ok(await mock.mockListMyOrders(userId));
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) return fail(error.message);
  return ok((data as OrderWithItems[]) ?? []);
};

export const listAllOrders = async (): Promise<ApiResult<OrderWithItems[]>> => {
  if (!isSupabaseConfigured || !supabase) return ok(await mock.mockListAllOrders());
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*), profiles(first_name, last_name, email)")
    .order("created_at", { ascending: false });
  if (error) return fail(error.message);
  const rows = ((data ?? []) as Array<OrderWithItems & { profiles?: { first_name: string; last_name: string; email: string } | null }>).map(
    ({ profiles: owner, ...order }) => ({
      ...order,
      customer_name: owner ? `${owner.first_name} ${owner.last_name}` : "Unknown",
      customer_email: owner?.email,
    })
  );
  return ok(rows);
};

export const listProfiles = async (): Promise<ApiResult<Profile[]>> => {
  if (!isSupabaseConfigured || !supabase) return ok(await mock.mockListProfiles());
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at");
  if (error) return fail(error.message);
  return ok((data as Profile[]) ?? []);
};

export const setOrderStatus = async (
  orderId: string,
  status: OrderStatus
): Promise<ApiResult<null>> => {
  if (!isSupabaseConfigured || !supabase) {
    const r = await mock.mockSetOrderStatus(orderId, status);
    return r.error ? fail(r.error) : ok(null);
  }
  const { error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", orderId);
  return error ? fail(error.message) : ok(null);
};

export const cancelMyOrder = async (
  orderId: string,
  userId: string
): Promise<ApiResult<null>> => {
  if (!isSupabaseConfigured || !supabase) {
    const r = await mock.mockCancelOrder(orderId, userId);
    return r.error ? fail(r.error) : ok(null);
  }
  // Guard client-side as well; RLS enforces ownership server-side.
  const { data } = await supabase
    .from("orders")
    .select("id, user_id, status")
    .eq("id", orderId)
    .single();
  if (!data || data.user_id !== userId) return fail("You can only cancel your own orders.");
  if (data.status !== "PENDING") return fail("Only pending orders can be cancelled.");
  const { error } = await supabase
    .from("orders")
    .update({ status: "CANCELLED", updated_at: new Date().toISOString() })
    .eq("id", orderId);
  return error ? fail(error.message) : ok(null);
};
