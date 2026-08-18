import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { Spinner } from "../components/ui";
import {
  IconAlert,
  IconArrow,
  IconOut,
  IconReceipt,
  IconShield,
  IconUser,
  Logo,
} from "../components/icons";

/* ---------- schemas ---------- */

const signInSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
type SignInVals = z.infer<typeof signInSchema>;

const registerSchema = z
  .object({
    first_name: z.string().trim().min(1, "First name is required"),
    last_name: z.string().trim().min(1, "Last name is required"),
    email: z.string().min(1, "Email is required").email("Enter a valid email address"),
    phone: z.string().trim().min(7, "Enter a reachable phone number"),
    address: z.string().trim().min(8, "Enter a full delivery address"),
    password: z.string().min(6, "At least 6 characters"),
    confirm: z.string().min(1, "Confirm your password"),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });
type RegisterVals = z.infer<typeof registerSchema>;

const fieldErr = "mt-1.5 text-[12.5px] font-semibold text-clay flex items-center gap-1";

const DemoLedger = ({ onFill }: { onFill: (email: string, password: string) => void }) => (
  <div className="mt-8 border-[1.5px] border-dashed border-bone/30 rounded-[6px] p-4">
    <p className="text-[10.5px] font-black uppercase tracking-[0.22em] text-brass">Demo ledger — try either key</p>
    <div className="mt-3 space-y-2.5">
      {[
        { label: "Admin", email: "admin@alderandash.shop", password: "admin1234" },
        { label: "Customer", email: "customer@alderandash.shop", password: "customer1234" },
      ].map((a) => (
        <div key={a.email} className="flex items-center justify-between gap-3 bg-bone/6 rounded-[4px] px-3 py-2">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-brass-soft">{a.label}</p>
            <p className="text-[12.5px] text-bone/85 truncate tabular-nums">
              {a.email} · {a.password}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onFill(a.email, a.password)}
            className="shrink-0 text-[12px] font-bold h-8 px-3 rounded-[4px] bg-brass text-ink hover:bg-brass-soft transition-colors cursor-pointer"
          >
            Use
          </button>
        </div>
      ))}
    </div>
    <p className="mt-3 text-[11.5px] text-bone/50 leading-relaxed">
      Running without Supabase credentials — an in-browser store mirrors the real schema.
    </p>
  </div>
);

