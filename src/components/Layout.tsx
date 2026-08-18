import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import {
  IconBasket,
  IconCart,
  IconCash,
  IconChevron,
  IconOut,
  IconReceipt,
  IconShield,
  IconTruck,
  IconUser,
  IconX,
  Logo,
} from "./icons";
import { QtyStepper } from "./ui";

const money = (n: number) => `$${n.toFixed(2)}`;

const fmt = (n: number) => `$${n.toFixed(2)}`;

/* ================= header ================= */

const Header = () => {
  const { profile, isAdmin, signOut } = useAuth();
  const { count, setDrawerOpen } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 rounded-[4px] text-sm font-semibold tracking-wide transition-colors ${
      isActive ? "bg-ink text-bone" : "text-ink-soft hover:text-ink hover:bg-ink/6"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm border-b-[1.5px] border-ink/15">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[64px] flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2.5 group mr-2">
          <Logo size={34} className="transition-transform duration-300 group-hover:-rotate-6" />
          <span className="leading-none">
            <span className="block font-display font-black text-[17px] tracking-tight">
              Alder&nbsp;&amp;&nbsp;Ash
            </span>
            <span className="block text-[9.5px] font-bold uppercase tracking-[0.24em] text-spruce mt-0.5">
              General Store
            </span>
          </span>
        </Link>

        <nav className="hidden sm:flex items-center gap-1 ml-2">
          <NavLink to="/" end className={navLink}>
            The Shelf
          </NavLink>
          {profile && (
            <NavLink to="/orders" className={navLink}>
              Your Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLink}>
              Back Office
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {profile ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 h-10 pl-2 pr-2.5 rounded-[4px] border-[1.5px] border-ink/20 hover:border-ink/45 hover:bg-bone transition-colors cursor-pointer"
              >
                <span
                  className={`w-7 h-7 rounded-[4px] flex items-center justify-center text-[11px] font-black text-bone ${
                    isAdmin ? "bg-clay" : "bg-spruce"
                  }`}
                >
                  {profile.first_name[0]}
                  {profile.last_name[0]}
                </span>
                <span className="hidden md:block text-sm font-semibold max-w-[110px] truncate">
                  {profile.first_name}
                </span>
                <IconChevron size={14} className={`text-ink-soft transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 card shadow-[6px_6px_0_rgba(15,36,26,0.18)] overflow-hidden animate-rise">
                  <div className="px-3.5 py-2.5 border-b border-ink/10 bg-paper/60">
                    <p className="text-sm font-bold truncate">{profile.first_name} {profile.last_name}</p>
                    <p className="text-[11px] text-ink-soft truncate">{profile.email}</p>
                  </div>
                  <button
                    type="button"
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-semibold hover:bg-spruce hover:text-bone transition-colors cursor-pointer"
                    onClick={() => { setMenuOpen(false); navigate(`/user/${profile.id}`); }}
                  >
                    <IconUser size={16} /> Profile
                  </button>
                  <button
                    type="button"
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-semibold hover:bg-spruce hover:text-bone transition-colors cursor-pointer"
                    onClick={() => { setMenuOpen(false); navigate("/orders"); }}
                  >
                    <IconReceipt size={16} /> Orders
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-semibold hover:bg-spruce hover:text-bone transition-colors cursor-pointer"
                      onClick={() => { setMenuOpen(false); navigate("/admin"); }}
                    >
                      <IconShield size={16} /> Back office
                    </button>
                  )}
                  <button
                    type="button"
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-semibold text-clay hover:bg-clay hover:text-bone transition-colors border-t border-ink/10 cursor-pointer"
                    onClick={async () => { setMenuOpen(false); await signOut(); navigate("/"); }}
                  >
                    <IconOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-outline h-10 px-3.5 sm:px-5">
              <IconUser size={16} className="sm:hidden" />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          )}

          <button
            type="button"
            aria-label="Open basket"
            onClick={() => setDrawerOpen(true)}
            className="relative flex items-center gap-2 h-10 px-3.5 rounded-[4px] bg-spruce text-bone font-semibold text-sm shadow-[3px_3px_0_var(--color-ink)] hover:bg-spruce-deep hover:-translate-y-px active:translate-y-px active:shadow-[1px_1px_0_var(--color-ink)] transition-all cursor-pointer"
          >
            <IconCart size={18} />
            <span className="hidden sm:inline">Basket</span>
            {count > 0 && (
              <span
                key={count}
                className="absolute -top-2 -right-2 min-w-[20px] h-[20px] px-1 rounded-full bg-brass text-ink text-[11px] font-black flex items-center justify-center border-2 border-paper animate-pop"
              >
                {count > 99 ? "99+" : count}
              </span>
            )}
          </button>
        </div>
      </div>
      <div className="awning" aria-hidden="true" />
    </header>
  );
};

/* ================= cart drawer ================= */

const CartDrawer = () => {
  const { detailed, count, subtotal, drawerOpen, setDrawerOpen, setQuantity, remove } = useCart();
  const { profile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setDrawerOpen]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  return (
    <div className={`fixed inset-0 z-[70] ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
      <div
        className={`absolute inset-0 bg-pine/55 transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "opacity-0"}`}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className={`absolute right-0 top-0 h-full w-full max-w-md bg-pine text-bone flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.35)] transition-transform duration-300 ease-[cubic-bezier(0.2,1,0.3,1)] ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-bone/12">
          <div className="flex items-center gap-2.5">
            <IconBasket size={22} className="text-brass" />
            <h2 className="font-display text-xl font-bold">
              Your basket
              <span className="ml-2 text-brass text-sm font-body font-bold">
                {count} {count === 1 ? "item" : "items"}
              </span>
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close basket"
            onClick={() => setDrawerOpen(false)}
            className="w-9 h-9 rounded-[4px] flex items-center justify-center text-bone/70 hover:bg-bone/12 hover:text-bone transition-colors cursor-pointer"
          >
            <IconX size={19} />
          </button>
        </div>

        {detailed.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="w-16 h-16 rounded-full border-[1.5px] border-dashed border-bone/30 flex items-center justify-center">
              <IconBasket size={26} className="text-bone/50" />
            </span>
            <p className="font-display text-lg font-semibold text-bone/90">The basket is empty.</p>
            <p className="text-sm text-bone/60 leading-relaxed">
              Ten honest goods sit on the shelf, waiting to be wrapped in brown paper.
            </p>
            <button
              type="button"
              className="btn btn-brass btn-hard mt-2"
              onClick={() => { setDrawerOpen(false); navigate("/"); }}
            >
              Browse the shelf
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto scroll-slim px-5 py-4 space-y-4">
              {detailed.map((line) => (
                <div key={line.productId} className="flex gap-3.5 group">
                  <div className="w-[72px] h-[72px] rounded-[5px] overflow-hidden border border-bone/15 shrink-0 bg-pine-soft">
                    <img src={line.product.image_url} alt={line.product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${line.product.id}`}
                        onClick={() => setDrawerOpen(false)}
                        className="font-display font-semibold text-[15px] leading-snug hover:text-brass transition-colors"
                      >
                        {line.product.name}
                      </Link>
                      <button
                        type="button"
                        aria-label={`Remove ${line.product.name}`}
                        onClick={() => remove(line.productId)}
                        className="text-bone/45 hover:text-clay transition-colors shrink-0 cursor-pointer"
                      >
                        <IconX size={15} />
                      </button>
                    </div>
                    <p className="text-[12px] text-bone/55 mt-0.5">{fmt(line.product.price)} each</p>
                    <div className="flex items-center justify-between mt-2">
                      <QtyStepper
                        compact
                        tone="dark"
                        value={line.quantity}
                        onChange={(q) => setQuantity(line.productId, q)}
                      />
                      <span className="font-bold tabular-nums text-brass">{fmt(line.product.price * line.quantity)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-bone/25 px-5 py-4 bg-pine-soft/60">
              <div className="flex items-center justify-between text-sm text-bone/70">
                <span>Delivery</span>
                <span className="flex items-center gap-1.5 font-semibold text-bone/90">
                  <IconTruck size={15} /> at the door
                </span>
              </div>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-sm font-bold uppercase tracking-[0.14em] text-bone/70">Subtotal</span>
                <span className="font-display text-2xl font-black text-brass tabular-nums">{money(subtotal)}</span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[12px] text-bone/55">
                <IconCash size={14} className="text-brass" /> Cash on delivery — pay when the truck arrives.
              </p>
              <button
                type="button"
                className="btn btn-brass btn-hard w-full mt-4"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate(profile ? "/checkout" : "/login?next=/checkout");
                }}
              >
                {profile ? "Go to checkout" : "Sign in to checkout"}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

/* ================= toasts ================= */

const ToastViewport = () => {
  const { toasts, dismiss } = useToast();
  return (
    <div className="fixed bottom-5 left-5 z-[90] flex flex-col gap-2.5 max-w-[calc(100vw-40px)]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`animate-toast-in flex items-center gap-3 pl-3.5 pr-2 py-2.5 rounded-[5px] border-[1.5px] shadow-[4px_4px_0_rgba(15,36,26,0.25)] text-sm font-semibold ${
            t.tone === "error"
              ? "bg-clay text-bone border-clay"
              : t.tone === "info"
                ? "bg-ink text-bone border-ink"
                : "bg-pine text-bone border-pine"
          }`}
        >
          <span className={`w-2 h-2 rounded-full shrink-0 ${t.tone === "error" ? "bg-brass-soft" : "bg-brass"}`} />
          <span className="leading-snug">{t.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismiss(t.id)}
            className="ml-1 w-7 h-7 flex items-center justify-center rounded-[4px] hover:bg-bone/12 transition-colors cursor-pointer"
          >
            <IconX size={13} />
          </button>
        </div>
      ))}
    </div>
  );
};

/* ================= footer ================= */

const Footer = () => (
  <footer className="mt-24 bg-pine text-bone relative overflow-hidden">
    <div className="awning" aria-hidden="true" />
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-8">
      <div className="grid md:grid-cols-[1.4fr_1fr_1fr] gap-10">
        <div>
          <p className="font-display font-black text-4xl sm:text-5xl tracking-tight leading-none">
            Alder <span className="text-brass">&amp;</span> Ash
          </p>
          <p className="mt-3 text-sm text-bone/60 leading-relaxed max-w-sm">
            A ten-item general store on Depot Street. We order small, sell honest,
            and only take cash — handed over at your own front door.
          </p>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brass">Counter hours</p>
          <ul className="mt-3 space-y-1.5 text-sm text-bone/75">
            <li className="flex justify-between gap-4"><span>Tue – Fri</span><span className="tabular-nums">9:00 – 17:30</span></li>
            <li className="flex justify-between gap-4"><span>Saturday</span><span className="tabular-nums">8:00 – 14:00</span></li>
            <li className="flex justify-between gap-4"><span>Sun &amp; Mon</span><span className="text-brass font-semibold">Gone fishing</span></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brass">The fine print</p>
          <ul className="mt-3 space-y-1.5 text-sm text-bone/75">
            <li>Cash on delivery only.</li>
            <li>Pending orders cancel any time.</li>
            <li>Deliveries Tue – Sat, county-wide.</li>
            <li className="text-bone/50">(503) 555-0100 · 12 Depot St, Astoria</li>
          </ul>
        </div>
      </div>
      <div className="mt-12 pt-5 border-t border-bone/12 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-bone/45">
        <span>© {new Date().getFullYear()} Alder &amp; Ash General Store. Built on Supabase.</span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-brass inline-block" />
          Ledger status: open for orders
        </span>
      </div>
    </div>
  </footer>
);

/* ================= layout ================= */

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }), [pathname]);
  return null;
};

export const Layout = () => (
  <div className="min-h-screen flex flex-col">
    <ScrollToTop />
    <Header />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
    <CartDrawer />
    <ToastViewport />
  </div>
);
