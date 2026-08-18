import type {
  Order,
  OrderItem,
  OrderStatus,
  OrderWithItems,
  Product,
  Profile,
} from "./types";

/**
 * In-browser data store that mirrors the Supabase schema 1:1
 * (profiles / products / orders / order_items). It is only used when
 * no Supabase credentials are present, so the static build remains
 * fully functional for demonstration.
 */

const DB_KEY = "alderash.db.v1";
const SESSION_KEY = "alderash.session.v1";

const ADMIN_ID = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
const CUSTOMER_ID = "c1a55f06-1b3c-4c1e-9f5a-7d2b6e4f0aa2";

const daysAgo = (n: number, hourOffset = 0) =>
  new Date(Date.now() - n * 86400000 + hourOffset * 3600000).toISOString();

const IMG = (ref: string) => `https://image.qwenlm.ai/generated-images/${ref}/_result.png`;

const PRODUCTS: Product[] = [
  { id: 1, name: "Ridgeline Enamel Mug", description: "A 12 oz camp mug in speckled cream enamel with a spruce-dipped rim. Stovetop-safe and dishwasher-brave.", price: 18.0, image_url: IMG("97e4a66c-0abf-46e5-ba74-82149c5c2261"), created_at: daysAgo(90), updated_at: daysAgo(90) },
  { id: 2, name: "Golden Hour Beeswax Tapers", description: "A pair of 10-inch hand-poured tapers. Slow eight-hour burn with a faint honey scent — no smoke, no fuss.", price: 24.5, image_url: IMG("3f790098-698c-463b-a0ce-46620719d39a"), created_at: daysAgo(90), updated_at: daysAgo(84) },
  { id: 3, name: "First Press Olive Oil", description: "750 ml of cold-pressed early-harvest oil in a dark bottle. Grassy up front, peppery at the finish.", price: 21.0, image_url: IMG("847639e5-4255-430c-b0f4-40536cf36532"), created_at: daysAgo(90), updated_at: daysAgo(90) },
  { id: 4, name: "Highland Wool Throw", description: "Lambswool woven in a mustard herringbone with a hand-knotted fringe. Warm on the couch, warmer on the porch.", price: 89.0, image_url: IMG("4d90e32c-2efa-431b-b2f5-30b2dbb874de"), created_at: daysAgo(89), updated_at: daysAgo(89) },
  { id: 5, name: "Hearth Ceramic Pour-Over", description: "Speckled stoneware dripper that sits on any carafe or mug. Rinses clean in one pass of hot water.", price: 32.0, image_url: IMG("cec9333e-74c4-4604-90f5-20e0c60d80a8"), created_at: daysAgo(88), updated_at: daysAgo(88) },
  { id: 6, name: "Foundry Cast Iron Skillet", description: "A 10.25-inch skillet, pre-seasoned with flax oil and ready for tonight's cornbread. Built to be inherited.", price: 46.0, image_url: IMG("0c0e9029-53dc-4cbb-8946-12b8413394f2"), created_at: daysAgo(87), updated_at: daysAgo(80) },
  { id: 7, name: "Orchard Linen Apron", description: "Cross-back olive linen with brass rivets and one honest pocket. Softens with every wash and every spill.", price: 38.0, image_url: IMG("1e3d82f4-7838-42e6-812c-f8533a903c59"), created_at: daysAgo(86), updated_at: daysAgo(86) },
  { id: 8, name: "Alder Walnut Board", description: "End-grain walnut serving board with a leather hanging loop. Oil it monthly and it will outlive your knives.", price: 54.0, image_url: IMG("b8e31ceb-c672-45ad-a76c-200063ee431d"), created_at: daysAgo(85), updated_at: daysAgo(85) },
  { id: 9, name: "Strike Brass Match Set", description: "A flint-striker bottle of 40 extra-long matches. Lights candles, stoves and campfires with one good flick.", price: 16.5, image_url: IMG("8f4801ca-b159-4d2e-94ce-e856af7bcbc0"), created_at: daysAgo(84), updated_at: daysAgo(84) },
  { id: 10, name: "Oat & Ash Soap Bar", description: "A 150 g triple-milled bar of oat, ash and cedar. A quiet lather that leaves nothing behind but clean.", price: 9.5, image_url: IMG("6e19610b-933c-4190-9619-f0481a20f919"), created_at: daysAgo(83), updated_at: daysAgo(83) },
];