export default function Login() {
  const { profile, isAdmin, signIn, register, signOut } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");
  const [tab, setTab] = useState<"signin" | "register">("signin");
  const [formError, setFormError] = useState<string | null>(null);
  const [prefill, setPrefill] = useState<{ email: string; password: string } | null>(null);

  const afterAuth = (role: string, name: string) => {
    push(`Welcome${name ? `, ${name}` : ""} — you're signed in.`, "success");
    const target = next ?? (role === "ADMIN" ? "/admin" : "/orders");
    navigate(target, { replace: true });
  };

  const signInForm = useForm<SignInVals>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
    values: prefill ?? undefined,
  });

  const registerForm = useForm<RegisterVals>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      address: "",
      password: "",
      confirm: "",
    },
  });

  const onSignIn = signInForm.handleSubmit(async (vals) => {
    setFormError(null);
    const res = await signIn(vals.email, vals.password);
    if (res.error) return setFormError(res.error);
    if (res.profile) afterAuth(res.profile.role, res.profile.first_name);
  });

  const onRegister = registerForm.handleSubmit(async (vals) => {
    setFormError(null);
    // Role is never user-selectable: registrations always create CUSTOMER accounts.
    const res = await register({
      email: vals.email,
      password: vals.password,
      first_name: vals.first_name,
      last_name: vals.last_name,
      phone: vals.phone,
      address: vals.address,
    });
    if (res.error) return setFormError(res.error);
    if (res.profile) afterAuth(res.profile.role, res.profile.first_name);
  });

  /* ---- already signed in ---- */
  if (profile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="card p-8 text-center shadow-[8px_8px_0_rgba(28,43,33,0.9)]">
          <span className={`mx-auto w-16 h-16 rounded-[6px] flex items-center justify-center text-bone text-2xl font-black font-display ${isAdmin ? "bg-clay" : "bg-spruce"}`}>
            {profile.first_name[0]}
            {profile.last_name[0]}
          </span>
          <h1 className="mt-4 font-display text-3xl font-black tracking-tight">
            Already at the counter, {profile.first_name}.
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Signed in as <span className="font-bold text-ink">{profile.email}</span>{" "}
            <span className={`pill ml-1 ${isAdmin ? "bg-clay text-bone" : "bg-spruce text-bone"}`}>
              {profile.role.toLowerCase()}
            </span>
          </p>
          <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
            {isAdmin ? (
              <Link to="/admin" className="btn btn-spruce btn-hard">
                <IconShield size={16} /> Back office
              </Link>
            ) : (
              <Link to="/orders" className="btn btn-spruce btn-hard">
                <IconReceipt size={16} /> Your orders
              </Link>
            )}
            <Link to="/" className="btn btn-outline">Browse the shelf</Link>
            <button
              type="button"
              className="btn btn-outline text-clay border-clay/60 hover:bg-clay hover:text-bone hover:border-clay"
              onClick={async () => {
                await signOut();
                push("Signed out. The till is closed.", "info");
              }}
            >
              <IconOut size={16} /> Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputCls = (bad?: boolean) => `input ${bad ? "input-error" : ""}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="card overflow-hidden shadow-[10px_10px_0_rgba(28,43,33,0.9)] grid lg:grid-cols-[1fr_1.15fr]">
        {/* left poster panel */}
        <div className="bg-pine text-bone p-8 sm:p-10 flex flex-col relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.07] pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-45deg, var(--color-bone) 0 1.5px, transparent 1.5px 14px)",
            }}
            aria-hidden="true"
          />
          <div className="relative">
            <Logo size={40} />
            <p className="mt-6 text-[11px] font-black uppercase tracking-[0.24em] text-brass">Members' entrance</p>
            <h1 className="mt-3 font-display font-black text-4xl sm:text-[2.9rem] leading-[1.0] tracking-tight">
              Step up to
              <br />
              the <em className="italic font-light text-brass">counter.</em>
            </h1>
            <p className="mt-4 text-sm text-bone/65 leading-relaxed max-w-xs">
              Sign in to check out your basket, track the truck, or cancel a pending
              order. New here? The register takes two minutes.
            </p>
            {!isSupabaseConfigured && (
              <DemoLedger
                onFill={(email, password) => {
                  setTab("signin");
                  setPrefill({ email, password });
                  setFormError(null);
                }}
              />
            )}
          </div>
        </div>

        {/* right form panel */}
        <div className="p-8 sm:p-10">
          <div className="flex border-b-[1.5px] border-ink/15" role="tablist">
            {(
              [
                { key: "signin", label: "Sign in" },
                { key: "register", label: "New customer" },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                type="button"
                onClick={() => {
                  setTab(t.key);
                  setFormError(null);
                }}
                className={`relative pb-3 pr-5 text-sm font-bold tracking-wide transition-colors cursor-pointer ${
                  tab === t.key ? "text-ink" : "text-ink-soft/60 hover:text-ink"
                }`}
              >
                {t.label}
                <span
                  className={`absolute left-0 -bottom-[1.5px] h-[3px] bg-brass transition-all duration-300 ${
                    tab === t.key ? "w-full" : "w-0"
                  }`}
                />
              </button>
            ))}
            <span className="ml-auto self-end pb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft/50">
              Customers only
            </span>
          </div>

          {formError && (
            <div className="mt-5 flex items-start gap-2.5 p-3.5 rounded-[4px] bg-clay/10 border-[1.5px] border-clay/45 text-clay text-sm font-semibold animate-rise">
              <IconAlert size={17} className="mt-0.5 shrink-0" />
              {formError}
            </div>
          )}

          {tab === "signin" ? (
            <form onSubmit={onSignIn} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="label" htmlFor="si-email">Email</label>
                <input id="si-email" type="email" autoComplete="email" className={inputCls(!!signInForm.formState.errors.email)} placeholder="you@somewhere.com" {...signInForm.register("email")} />
                {signInForm.formState.errors.email && (
                  <p className={fieldErr}>{signInForm.formState.errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="si-password">Password</label>
                <input id="si-password" type="password" autoComplete="current-password" className={inputCls(!!signInForm.formState.errors.password)} placeholder="••••••••" {...signInForm.register("password")} />
                {signInForm.formState.errors.password && (
                  <p className={fieldErr}>{signInForm.formState.errors.password.message}</p>
                )}
              </div>
              <button type="submit" className="btn btn-spruce btn-hard w-full mt-2" disabled={signInForm.formState.isSubmitting}>
                {signInForm.formState.isSubmitting ? <Spinner /> : <IconArrow size={16} />}
                {signInForm.formState.isSubmitting ? "Checking the ledger…" : "Sign in"}
              </button>
              <p className="text-[12.5px] text-ink-soft text-center pt-1">
                Admins sign in here too — the back office opens automatically.
              </p>
            </form>
          ) : (
            <form onSubmit={onRegister} className="mt-6 space-y-4" noValidate>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="rg-first">First name</label>
                  <input id="rg-first" className={inputCls(!!registerForm.formState.errors.first_name)} placeholder="June" {...registerForm.register("first_name")} />
                  {registerForm.formState.errors.first_name && (
                    <p className={fieldErr}>{registerForm.formState.errors.first_name.message}</p>
                  )}
                </div>
                <div>
                  <label className="label" htmlFor="rg-last">Last name</label>
                  <input id="rg-last" className={inputCls(!!registerForm.formState.errors.last_name)} placeholder="Hartwell" {...registerForm.register("last_name")} />
                  {registerForm.formState.errors.last_name && (
                    <p className={fieldErr}>{registerForm.formState.errors.last_name.message}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="rg-email">Email</label>
                <input id="rg-email" type="email" autoComplete="email" className={inputCls(!!registerForm.formState.errors.email)} placeholder="you@somewhere.com" {...registerForm.register("email")} />
                {registerForm.formState.errors.email && (
                  <p className={fieldErr}>{registerForm.formState.errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="rg-phone">Phone</label>
                <input id="rg-phone" type="tel" className={inputCls(!!registerForm.formState.errors.phone)} placeholder="+1 (503) 555-0100" {...registerForm.register("phone")} />
                {registerForm.formState.errors.phone && (
                  <p className={fieldErr}>{registerForm.formState.errors.phone.message}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="rg-address">Delivery address</label>
                <input id="rg-address" className={inputCls(!!registerForm.formState.errors.address)} placeholder="418 Larch Row, Astoria, OR 97103" {...registerForm.register("address")} />
                {registerForm.formState.errors.address && (
                  <p className={fieldErr}>{registerForm.formState.errors.address.message}</p>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="rg-password">Password</label>
                  <input id="rg-password" type="password" autoComplete="new-password" className={inputCls(!!registerForm.formState.errors.password)} placeholder="Min. 6 characters" {...registerForm.register("password")} />
                  {registerForm.formState.errors.password && (
                    <p className={fieldErr}>{registerForm.formState.errors.password.message}</p>
                  )}
                </div>
                <div>
                  <label className="label" htmlFor="rg-confirm">Confirm password</label>
                  <input id="rg-confirm" type="password" autoComplete="new-password" className={inputCls(!!registerForm.formState.errors.confirm)} placeholder="Once more" {...registerForm.register("confirm")} />
                  {registerForm.formState.errors.confirm && (
                    <p className={fieldErr}>{registerForm.formState.errors.confirm.message}</p>
                  )}
                </div>
              </div>
              <button type="submit" className="btn btn-spruce btn-hard w-full mt-2" disabled={registerForm.formState.isSubmitting}>
                {registerForm.formState.isSubmitting ? <Spinner /> : <IconUser size={16} />}
                {registerForm.formState.isSubmitting ? "Opening your tab…" : "Create customer account"}
              </button>
              <p className="text-[12.5px] text-ink-soft text-center pt-1">
                New accounts are always <span className="font-bold">customer</span> accounts — the admin role is assigned by the shopkeeper only.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
