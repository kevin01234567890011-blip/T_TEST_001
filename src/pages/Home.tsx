import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../lib/api";
import { isOk, type Product } from "../lib/types";
import { useCart } from "../context/CartContext";
import { Reveal } from "../components/ui";
import {
  IconArrow,
  IconBox,
  IconCart,
  IconCash,
  IconCheck,
  IconClock,
  IconSpark,
  IconTruck,
} from "../components/icons";

const fmt = (n: number) => `$${n.toFixed(2)}`;
const pad = (n: number) => String(n).padStart(2, "0");

const TICKER = [
  "Cash on delivery — pay at your door",
  "Ten goods, no filler",
  "Delivery Tuesday to Saturday",
  "Cancel any pending order",
  "Est. 1987 · Depot Street, Astoria",
];

const Ticker = () => (
  <div className="bg-brass text-ink border-b-[1.5px] border-ink overflow-hidden py-2" aria-hidden="true">
    <div className="flex w-max animate-ticker">
      {[0, 1].map((half) => (
        <div key={half} className="flex items-center">
          {TICKER.map((t) => (
            <span key={`${half}-${t}`} className="flex items-center text-[12.5px] font-bold uppercase tracking-[0.16em] whitespace-nowrap">
              <span className="px-5">{t}</span>
              <IconSpark size={13} />
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);

const OrderTicket = () => (
  <div className="relative">
    <div className="card rotate-2 shadow-[10px_10px_0_rgba(28,43,33,0.9)] p-6 transition-transform duration-300 hover:rotate-0">
      <div className="flex items-center justify-between border-b border-dashed border-ink/25 pb-3">
        <p className="text-[11px] font-black uppercase tracking-[0.22em] text-spruce">Order ticket</p>
        <p className="text-[11px] font-bold text-ink-soft tabular-nums">№ 0042</p>
      </div>
      <ol className="mt-4 space-y-3.5">
        {[
          { icon: <IconBox size={17} />, title: "Pick your goods", note: "Straight off the shelf" },
          { icon: <IconCheck size={17} />, title: "We confirm it", note: "Status moves to confirmed" },
          { icon: <IconTruck size={17} />, title: "Truck leaves the depot", note: "Tue – Sat, county-wide" },
          { icon: <IconCash size={17} />, title: "Pay cash at the door", note: "Exact change appreciated" },
        ].map((s, i) => (
          <li key={s.title} className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-[4px] bg-spruce text-bone flex items-center justify-center shrink-0">
              {s.icon}
            </span>
            <span>
              <span className="block text-sm font-bold leading-tight">
                <span className="text-brass mr-1 tabular-nums">{pad(i + 1)}</span>
                {s.title}
              </span>
              <span className="block text-[12.5px] text-ink-soft mt-0.5">{s.note}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-5 pt-3 border-t border-dashed border-ink/25 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-soft">Payment method</span>
        <span className="pill bg-ink text-bone">cash on delivery</span>
      </div>
    </div>
    {/* rotating stamp */}
    <div className="absolute -top-8 -left-8 w-24 h-24 hidden sm:block" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="w-full h-full animate-spin-slow">
        <defs>
          <path id="stampCircle" d="M 50,50 m -34,0 a 34,34 0 1,1 68,0 a 34,34 0 1,1 -68,0" />
        </defs>
        <circle cx="50" cy="50" r="47" fill="var(--color-clay)" />
        <circle cx="50" cy="50" r="22" fill="none" stroke="var(--color-bone)" strokeWidth="1.5" strokeDasharray="3 3" />
        <text fill="var(--color-bone)" fontSize="11.5" fontWeight="800" letterSpacing="2.6">
          <textPath href="#stampCircle">C.O.D. ONLY · NO CARDS · C.O.D. ONLY ·</textPath>
        </text>
        <text x="50" y="56" textAnchor="middle" fill="var(--color-bone)" fontSize="17" fontWeight="900">$</text>
      </svg>
    </div>
  </div>
);

const ProductCard = ({ product, index }: { product: Product; index: number }) => {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const onAdd = () => {
    add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <Reveal delay={(index % 2) * 70}>
      <article className="group card overflow-hidden flex flex-col sm:flex-row transition-all duration-300 hover:shadow-[8px_8px_0_rgba(28,43,33,0.9)] hover:-translate-y-0.5">
        <Link to={`/product/${product.id}`} className="relative sm:w-56 shrink-0 overflow-hidden bg-pine-soft">
          <div className="aspect-[4/3] sm:aspect-square w-full overflow-hidden">
            <img
              src={product.image_url}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
            />
          </div>
          <span className="absolute top-2.5 left-2.5 pill bg-paper/95 text-ink shadow-sm">№ {pad(product.id)}</span>
        </Link>
        <div className="flex-1 p-5 flex flex-col">
          <div className="flex items-baseline justify-between gap-3">
            <Link
              to={`/product/${product.id}`}
              className="font-display text-[21px] font-bold leading-tight hover:text-spruce transition-colors"
            >
              {product.name}
            </Link>
            <span className="font-display text-lg font-black text-spruce tabular-nums whitespace-nowrap">
              {fmt(product.price)}
            </span>
          </div>
          <p className="mt-2 text-sm text-ink-soft leading-relaxed line-clamp-2">{product.description}</p>
          <div className="mt-auto pt-4 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onAdd}
              className={`btn btn-hard h-10 flex-1 sm:flex-none sm:px-5 ${
                added ? "bg-brass text-ink" : "btn-spruce"
              }`}
            >
              {added ? (
                <>
                  <IconCheck size={16} /> Added
                </>
              ) : (
                <>
                  <IconCart size={16} /> Add to basket
                </>
              )}
            </button>
            <Link
              to={`/product/${product.id}`}
              className="btn btn-outline h-10 group/link"
            >
              Details
              <IconArrow size={15} className="transition-transform duration-200 group-hover/link:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </article>
    </Reveal>
  );
};

const RULES = [
  {
    title: "Cash on delivery, always.",
    body: "No cards, no gateways, no processing fees. The driver carries a ledger and you settle up at the door — exact change earns you a nod of deep respect.",
  },
  {
    title: "Cancel while it's pending.",
    body: "Changed your mind before the truck rolls? Any pending order can be cancelled from your orders page with one click — no phone call required.",
  },
  {
    title: "If it breaks, bring it back.",
    body: "Every good on this shelf is meant to be used hard. If one fails you inside thirty days, bring it to the counter and we'll make it right.",
  },
];

export default function Home() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api.listProducts().then((r) => {
      if (!alive) return;
      if (isOk(r)) setProducts(r.data);
      else setError(r.error);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div>
      <Ticker />

      {/* intro band */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-14 grid lg:grid-cols-[1.45fr_1fr] gap-12 lg:gap-16 items-center">
        <div>
          <Reveal>
            <p className="flex items-center gap-2.5 text-[11.5px] font-black uppercase tracking-[0.24em] text-spruce">
              <span className="inline-block w-8 h-[2px] bg-spruce" />
              Est. 1987 · Astoria, Oregon
            </p>
            <h1 className="mt-4 font-display font-black text-[clamp(2.6rem,6vw,4.6rem)] leading-[0.98] tracking-tight">
              Everyday goods
              <br />
              for the{" "}
              <em className="italic font-light text-spruce relative">
                long haul.
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 220 12" fill="none" aria-hidden="true">
                  <path d="M3 9c40-6 140-6 214-2" stroke="var(--color-brass)" strokeWidth="4.5" strokeLinecap="round" />
                </svg>
              </em>
            </h1>
            <p className="mt-6 text-[17px] text-ink-soft leading-relaxed max-w-xl">
              Ten things we believe in, stocked deep and priced plain. Order from the
              shelf below — the truck comes Tuesday to Saturday, and you pay cash
              when it stops at your door.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              {[
                { icon: <IconBox size={15} />, text: "Ten goods on the shelf" },
                { icon: <IconCash size={15} />, text: "Cash on delivery" },
                { icon: <IconClock size={15} />, text: "Delivered Tue – Sat" },
              ].map((c) => (
                <span
                  key={c.text}
                  className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full border-[1.5px] border-ink/20 bg-bone text-[13px] font-semibold text-ink-soft hover:border-spruce hover:text-spruce transition-colors"
                >
                  <span className="text-spruce">{c.icon}</span>
                  {c.text}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
        <Reveal delay={150} className="lg:justify-self-end w-full max-w-md">
          <OrderTicket />
        </Reveal>
      </section>

      {/* the shelf */}
      <section id="shelf" className="max-w-6xl mx-auto px-4 sm:px-6 pb-8 scroll-mt-24">
        <Reveal>
          <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-4 mb-8">
            <div>
              <p className="text-[11.5px] font-black uppercase tracking-[0.24em] text-clay">The full catalog</p>
              <h2 className="font-display font-black text-4xl sm:text-5xl tracking-tight mt-1">
                The shelf<span className="text-brass">.</span>
              </h2>
            </div>
            <p className="hidden sm:block text-sm text-ink-soft font-semibold pb-1.5">
              {products ? `${products.length} items in stock` : "Taking inventory…"}
            </p>
          </div>
        </Reveal>

        {error ? (
          <div className="card p-10 text-center">
            <p className="font-display text-2xl font-bold">The stockroom is unreachable.</p>
            <p className="mt-2 text-sm text-ink-soft">{error}</p>
            <button type="button" className="btn btn-spruce btn-hard mt-6" onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        ) : !products ? (
          <div className="grid sm:grid-cols-2 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card flex flex-col sm:flex-row overflow-hidden">
                <div className="sm:w-56 aspect-[4/3] sm:aspect-square bg-ink/8 animate-pulse" />
                <div className="flex-1 p-5 space-y-3">
                  <div className="h-5 w-2/3 bg-ink/8 rounded animate-pulse" />
                  <div className="h-3.5 w-full bg-ink/6 rounded animate-pulse" />
                  <div className="h-3.5 w-5/6 bg-ink/6 rounded animate-pulse" />
                  <div className="h-9 w-36 bg-ink/8 rounded animate-pulse mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* house rules */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-16">
        <div className="grid lg:grid-cols-[1fr_1.6fr] gap-10">
          <Reveal>
            <p className="text-[11.5px] font-black uppercase tracking-[0.24em] text-clay">Fine print, enlarged</p>
            <h2 className="font-display font-black text-4xl sm:text-5xl tracking-tight mt-1 leading-[1.02]">
              House
              <br />
              rules<span className="text-brass">.</span>
            </h2>
            <p className="mt-4 text-sm text-ink-soft leading-relaxed max-w-xs">
              Three of them, unchanged since 1987. They keep the ledger simple and
              the handshake meaningful.
            </p>
          </Reveal>
          <div>
            {RULES.map((r, i) => (
              <Reveal key={r.title} delay={i * 80}>
                <div className="group flex gap-6 py-6 border-t-[1.5px] border-ink/15 hover:bg-bone transition-colors px-2 -mx-2">
                  <span className="font-display font-black text-3xl text-ink/25 group-hover:text-brass transition-colors tabular-nums leading-none">
                    {pad(i + 1)}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold group-hover:text-spruce transition-colors">{r.title}</h3>
                    <p className="mt-1.5 text-sm text-ink-soft leading-relaxed max-w-xl">{r.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
            <div className="border-t-[1.5px] border-ink/15" />
          </div>
        </div>
      </section>
    </div>
  );
}
