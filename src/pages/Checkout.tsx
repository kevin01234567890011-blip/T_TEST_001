import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import * as api from "../lib/api";
import { isOk, type OrderWithItems } from "../lib/types";
import { Spinner } from "../components/ui";
import {
  IconArrow,
  IconBox,
  IconCash,
  IconCheck,
  IconPhone,
  IconPin,
  IconReceipt,
  IconTruck,
} from "../components/icons";

const fmt = (n: number) => `$${n.toFixed(2)}`;
const shortId = (id: string) => id.slice(0, 8).toUpperCase();

const checkoutSchema = z.object({
  phone: z.string().trim().min(7, "Enter a reachable phone number"),
  address: z.string().trim().min(8, "Enter a full delivery address"),
});
type CheckoutVals = z.infer<typeof checkoutSchema>;

const SuccessPanel = ({ order }: { order: OrderWithItems }) => {
  const navigate = useNavigate();
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="card p-10 shadow-[10px_10px_0_rgba(28,43,33,0.9)]">
        <span className="mx-auto w-16 h-16 rounded-full bg-spruce text-bone flex items-center justify-center animate-pop">
          <IconCheck size={30} />
        </span>
        <p className="mt-5 text-[11px] font-black uppercase tracking-[0.24em] text-clay">Order written to the ledger</p>
        <h1 className="mt-2 font-display font-black text-4xl tracking-tight">The truck knows.</h1>
        <p className="mt-3 text-sm text-ink-soft leading-relaxed">
          Order <span className="font-bold text-ink tabular-nums">№ {shortId(order.id)}</span> is{" "}
          <span className="pill bg-brass/25 text-[#8a5f07] border border-brass/50 mx-1 align-middle">pending</span>{" "}
          with <span className="font-bold text-ink">{fmt(order.total_amount)}</span> due in cash when it arrives.
        </p>
        <div className="mt-5 rounded-[5px] bg-paper border-[1.5px] border-dashed border-ink/25 p-4 text-left">
          <p className="flex items-start gap-2 text-sm font-semibold">
            <IconPin size={15} className="mt-0.5 text-spruce shrink-0" /> {order.address}
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold">
            <IconPhone size={14} className="text-spruce shrink-0" /> {order.phone}
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold">
            <IconCash size={15} className="text-spruce shrink-0" /> Cash on delivery — {order.items.length}{" "}
            {order.items.length === 1 ? "line" : "lines"}, {order.items.reduce((s, i) => s + i.quantity, 0)} items
          </p>
        </div>
        <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
          <button type="button" className="btn btn-spruce btn-hard" onClick={() => navigate("/orders")}>
            <IconReceipt size={16} /> Track it in your orders
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate("/")}>
            Back to the shelf
          </button>
        </div>
      </div>
    </div>
  );
};

