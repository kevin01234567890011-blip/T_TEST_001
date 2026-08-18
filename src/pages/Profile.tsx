import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import * as api from "../lib/api";
import { isOk } from "../lib/types";
import { Spinner } from "../components/ui";
import { IconAlert, IconCheck, IconPin, IconPhone, IconShield, Logo } from "../components/icons";

const profileSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required"),
  last_name: z.string().trim().min(1, "Last name is required"),
  phone: z.string().trim().min(7, "Enter a reachable phone number"),
  address: z.string().trim().min(8, "Enter a full delivery address"),
});
type ProfileVals = z.infer<typeof profileSchema>;

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

export default function ProfilePage() {
  const { id } = useParams();
  const { profile, isAdmin, refreshProfile } = useAuth();
  const { push } = useToast();

  const form = useForm<ProfileVals>({
    resolver: zodResolver(profileSchema),
    values: profile
      ? {
          first_name: profile.first_name,
          last_name: profile.last_name,
          phone: profile.phone,
          address: profile.address,
        }
      : undefined,
  });

  if (!profile) return null;

  const isOwner = profile.id === id;
  const canEdit = isOwner;

  /* Access control: users can only open their own profile card (admins may look anyone up). */
  if (!isOwner && !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <span className="mx-auto w-14 h-14 rounded-[6px] bg-clay/12 border-[1.5px] border-clay/45 text-clay flex items-center justify-center">
          <IconAlert size={24} />
        </span>
        <h1 className="mt-5 font-display text-3xl font-black tracking-tight">That ledger isn't yours.</h1>
        <p className="mt-2 text-sm text-ink-soft leading-relaxed">
          Profiles are private to their owner. You're signed in as{" "}
          <span className="font-bold text-ink">{profile.email}</span>.
        </p>
        <a href={`#/user/${profile.id}`} className="btn btn-spruce btn-hard mt-7 inline-flex">
          Open my profile
        </a>
      </div>
    );
  }

  const onSave = form.handleSubmit(async (vals) => {
    const r = await api.updateProfile(profile.id, vals);
    if (!isOk(r)) return push(r.error, "error");
    await refreshProfile();
    push("Profile updated — the ledger is current.");
  });

  const readOnly = !canEdit;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <p className="text-[11.5px] font-black uppercase tracking-[0.24em] text-clay">Member record</p>
      <h1 className="mt-1 font-display font-black text-4xl sm:text-5xl tracking-tight">
        {isOwner ? "Your profile" : `${profile.first_name}'s profile`}
        <span className="text-brass">.</span>
      </h1>

      <div className="mt-8 grid lg:grid-cols-[0.9fr_1.25fr] gap-8 items-start">
        {/* membership card */}
        <div className="relative">
          <div className="bg-pine text-bone rounded-[8px] p-7 shadow-[10px_10px_0_rgba(28,43,33,0.9)] rotate-[-1.2deg] hover:rotate-0 transition-transform duration-300">
            <div className="flex items-center justify-between">
              <Logo size={34} />
              <span className={`pill ${profile.role === "ADMIN" ? "bg-clay text-bone" : "bg-brass text-ink"}`}>
                <IconShield size={12} /> {profile.role.toLowerCase()}
              </span>
            </div>
            <div className="mt-7 flex items-center gap-4">
              <span className={`w-16 h-16 rounded-[6px] flex items-center justify-center font-display font-black text-2xl ${profile.role === "ADMIN" ? "bg-clay" : "bg-spruce"}`}>
                {profile.first_name[0]}
                {profile.last_name[0]}
              </span>
              <div>
                <p className="font-display text-2xl font-bold leading-tight">
                  {profile.first_name} {profile.last_name}
                </p>
                <p className="text-[13px] text-bone/60 truncate max-w-[220px]">{profile.email}</p>
              </div>
            </div>
            <div className="mt-7 pt-5 border-t border-dashed border-bone/25 grid grid-cols-2 gap-4 text-[13px]">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-brass">Member №</p>
                <p className="mt-1 font-bold tabular-nums uppercase">{profile.id.slice(0, 8)}</p>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-brass">Since</p>
                <p className="mt-1 font-bold">{fmtDate(profile.created_at)}</p>
              </div>
            </div>
          </div>
          {readOnly && (
            <p className="mt-4 text-[12.5px] text-ink-soft flex items-center gap-1.5 justify-center">
              <IconShield size={14} className="text-spruce" /> Admin view — this record is read-only.
            </p>
          )}
        </div>

        {/* edit form */}
        <div className="card p-7 sm:p-8">
          <fieldset disabled={readOnly}>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl font-bold">Personal details</h2>
              {form.formState.isDirty && !readOnly && (
                <span className="pill bg-brass/25 text-[#8a5f07] border border-brass/50">unsaved changes</span>
              )}
            </div>
            <form onSubmit={onSave} className="mt-6 space-y-4" noValidate>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="pf-first">First name</label>
                  <input id="pf-first" className={`input ${form.formState.errors.first_name ? "input-error" : ""} ${readOnly ? "opacity-60" : ""}`} {...form.register("first_name")} />
                  {form.formState.errors.first_name && (
                    <p className="mt-1.5 text-[12.5px] font-semibold text-clay">{form.formState.errors.first_name.message}</p>
                  )}
                </div>
                <div>
                  <label className="label" htmlFor="pf-last">Last name</label>
                  <input id="pf-last" className={`input ${form.formState.errors.last_name ? "input-error" : ""} ${readOnly ? "opacity-60" : ""}`} {...form.register("last_name")} />
                  {form.formState.errors.last_name && (
                    <p className="mt-1.5 text-[12.5px] font-semibold text-clay">{form.formState.errors.last_name.message}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="pf-email">Email <span className="normal-case tracking-normal text-ink-soft/70">(fixed — it's your login)</span></label>
                <input id="pf-email" className="input opacity-60 cursor-not-allowed" value={profile.email} readOnly />
              </div>
              <div>
                <label className="label" htmlFor="pf-phone">
                  <span className="inline-flex items-center gap-1.5"><IconPhone size={12} /> Phone</span>
                </label>
                <input id="pf-phone" type="tel" className={`input ${form.formState.errors.phone ? "input-error" : ""} ${readOnly ? "opacity-60" : ""}`} {...form.register("phone")} />
                {form.formState.errors.phone && (
                  <p className="mt-1.5 text-[12.5px] font-semibold text-clay">{form.formState.errors.phone.message}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="pf-address">
                  <span className="inline-flex items-center gap-1.5"><IconPin size={12} /> Delivery address</span>
                </label>
                <textarea id="pf-address" rows={3} className={`input h-auto py-2.5 resize-none ${form.formState.errors.address ? "input-error" : ""} ${readOnly ? "opacity-60" : ""}`} {...form.register("address")} />
                {form.formState.errors.address && (
                  <p className="mt-1.5 text-[12.5px] font-semibold text-clay">{form.formState.errors.address.message}</p>
                )}
              </div>
              {canEdit && (
                <div className="flex items-center gap-3 pt-2">
                  <button type="submit" className="btn btn-spruce btn-hard" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? <Spinner /> : <IconCheck size={16} />}
                    {form.formState.isSubmitting ? "Writing it down…" : "Save changes"}
                  </button>
                  {form.formState.isDirty && (
                    <button type="button" className="btn btn-outline" onClick={() => form.reset()}>
                      Discard
                    </button>
                  )}
                </div>
              )}
            </form>
          </fieldset>
        </div>
      </div>
    </div>
  );
}