interface MockDb {
  profiles: Profile[];
  passwords: Record<string, string>;
  orders: Order[];
  orderItems: OrderItem[];
}

const seedDb = (): MockDb => ({
  profiles: [
    {
      id: ADMIN_ID,
      email: "admin@alderandash.shop",
      first_name: "Marshall",
      last_name: "Reyes",
      phone: "+1 (503) 555-0100",
      address: "Back office, 12 Depot Street, Astoria, OR 97103",
      role: "ADMIN",
      created_at: daysAgo(400),
      updated_at: daysAgo(400),
    },
    {
      id: CUSTOMER_ID,
      email: "customer@alderandash.shop",
      first_name: "June",
      last_name: "Hartwell",
      phone: "+1 (503) 555-0142",
      address: "418 Larch Row, Astoria, OR 97103",
      role: "CUSTOMER",
      created_at: daysAgo(120),
      updated_at: daysAgo(120),
    },
  ],
  passwords: {
    "admin@alderandash.shop": "admin1234",
    "customer@alderandash.shop": "customer1234",
  },
  orders: [
    {
      id: "9f2c1e8a-5d4b-4a1f-9c3e-1b7d8e6f0001",
      user_id: CUSTOMER_ID,
      total_amount: 65.0,
      status: "DELIVERED",
      payment_method: "CASH_ON_DELIVERY",
      phone: "+1 (503) 555-0142",
      address: "418 Larch Row, Astoria, OR 97103",
      created_at: daysAgo(12, -3),
      updated_at: daysAgo(9),
    },
    {
      id: "9f2c1e8a-5d4b-4a1f-9c3e-1b7d8e6f0002",
      user_id: CUSTOMER_ID,
      total_amount: 125.0,
      status: "PENDING",
      payment_method: "CASH_ON_DELIVERY",
      phone: "+1 (503) 555-0142",
      address: "418 Larch Row, Astoria, OR 97103",
      created_at: daysAgo(1, 2),
      updated_at: daysAgo(1, 2),
    },
  ],
  orderItems: [
    { id: "i-0001", order_id: "9f2c1e8a-5d4b-4a1f-9c3e-1b7d8e6f0001", product_id: 6, quantity: 1, unit_price: 46.0 },
    { id: "i-0002", order_id: "9f2c1e8a-5d4b-4a1f-9c3e-1b7d8e6f0001", product_id: 10, quantity: 2, unit_price: 9.5 },
    { id: "i-0003", order_id: "9f2c1e8a-5d4b-4a1f-9c3e-1b7d8e6f0002", product_id: 4, quantity: 1, unit_price: 89.0 },
    { id: "i-0004", order_id: "9f2c1e8a-5d4b-4a1f-9c3e-1b7d8e6f0002", product_id: 1, quantity: 2, unit_price: 18.0 },
  ],
});

const delay = (ms = 320) => new Promise((r) => setTimeout(r, ms));

const readDb = (): MockDb => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as MockDb;
  } catch {
    /* fall through to reseed */
  }
  const db = seedDb();
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  return db;
};

const writeDb = (db: MockDb) => localStorage.setItem(DB_KEY, JSON.stringify(db));

const uuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

/* ---------- auth ---------- */

export const mockSignUp = async (input: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
}): Promise<{ profile?: Profile; error?: string }> => {
  await delay(420);
  const db = readDb();
  const email = input.email.trim().toLowerCase();
  if (db.profiles.some((p) => p.email.toLowerCase() === email)) {
    return { error: "An account with this email already exists. Sign in instead." };
  }
  const now = new Date().toISOString();
  // Registrations are ALWAYS customer accounts — the admin role is never assignable here.
  const profile: Profile = {
    id: uuid(),
    email,
    first_name: input.first_name.trim(),
    last_name: input.last_name.trim(),
    phone: input.phone.trim(),
    address: input.address.trim(),
    role: "CUSTOMER",
    created_at: now,
    updated_at: now,
  };
  db.profiles.push(profile);
  db.passwords[email] = input.password;
  writeDb(db);
  localStorage.setItem(SESSION_KEY, profile.id);
  return { profile };
};