export default function Checkout() {
  const { profile } = useAuth();
  const { detailed, subtotal, clear } = useCart();
  const { push } = useToast();
  const [placed, setPlaced] = useState<OrderWithItems | null>(null);
  const [placingError, setPlacingError] = useState<string | null>(null);

  const form = useForm<CheckoutVals>({
    resolver: zodResolver(checkoutSchema),
    values: {
      phone: profile?.phone ?? "",
      address: profile?.address ?? "",
    },
  });

  if (!profile) return null;
  if (placed) return <SuccessPanel order={placed} />;

  if (detailed.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <span className="mx-auto w-16 h-16 rounded-full border-[1.5px] border-dashed border-ink/25 flex items-center justify-center">
          <IconBox size={26} className="text-ink/40" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-black tracking-tight">Nothing to check out.</h1>
        <p className="mt-2 text-sm text-ink-soft leading-relaxed">
          The basket is empty — the till can't ring up thin air. Pick something off the
          shelf first.
        </p>
        <Link to="/" className="btn btn-spruce btn-hard mt-7">
          Browse the shelf <IconArrow size={16} />
        </Link>
      </div>
    );
  }

  const itemCount = detailed.reduce((s, l) => s + l.quantity, 0);

  const onPlace = form.handleSubmit(async (vals) => {
    setPlacingError(null);
    const r = await api.createOrder({
      userId: profile.id,
      phone: vals.phone,
      address: vals.address,
      lines: detailed.map((l) => ({
        productId: l.product.id,
        quantity: l.quantity,
        unitPrice: l.product.price,
      })),
    });
    if (!isOk(r)) {
      setPlacingError(r.error);
      push(r.error, "error");
      return;
    }
    clear();
    setPlaced(r.data);
    push("Order placed — cash ready at the door.");
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <p className="text-[11.5px] font-black uppercase tracking-[0.24em] text-clay">Settle up</p>
      <h1 className="mt-1 font-display font-black text-4xl sm:text-5xl tracking-tight">
        Checkout<span className="text-brass">.</span>
      </h1>

      <div className="mt-8 grid lg:grid-cols-[1.25fr_1fr] gap-8 items-start">
        {/* left: delivery + payment */}
        <div className="space-y-6">
          <div className="card p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[4px] bg-spruce text-bone flex items-center justify-center text-sm font-black font-body">1</span>
              Delivery details
            </h2>
            <form onSubmit={onPlace} className="mt-5 space-y-4" noValidate id="checkout-form">
              <div>
                <label className="label" htmlFor="co-phone">
                  <span className="inline-flex items-center gap-1.5"><IconPhone size={12} /> Phone for the driver</span>
                </label>
                <input id="co-phone" type="tel" className={`input ${form.formState.errors.phone ? "input-error" : ""}`} {...form.register("phone")} />
                {form.formState.errors.phone && (
                  <p className="mt-1.5 text-[12.5px] font-semibold text-clay">{form.formState.errors.phone.message}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="co-address">
                  <span className="inline-flex items-center gap-1.5"><IconPin size={12} /> Where the truck should stop</span>
                </label>
                <textarea id="co-address" rows={3} className={`input h-auto py-2.5 resize-none ${form.formState.errors.address ? "input-error" : ""}`} {...form.register("address")} />
                {form.formState.errors.address && (
                  <p className="mt-1.5 text-[12.5px] font-semibold text-clay">{form.formState.errors.address.message}</p>
                )}
              </div>
            </form>
          </div>

          <div className="card p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[4px] bg-spruce text-bone flex items-center justify-center text-sm font-black font-body">2</span>
              Payment method
            </h2>
            <div className="mt-5 rounded-[5px] border-[2px] border-spruce bg-spruce/6 p-4 flex items-start gap-3.5 relative">
              <span className="absolute -top-2.5 right-3 pill bg-spruce text-bone">the only way</span>
              <span className="w-10 h-10 rounded-[5px] bg-spruce text-bone flex items-center justify-center shrink-0">
                <IconCash size={20} />
              </span>
              <div>
                <p className="font-bold">Cash on delivery</p>
                <p className="mt-1 text-[13px] text-ink-soft leading-relaxed">
                  Pay the driver when the goods reach your door. No cards, no links, no
                  typing your number into anything.
                </p>
              </div>
              <span className="ml-auto mt-1 w-5 h-5 rounded-full border-2 border-spruce flex items-center justify-center shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-spruce" />
              </span>
            </div>
          </div>

          {placingError && (
            <div className="card border-clay/60 bg-clay/8 p-4 text-sm font-semibold text-clay">
              {placingError}
            </div>
          )}
        </div>

        {/* right: order summary receipt */}
        <aside className="lg:sticky lg:top-24">
          <div className="card shadow-[8px_8px_0_rgba(28,43,33,0.85)] overflow-hidden">
            <div className="bg-pine text-bone px-5 py-4 flex items-center justify-between">
              <p className="font-display font-bold text-lg">Order summary</p>
              <span className="pill bg-brass text-ink">{itemCount} items</span>
            </div>
            <div className="px-5 py-4 max-h-72 overflow-y-auto divide-y divide-dashed divide-ink/15">
              {detailed.map((l) => (
                <div key={l.productId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="w-12 h-12 rounded-[4px] overflow-hidden border border-ink/12 shrink-0">
                    <img src={l.product.image_url} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold leading-tight truncate">{l.product.name}</p>
                    <p className="text-[12px] text-ink-soft tabular-nums">
                      {fmt(l.product.price)} × {l.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular-nums">{fmt(l.product.price * l.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t-[1.5px] border-dashed border-ink/25 px-5 py-4 bg-paper/70">
              <div className="flex justify-between text-sm text-ink-soft font-semibold">
                <span>Subtotal</span>
                <span className="tabular-nums text-ink">{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-ink-soft font-semibold mt-1.5">
                <span className="flex items-center gap-1.5"><IconTruck size={14} /> Delivery</span>
                <span>due at the door</span>
              </div>
              <div className="flex items-baseline justify-between mt-3 pt-3 border-t border-ink/15">
                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-ink-soft">Cash due</span>
                <span className="font-display text-3xl font-black tabular-nums text-spruce">{fmt(subtotal)}</span>
              </div>
              <button
                type="submit"
                form="checkout-form"
                className="btn btn-brass btn-hard w-full mt-5"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? <Spinner /> : <IconCash size={17} />}
                {form.formState.isSubmitting ? "Writing the order…" : `Place order — ${fmt(subtotal)}`}
              </button>
              <p className="mt-3 text-[11.5px] text-ink-soft text-center">
                Placed as <span className="font-bold text-ink">{profile.email}</span> · starts as pending
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
