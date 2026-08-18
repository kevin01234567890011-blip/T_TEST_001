import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import * as api from "../lib/api";
import {
  isOk,
  ORDER_STATUSES,
  type OrderStatus,
  type OrderWithItems,
  type Product,
  type Profile,
} from "../lib/types";
import { FullLoader, Reveal, Spinner, StatusPill } from "../components/ui";
import {
  IconBox,
  IconChevron,
  IconReceipt,
  IconShield,
  IconUser,
} from "../components/icons";

const fmt = (n: number) => `$${n.toFixed(2)}`;
const shortId = (id: string) => id.slice(0, 8).toUpperCase();
const pad = (n: number) => String(n).padStart(2, "0");
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

type Tab = "orders" | "products" | "customers";

export default function Admin() {
  const { push } = useToast();
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<OrderWithItems[] | null>(null);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [customers, setCustomers] = useState<Profile[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [productsMap, setProductsMap] = useState<Record<number, Product>>({});

  const load = useCallback(async () => {
    const [o, p, c] = await Promise.all([
      api.listAllOrders(),
      api.listProducts(),
      api.listProfiles(),
    ]);
    if (isOk(o)) setOrders(o.data);
    if (isOk(p)) {
      setProducts(p.data);
      setProductsMap(Object.fromEntries(p.data.map((x) => [x.id, x])));
    }
    if (isOk(c)) setCustomers(c.data);
    if (!isOk(o) || !isOk(p) || !isOk(c))
      setError((!isOk(o) && o.error) || (!isOk(p) && p.error) || (!isOk(c) && c.error) || "Load failed.");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (order: OrderWithItems, status: OrderStatus) => {
    if (order.status === status) return;
    const prev = order.status;
    setOrders((list) => list?.map((o) => (o.id === order.id ? { ...o, status } : o)) ?? null);
    setSavingId(order.id);
    const r = await api.setOrderStatus(order.id, status);
    setSavingId(null);
    if (!isOk(r)) {
      setOrders((list) => list?.map((o) => (o.id === order.id ? { ...o, status: prev } : o)) ?? null);
      push(r.error, "error");
      return;
    }
    push(`№ ${shortId(order.id)} marked ${status.toLowerCase()}.`);
  };

  if (!orders && !products && !customers && !error) return <FullLoader label="Unlocking the back office…" />;

  const pendingCount = orders?.filter((o) => o.status === "PENDING").length ?? 0;
  const revenue =
    orders?.reduce((s, o) => (o.status !== "CANCELLED" ? s + o.total_amount : s), 0) ?? 0;

  const tabs: { key: Tab; label: string; icon: ReactNode; count: number }[] = [
    { key: "orders", label: "Orders", icon: <IconReceipt size={16} />, count: orders?.length ?? 0 },
    { key: "products", label: "Products", icon: <IconBox size={16} />, count: products?.length ?? 0 },
    { key: "customers", label: "Customers", icon: <IconUser size={16} />, count: customers?.filter((c) => c.role === "CUSTOMER").length ?? 0 },
  ];

  return (
    <div>
      {/* back office band */}
      <div className="bg-pine text-bone border-b-[1.5px] border-ink">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-9 flex flex-wrap items-center gap-x-8 gap-y-4">
          <div className="flex items-center gap-3.5">
            <span className="w-12 h-12 rounded-[6px] bg-clay flex items-center justify-center shadow-[4px_4px_0_rgba(0,0,0,0.35)]">
              <IconShield size={24} />
            </span>
            <div>
              <p className="text-[10.5px] font-black uppercase tracking-[0.24em] text-brass">Restricted · Admin only</p>
              <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tight leading-none mt-0.5">
                The back office<span className="text-brass">.</span>
              </h1>
            </div>
          </div>
          <div className="ml-auto flex flex-wrap gap-6 text-sm">
            {[
              { label: "Pending", value: String(pendingCount), tone: "text-brass" },
              { label: "On the books", value: fmt(revenue), tone: "text-bone" },
              { label: "Ledger members", value: String(customers?.length ?? 0), tone: "text-bone" },
            ].map((s) => (
              <div key={s.label}>
                <p className={`font-display font-black text-2xl tabular-nums leading-none ${s.tone}`}>{s.value}</p>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-bone/50 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {error && (
          <div className="card p-8 text-center mb-6">
            <p className="font-display text-xl font-bold">The filing cabinet jammed.</p>
            <p className="mt-1.5 text-sm text-ink-soft">{error}</p>
            <button type="button" className="btn btn-spruce btn-hard mt-5" onClick={load}>Retry</button>
          </div>
        )}

        {/* tabs */}
        <div className="flex gap-2 border-b-[1.5px] border-ink/15 mb-6 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`relative flex items-center gap-2 px-4 py-3 text-sm font-bold tracking-wide whitespace-nowrap transition-colors cursor-pointer ${
                tab === t.key ? "text-ink" : "text-ink-soft/60 hover:text-ink"
              }`}
            >
              {t.icon}
              {t.label}
              <span className={`pill ${tab === t.key ? "bg-ink text-bone" : "bg-ink/8 text-ink-soft"}`}>{t.count}</span>
              <span className={`absolute left-0 -bottom-[1.5px] h-[3px] bg-brass transition-all duration-300 ${tab === t.key ? "w-full" : "w-0"}`} />
            </button>
          ))}
        </div>

        {/* ---------- orders ---------- */}
        {tab === "orders" && (
          <div className="space-y-4">
            {orders?.length === 0 && (
              <div className="card p-10 text-center text-sm text-ink-soft font-semibold">No orders in the book yet.</div>
            )}
            {orders?.map((order, idx) => {
              const open = expanded === order.id;
              return (
                <Reveal key={order.id} delay={Math.min(idx, 5) * 50}>
                  <article className={`card overflow-hidden ${open ? "shadow-[7px_7px_0_rgba(28,43,33,0.85)]" : ""}`}>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setExpanded(open ? null : order.id)}
                        className="flex items-center gap-3 cursor-pointer group text-left"
                      >
                        <IconChevron size={16} className={`text-ink-soft transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                        <span>
                          <span className="block font-display font-black text-base leading-tight tabular-nums group-hover:text-spruce transition-colors">
                            № {shortId(order.id)}
                          </span>
                          <span className="block text-[11.5px] text-ink-soft font-semibold">
                            {fmtDate(order.created_at)} · {order.items.length} {order.items.length === 1 ? "line" : "lines"}
                          </span>
                        </span>
                      </button>
                      <div className="min-w-0">
                        <Link to={`/user/${order.user_id}`} className="text-sm font-bold hover:text-spruce transition-colors truncate block">
                          {order.customer_name ?? "Customer"}
                        </Link>
                        <span className="block text-[11.5px] text-ink-soft truncate">{order.customer_email}</span>
                      </div>
                      <span className="font-display font-black text-lg tabular-nums ml-auto">{fmt(order.total_amount)}</span>
                      <div className="flex items-center gap-2.5">
                        <StatusPill status={order.status} />
                        <div className="relative">
                          <select
                            aria-label={`Update status for order ${shortId(order.id)}`}
                            value={order.status}
                            onChange={(e) => changeStatus(order, e.target.value as OrderStatus)}
                            className="appearance-none h-9 pl-3 pr-8 rounded-[4px] border-[1.5px] border-ink/30 bg-bone text-[13px] font-bold cursor-pointer hover:border-spruce focus:outline-none focus:border-spruce focus:ring-[3px] focus:ring-spruce/20 transition-all"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s[0] + s.slice(1).toLowerCase()}
                              </option>
                            ))}
                          </select>
                          <IconChevron size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-ink-soft" />
                          {savingId === order.id && (
                            <Spinner className="absolute -left-6 top-1/2 -translate-y-1/2 text-spruce" />
                          )}
                        </div>
                      </div>
                    </div>
                    {open && (
                      <div className="border-t border-dashed border-ink/20 px-5 py-4 grid md:grid-cols-2 gap-5 animate-rise bg-paper/50">
                        <table className="w-full text-sm">
                          <tbody>
                            {order.items.map((item) => (
                              <tr key={item.id} className="border-b border-ink/8 last:border-0">
                                <td className="py-1.5 pr-3">
                                  <span className="font-semibold">{productsMap[item.product_id]?.name ?? `Item № ${pad(item.product_id)}`}</span>
                                  <span className="text-[11.5px] text-ink-soft block">№ {pad(item.product_id)} · {fmt(item.unit_price)} × {item.quantity}</span>
                                </td>
                                <td className="py-1.5 text-right font-bold tabular-nums align-top">{fmt(item.unit_price * item.quantity)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="text-sm space-y-1.5 h-fit">
                          <p className="text-[10.5px] font-black uppercase tracking-[0.2em] text-ink-soft">Ship to</p>
                          <p className="font-semibold leading-snug">{order.address}</p>
                          <p className="text-ink-soft font-semibold">{order.phone}</p>
                          <p className="text-ink-soft font-semibold">Cash on delivery · {fmt(order.total_amount)} due</p>
                        </div>
                      </div>
                    )}
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}

        {/* ---------- products (read-only) ---------- */}
        {tab === "products" && (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="text-left text-[10.5px] font-black uppercase tracking-[0.18em] text-ink-soft border-b-[1.5px] border-ink/15">
                  <th className="px-5 py-3">Item</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-5 py-3 text-right">Listed</th>
                </tr>
              </thead>
              <tbody>
                {products?.map((p) => (
                  <tr key={p.id} className="border-b border-ink/8 last:border-0 hover:bg-paper/70 transition-colors">
                    <td className="px-5 py-2.5">
                      <span className="inline-flex items-center gap-3">
                        <span className="w-10 h-10 rounded-[4px] overflow-hidden border border-ink/12 shrink-0">
                          <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                        </span>
                        <span className="font-black tabular-nums text-ink-soft">№ {pad(p.id)}</span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <Link to={`/product/${p.id}`} className="font-bold hover:text-spruce transition-colors">{p.name}</Link>
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold tabular-nums">{fmt(p.price)}</td>
                    <td className="px-5 py-2.5 text-right text-ink-soft font-semibold">{fmtDate(p.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-5 py-3 text-[11.5px] text-ink-soft border-t border-ink/10 bg-paper/60">
              The catalog is fixed by the shopkeeper — ten items, read-only here.
            </p>
          </div>
        )}

        {/* ---------- customers (read-only) ---------- */}
        {tab === "customers" && (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="text-left text-[10.5px] font-black uppercase tracking-[0.18em] text-ink-soft border-b-[1.5px] border-ink/15">
                  <th className="px-5 py-3">Member</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-5 py-3 text-right">Joined</th>
                </tr>
              </thead>
              <tbody>
                {customers?.map((c) => (
                  <tr key={c.id} className="border-b border-ink/8 last:border-0 hover:bg-paper/70 transition-colors">
                    <td className="px-5 py-2.5">
                      <span className="inline-flex items-center gap-3">
                        <span className={`w-9 h-9 rounded-[4px] flex items-center justify-center text-[12px] font-black text-bone shrink-0 ${c.role === "ADMIN" ? "bg-clay" : "bg-spruce"}`}>
                          {c.first_name[0]}{c.last_name[0]}
                        </span>
                        <Link to={`/user/${c.id}`} className="font-bold hover:text-spruce transition-colors">
                          {c.first_name} {c.last_name}
                        </Link>
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="block font-semibold">{c.email}</span>
                      <span className="block text-[11.5px] text-ink-soft">{c.phone}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`pill ${c.role === "ADMIN" ? "bg-clay text-bone" : "bg-spruce/12 text-spruce border border-spruce/40"}`}>
                        {c.role.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 text-right text-ink-soft font-semibold">{fmtDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-5 py-3 text-[11.5px] text-ink-soft border-t border-ink/10 bg-paper/60">
              Members manage their own profiles — no edits from the back office.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
