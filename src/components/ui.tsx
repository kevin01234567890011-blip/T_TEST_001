import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { OrderStatus } from "../lib/types";
import { IconMinus, IconPlus, IconX, IconAlert } from "./icons";

/* ---------- scroll reveal ---------- */

export const Reveal = ({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${inView ? "in" : ""} ${className}`}
    >
      {children}
    </div>
  );
};

/* ---------- spinner ---------- */

export const Spinner = ({ className = "" }: { className?: string }) => (
  <svg
    className={`animate-spin ${className}`}
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const FullLoader = ({ label = "Fetching from the stockroom…" }: { label?: string }) => (
  <div className="min-h-[55vh] flex flex-col items-center justify-center gap-4 text-ink-soft">
    <Spinner className="w-8 h-8 text-spruce" />
    <p className="text-sm font-semibold tracking-wide">{label}</p>
  </div>
);

/* ---------- status pill ---------- */

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-brass/20 text-[#8a5f07] border border-brass/50",
  CONFIRMED: "bg-spruce/12 text-spruce border border-spruce/40",
  SHIPPED: "bg-harbor/12 text-harbor border border-harbor/40",
  DELIVERED: "bg-spruce text-bone border border-spruce",
  CANCELLED: "bg-clay/12 text-clay border border-clay/45",
};

const STATUS_DOT: Record<OrderStatus, string> = {
  PENDING: "bg-brass",
  CONFIRMED: "bg-spruce",
  SHIPPED: "bg-harbor",
  DELIVERED: "bg-bone",
  CANCELLED: "bg-clay",
};

export const StatusPill = ({ status }: { status: OrderStatus }) => (
  <span className={`pill ${STATUS_STYLES[status]}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[status]}`} />
    {status.toLowerCase()}
  </span>
);

/* ---------- quantity stepper ---------- */

export const QtyStepper = ({
  value,
  onChange,
  compact = false,
  tone = "light",
}: {
  value: number;
  onChange: (next: number) => void;
  compact?: boolean;
  tone?: "light" | "dark";
}) => {
  const btn =
    tone === "dark"
      ? "hover:bg-bone/15 text-bone/90"
      : "hover:bg-ink/8 text-ink";
  return (
    <div
      className={`inline-flex items-center rounded-[4px] border-[1.5px] overflow-hidden ${
        tone === "dark" ? "border-bone/25" : "border-ink/25"
      }`}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => onChange(value - 1)}
        className={`${btn} ${compact ? "w-7 h-7" : "w-9 h-9"} flex items-center justify-center transition-colors cursor-pointer`}
      >
        <IconMinus size={14} />
      </button>
      <span
        className={`${compact ? "w-7" : "w-9"} text-center text-sm font-bold tabular-nums ${
          tone === "dark" ? "text-bone" : "text-ink"
        }`}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => onChange(value + 1)}
        className={`${btn} ${compact ? "w-7 h-7" : "w-9 h-9"} flex items-center justify-center transition-colors cursor-pointer`}
      >
        <IconPlus size={14} />
      </button>
    </div>
  );
};

/* ---------- confirm dialog ---------- */

export const ConfirmDialog = ({
  open,
  title,
  body,
  confirmLabel,
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        aria-label="Close dialog"
        className="absolute inset-0 bg-pine/60 cursor-pointer"
        onClick={onClose}
      />
      <div className="relative card w-full max-w-md p-6 shadow-[8px_8px_0_rgba(15,36,26,0.35)] animate-rise">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 w-9 h-9 rounded-[4px] bg-clay/12 border border-clay/40 text-clay flex items-center justify-center shrink-0">
            <IconAlert size={18} />
          </span>
          <div>
            <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
            <p className="mt-1.5 text-sm text-ink-soft leading-relaxed">{body}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn btn-outline h-10" onClick={onClose}>
            Keep order
          </button>
          <button
            type="button"
            className="btn bg-clay text-bone hover:bg-[#963620] h-10"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? <Spinner /> : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------- misc ---------- */

export const CloseButton = ({ onClick, tone = "light" }: { onClick: () => void; tone?: "light" | "dark" }) => (
  <button
    type="button"
    aria-label="Close"
    onClick={onClick}
    className={`w-9 h-9 rounded-[4px] flex items-center justify-center transition-colors cursor-pointer ${
      tone === "dark" ? "text-bone/80 hover:bg-bone/12 hover:text-bone" : "text-ink-soft hover:bg-ink/8 hover:text-ink"
    }`}
  >
    <IconX size={18} />
  </button>
);