export const mockSignIn = async (
  email: string,
  password: string
): Promise<{ profile?: Profile; error?: string }> => {
  await delay(420);
  const db = readDb();
  const normalized = email.trim().toLowerCase();
  const profile = db.profiles.find((p) => p.email.toLowerCase() === normalized);
  if (!profile || db.passwords[normalized] !== password) {
    return { error: "Invalid email or password." };
  }
  localStorage.setItem(SESSION_KEY, profile.id);
  return { profile };
};

export const mockSignOut = async (): Promise<void> => {
  await delay(150);
  localStorage.removeItem(SESSION_KEY);
};

export const mockGetSessionProfile = async (): Promise<Profile | null> => {
  await delay(200);
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  return readDb().profiles.find((p) => p.id === id) ?? null;
};

export const mockUpdateProfile = async (
  id: string,
  patch: Partial<Pick<Profile, "first_name" | "last_name" | "phone" | "address">>
): Promise<{ profile?: Profile; error?: string }> => {
  await delay(380);
  const db = readDb();
  const profile = db.profiles.find((p) => p.id === id);
  if (!profile) return { error: "Profile not found." };
  Object.assign(profile, patch, { updated_at: new Date().toISOString() });
  writeDb(db);
  return { profile };
};

/* ---------- catalog ---------- */

export const mockListProducts = async (): Promise<Product[]> => {
  await delay(360);
  return [...PRODUCTS].sort((a, b) => a.id - b.id);
};

export const mockGetProduct = async (
  id: number
): Promise<Product | null> => {
  await delay(280);
  return PRODUCTS.find((p) => p.id === id) ?? null;
};

/* ---------- orders ---------- */

export const mockCreateOrder = async (input: {
  userId: string;
  phone: string;
  address: string;
  lines: { productId: number; quantity: number; unitPrice: number }[];
}): Promise<{ order?: OrderWithItems; error?: string }> => {
  await delay(520);
  const db = readDb();
  if (!input.lines.length) return { error: "Your basket is empty." };
  const now = new Date().toISOString();
  const total = Math.round(
    input.lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0) * 100
  ) / 100;
  const order: Order = {
    id: uuid(),
    user_id: input.userId,
    total_amount: total,
    status: "PENDING",
    payment_method: "CASH_ON_DELIVERY",
    phone: input.phone.trim(),
    address: input.address.trim(),
    created_at: now,
    updated_at: now,
  };
  const items: OrderItem[] = input.lines.map((l) => ({
    id: uuid(),
    order_id: order.id,
    product_id: l.productId,
    quantity: l.quantity,
    unit_price: l.unitPrice,
  }));
  db.orders.push(order);
  db.orderItems.push(...items);
  writeDb(db);
  return { order: { ...order, items } };
};

const withItems = (db: MockDb, order: Order): OrderWithItems => ({
  ...order,
  items: db.orderItems.filter((i) => i.order_id === order.id),
});

export const mockListMyOrders = async (
  userId: string
): Promise<OrderWithItems[]> => {
  await delay(400);
  const db = readDb();
  return db.orders
    .filter((o) => o.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((o) => withItems(db, o));
};

export const mockListAllOrders = async (): Promise<OrderWithItems[]> => {
  await delay(450);
  const db = readDb();
  return db.orders
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((o) => {
      const owner = db.profiles.find((p) => p.id === o.user_id);
      return {
        ...withItems(db, o),
        customer_name: owner ? `${owner.first_name} ${owner.last_name}` : "Unknown",
        customer_email: owner?.email,
      };
    });
};

export const mockListProfiles = async (): Promise<Profile[]> => {
  await delay(380);
  return [...readDb().profiles].sort((a, b) =>
    a.created_at.localeCompare(b.created_at)
  );
};

export const mockSetOrderStatus = async (
  orderId: string,
  status: OrderStatus
): Promise<{ order?: Order; error?: string }> => {
  await delay(340);
  const db = readDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return { error: "Order not found." };
  order.status = status;
  order.updated_at = new Date().toISOString();
  writeDb(db);
  return { order };
};

export const mockCancelOrder = async (
  orderId: string,
  userId: string
): Promise<{ order?: Order; error?: string }> => {
  await delay(380);
  const db = readDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return { error: "Order not found." };
  if (order.user_id !== userId)
    return { error: "You can only cancel your own orders." };
  if (order.status !== "PENDING")
    return { error: "Only pending orders can be cancelled." };
  order.status = "CANCELLED";
  order.updated_at = new Date().toISOString();
  writeDb(db);
  return { order };
};
