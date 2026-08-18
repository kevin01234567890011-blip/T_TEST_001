import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import * as api from "../lib/api";
import { isOk, type OrderWithItems, type Product } from "../lib/types";
import { ConfirmDialog, FullLoader, Reveal, StatusPill } from "../components/ui";
import { IconArrow, IconCash, IconChevron, IconPhone, IconPin, IconReceipt } from "../components/icons";

const fmt = (n: number) => `$${n.toFixed(2)}`;
const shortId = (id: string) => id.slice(0, 8).toUpperCase();
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) +
  " · " +
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export default function Orders() {
  const { profile } = useAuth();
  const { push } = useToast();
  const [orders, setOrders] = useState<OrderWithItems[] | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<OrderWithItems | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    if (!profile) return;
    const r = await api.listMyOrders(profile.id);
    if (isOk(r)) {
      setOrders(r.data);
      if (r.data.length) setExpanded((prev) => prev ?? r.data[0].id);
    } else {
      setError(r.error);
    }
  }, [profile]);

  useEffect(() => {
    load();
    api.listProducts().then((r) => {
      if (isOk(r)) setProducts(r.data);
    });
  }, [load]);

  if (!profile) return null;
  if (!orders && !error) return <FullLoader label="Pulling your receipts…" />;

  const productName = (id: number) => products.find((p) => p.id === id)?.name ?? `Item № ${String(id).padStart(2, "0")}`;

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    const r = await api.cancelMyOrder(cancelTarget.id, profile.id);
    setCancelling(false);
    setCancelTarget(null);
    if (!isOk(r)) return push(r.error, "error");
    push(`Order ${shortId(cancelTarget.id)} cancelled. The truck stays put.`);
    await load();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-black uppercase tracking-[0.24em] text-clay">Customer ledger</p>
          <h1 className="mt-1 font-display font-black text-4xl sm:text-5xl tracking-tight">
            Your orders<span className="text-brass">.</span>
          </h1>
        </div>
        {orders && orders.length > 0 && (
          <p className="text-sm font-semibold text-ink-soft">
            {orders.length} {orders.length === 1 ? "order" : "orders"} on your tab
          </p>
        )}
      </div>

      {error && (
        <div className="card mt-8 p-8 text-center">
          <p className="font-display text-xl font-bold">Couldn't open the ledger.</p>
          <p className="mt-1.5 text-sm text-ink-soft">{error}</p>
        </div>
      )}

      {orders && orders.length === 0 && (
        <Reveal className="mt-10">
          <div className="card p-12 text-center">
            <span className="mx-auto w-16 h-16 rounded-full border-[1.5px] border-dashed border-ink/25 flex items-center justify-center">
              <IconReceipt size={26} className="text-ink/40" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold">No orders yet.</h2>
            <p className="mt-2 text-sm text-ink-soft max-w-sm mx-auto leading-relaxed">
              Your tab is clean. Fill the basket with something honest and it will show
              up here, ready to track from pending to delivered.
            </p>
            <Link to="/" className="btn btn-spruce btn-hard mt-7">
              Browse the shelf <IconArrow size={16} />
            </Link>
          </div>
        </Reveal>
      )}

      <div className="mt-8 space-y-5">
        {orders?.map((order, idx) => {
          const open = expanded === order.id;
          return (
            <Reveal key={order.id} delay={idx * 60}>
              <article className={`card overflow-hidden transition-shadow duration-300 ${open ? "shadow-[8px_8px_0_rgba(28,43,33,0.85)]" : "hover:shadow-[5px_5px_0_rgba(28,43,33,0.35)]"}`}>
                <button
                  type="button"
                  onClick={() => setExpanded(open ? null : order.id)}
                  className="w-full flex flex-wrap items-center gap-x-5 gap-y-2 px-5 sm:px-6 py-4 text-left cursor-pointer group"
                >
                  <span className="font-display font-black text-lg tabular-nums group-hover:text-spruce transition-colors">
                    № {shortId(order.id)}
                  </span>
                  <StatusPill status={order.status} />
                  <span className="text-[12.5px] text-ink-soft font-semibold hidden sm:block">{fmtDate(order.created_at)}</span>
                  <span className="ml-auto font-display font-black text-xl tabular-nums">{fmt(order.total_amount)}</span>
                  <IconChevron size={17} className={`text-ink-soft transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                </button>

                {open && (
                  <div className="border-t border-dashed border-ink/20 animate-rise">
                    <div className="px-5 sm:px-6 py-5 grid md:grid-cols-[1.5fr_1fr] gap-6">
                      {/* items */}
                      <div>
                        <p className="text-[10.5px] font-black uppercase tracking-[0.2em] text-ink-soft">Items</p>
                        <table className="w-full mt-2.5 text-sm">
                          <tbody>
                            {order.items.map((item) => (
                              <tr key={item.id} className="border-b border-ink/8 last:border-0">
                                <td className="py-2 pr-3">
                                  <Link to={`/product/${item.product_id}`} className="font-semibold hover:text-spruce transition-colors">
                                    {productName(item.product_id)}
                                  </Link>
                                  <span className="block text-[11.5px] text-ink-soft">
                                    {fmt(item.unit_price)} × {item.quantity}
                                  </span>
                                </td>
                                <td className="py-2 text-right font-bold tabular-nums align-top">
                                  {fmt(item.unit_price * item.quantity)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr>
                              <td className="pt-3 text-right pr-3 text-[11px] font-black uppercase tracking-[0.18em] text-ink-soft">
                                Total · cash due
                              </td>
                              <td className="pt-3 text-right font-display font-black text-lg tabular-nums text-spruce">
                                {fmt(order.total_amount)}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>

                      {/* delivery */}
                      <div className="rounded-[5px] bg-paper border-[1.5px] border-ink/12 p-4 h-fit">
                        <p className="text-[10.5px] font-black uppercase tracking-[0.2em] text-ink-soft">Delivery</p>
                        <p className="mt-2.5 flex items-start gap-2 text-sm font-semibold leading-snug">
                          <IconPin size={15} className="mt-0.5 text-spruce shrink-0" /> {order.address}
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                          <IconPhone size={14} className="text-spruce shrink-0" /> {order.phone}
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                          <IconCash size={15} className="text-spruce shrink-0" /> Cash on delivery
                        </p>
                        {order.status === "PENDING" && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(order)}
                            className="mt-4 w-full btn h-9 border-[1.5px] border-clay/60 text-clay hover:bg-clay hover:text-bone hover:border-clay"
                          >
                            Cancel this order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            </Reveal>
          );
        })}
      </div>

      <ConfirmDialog
        open={cancelTarget !== null}
        title={`Cancel order № ${cancelTarget ? shortId(cancelTarget.id) : ""}?`}
        body="The truck hasn't left the depot yet, so this is painless. The order will be marked cancelled and no cash will change hands."
        confirmLabel="Yes, cancel it"
        busy={cancelling}
        onConfirm={confirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
