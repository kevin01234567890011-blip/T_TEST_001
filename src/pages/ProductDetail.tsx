import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as api from "../lib/api";
import { isOk, type Product } from "../lib/types";
import { useCart } from "../context/CartContext";
import { FullLoader, QtyStepper, Reveal } from "../components/ui";
import {
  IconArrow,
  IconBox,
  IconCart,
  IconCash,
  IconCheck,
  IconTruck,
} from "../components/icons";

const fmt = (n: number) => `$${n.toFixed(2)}`;
const pad = (n: number) => String(n).padStart(2, "0");

const NotOnShelf = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center">
    <Reveal>
      <p className="font-display font-black text-[clamp(4rem,12vw,8rem)] leading-none text-ink/12">404</p>
      <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tight -mt-4">
        Nothing on this shelf.
      </h1>
      <p className="mt-3 text-ink-soft max-w-md mx-auto leading-relaxed">
        The item you're after was never in the catalog, or its tag number got smudged
        beyond reading. The full catalog is ten items wide — all of it one click away.
      </p>
      <Link to="/" className="btn btn-spruce btn-hard mt-8">
        Back to the shelf <IconArrow size={16} />
      </Link>
    </Reveal>
  </div>
);

export default function ProductDetail() {
  const { id } = useParams();
  const numericId = Number(id);
  const validId = Number.isInteger(numericId) && numericId > 0;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(validId);
  const [error, setError] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { add } = useCart();

  useEffect(() => {
    if (!validId) return;
    let alive = true;
    setLoading(true);
    api.getProduct(numericId).then((r) => {
      if (!alive) return;
      setLoading(false);
      if (isOk(r)) setProduct(r.data);
      else setError(r.error);
    });
    return () => {
      alive = false;
    };
  }, [numericId, validId]);

  if (!validId) return <NotOnShelf />;
  if (loading) return <FullLoader label="Fetching the tag card…" />;
  if (error)
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <p className="font-display text-2xl font-bold">Couldn't reach the stockroom.</p>
        <p className="mt-2 text-sm text-ink-soft">{error}</p>
        <Link to="/" className="btn btn-spruce btn-hard mt-6">Back to the shelf</Link>
      </div>
    );
  if (!product) return <NotOnShelf />;

  const onAdd = () => {
    add(product, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-bold text-ink-soft hover:text-spruce transition-colors group"
      >
        <IconArrow size={16} className="rotate-180 transition-transform group-hover:-translate-x-0.5" />
        Back to the shelf
      </Link>

      <div className="mt-6 grid lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        <Reveal>
          <div className="relative">
            <div className="card overflow-hidden shadow-[10px_10px_0_rgba(28,43,33,0.9)]">
              <div className="aspect-square overflow-hidden bg-pine-soft">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
                />
              </div>
            </div>
            <span className="absolute -top-3.5 -left-3.5 w-14 h-14 rounded-full bg-brass border-[2.5px] border-ink flex items-center justify-center font-display font-black text-lg shadow-[3px_3px_0_var(--color-ink)] -rotate-6">
              {pad(product.id)}
            </span>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <p className="text-[11.5px] font-black uppercase tracking-[0.24em] text-clay">
            Item № {pad(product.id)} of 10
          </p>
          <h1 className="mt-2 font-display font-black text-[clamp(2rem,4.5vw,3.4rem)] leading-[1.02] tracking-tight">
            {product.name}
          </h1>

          <div className="mt-4 inline-flex items-baseline gap-2 px-4 py-2 rounded-[4px] bg-ink text-bone shadow-[4px_4px_0_rgba(222,155,30,0.9)]">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-bone/60">Price</span>
            <span className="font-display text-2xl font-black tabular-nums">{fmt(product.price)}</span>
          </div>

          <p className="mt-5 text-[16px] text-ink-soft leading-relaxed max-w-lg">{product.description}</p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <QtyStepper value={qty} onChange={(q) => setQty(Math.max(1, q))} />
            <button
              type="button"
              onClick={onAdd}
              className={`btn btn-hard h-11 px-7 ${added ? "bg-brass text-ink" : "btn-spruce"}`}
            >
              {added ? (
                <>
                  <IconCheck size={17} /> In the basket
                </>
              ) : (
                <>
                  <IconCart size={17} /> Add to basket — {fmt(product.price * qty)}
                </>
              )}
            </button>
          </div>

          <dl className="mt-9 divide-y divide-ink/12 border-y-[1.5px] border-ink/15 max-w-lg">
            {[
              { icon: <IconCash size={17} />, term: "Payment", note: "Cash on delivery — settled at your door" },
              { icon: <IconTruck size={17} />, term: "Delivery", note: "Tuesday to Saturday, county-wide" },
              { icon: <IconBox size={17} />, term: "Wrapped in", note: "Brown paper and honest string" },
            ].map((row) => (
              <div key={row.term} className="flex items-center gap-3.5 py-3.5">
                <span className="w-9 h-9 rounded-[4px] bg-spruce/10 border border-spruce/30 text-spruce flex items-center justify-center shrink-0">
                  {row.icon}
                </span>
                <div>
                  <dt className="text-[11px] font-black uppercase tracking-[0.16em] text-ink-soft">{row.term}</dt>
                  <dd className="text-sm font-semibold">{row.note}</dd>
                </div>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </div>
  );
}
