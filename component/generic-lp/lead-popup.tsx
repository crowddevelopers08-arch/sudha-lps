"use client";

import { useCallback, useEffect, useState } from "react";
import { Roboto, Sora } from "next/font/google";
import { CONDITION_NAMES } from "@/component/generic-lp/conditions-carousel";

const head = Sora({ subsets: ["latin"], weight: ["600", "700"] });
const body = Roboto({ subsets: ["latin"], weight: ["400", "500", "700"] });

type Values = { name: string; phone: string; city: string; concern: string };
type Errors = Partial<Record<keyof Values, string>>;

const EMPTY: Values = { name: "", phone: "", city: "", concern: "" };

const Icon = {
  user: <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5Z" />,
  phone: (
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z" />
  ),
  pin: <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />,
  concern: <path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5V3Z" />,
};

function Field({
  label,
  icon,
  error,
  prefix,
  ...input
}: {
  label: string;
  icon: React.ReactNode;
  error?: string;
  prefix?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#5b6660]">{label}</span>
      <span
        className={`relative flex h-[52px] items-center rounded-2xl border bg-[#f4f7fb] transition focus-within:bg-white focus-within:ring-2 ${
          error ? "border-[#c86b9b] focus-within:ring-[#c86b9b]/30" : "border-[#3f7455]/20 focus-within:border-[#3f7455] focus-within:ring-[#3f7455]/25"
        }`}
      >
        <svg viewBox="0 0 24 24" className="ml-4 h-[18px] w-[18px] shrink-0 text-[#3f7455]" fill="currentColor" aria-hidden>
          {icon}
        </svg>
        {prefix && <span className="ml-3 border-r border-[#3f7455]/20 pr-3 text-[15px] font-medium text-[#4a5550]">{prefix}</span>}
        <input
          {...input}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] font-medium text-[#1f2a24] outline-none placeholder:font-normal placeholder:text-[#9aa5a0]"
        />
      </span>
      {error && <span className="mt-1.5 block text-[12.5px] font-medium text-[#b72c78]">{error}</span>}
    </label>
  );
}

function SelectField({
  label,
  icon,
  error,
  options,
  ...select
}: {
  label: string;
  icon: React.ReactNode;
  error?: string;
  options: readonly string[];
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#5b6660]">{label}</span>
      <span
        className={`relative flex h-[52px] items-center rounded-2xl border bg-[#f4f7fb] transition focus-within:bg-white focus-within:ring-2 ${
          error ? "border-[#c86b9b] focus-within:ring-[#c86b9b]/30" : "border-[#3f7455]/20 focus-within:border-[#3f7455] focus-within:ring-[#3f7455]/25"
        }`}
      >
        <svg viewBox="0 0 24 24" className="ml-4 h-[18px] w-[18px] shrink-0 text-[#3f7455]" fill="currentColor" aria-hidden>
          {icon}
        </svg>
        <select
          {...select}
          className="h-full min-w-0 flex-1 appearance-none bg-transparent px-3 text-[15px] font-medium text-[#1f2a24] outline-none [&:invalid]:font-normal [&:invalid]:text-[#9aa5a0]"
        >
          <option value="" disabled hidden>Select your concern</option>
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        <svg viewBox="0 0 20 20" className="mr-4 h-4 w-4 shrink-0 text-[#3f7455]" fill="currentColor" aria-hidden>
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
        </svg>
      </span>
      {error && <span className="mt-1.5 block text-[12.5px] font-medium text-[#b72c78]">{error}</span>}
    </label>
  );
}

export default function LeadPopup() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false); // for the enter animation
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const openPopup = useCallback(() => {
    setOpen(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
  }, []);

  const closePopup = useCallback(() => {
    setShown(false);
    window.setTimeout(() => setOpen(false), 220);
  }, []);

  /* any <a href="#contact"> opens the popup; also a custom event */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest('a[href="#contact"]');
      if (!a) return;
      e.preventDefault();
      openPopup();
    };
    const onOpen = () => openPopup();
    document.addEventListener("click", onClick);
    window.addEventListener("open-lead-popup", onOpen);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("open-lead-popup", onOpen);
    };
  }, [openPopup]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closePopup();
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => document.getElementById("lead-name")?.focus(), 250);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, closePopup]);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const v = k === "phone" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value;
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((s) => ({ ...s, [k]: undefined }));
  };

  const submit = async () => {
    if (submitting) return;
    const next: Errors = {};
    if (values.name.trim().length < 2) next.name = "Please enter your name";
    if (!/^[6-9]\d{9}$/.test(values.phone)) next.phone = "Enter a valid 10-digit mobile number";
    if (values.city.trim().length < 2) next.city = "Please enter your city";
    if (!values.concern) next.concern = "Please select your concern";
    setErrors(next);
    setApiError("");
    if (Object.keys(next).length) return;

    setSubmitting(true);
    let redirected = false;
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          phone: values.phone,
          city: values.city.trim(),
          concern: values.concern,
          source: "Website",
          formName: "generic landing page",
          pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
          consent: true,
        }),
      });
      const data = await res.json();
      if (data?.success) {
        // full page load (not a client-side route change) so the thank-you page and its conversion tag load fresh
        redirected = true;
        window.location.assign("/generic/thank-you");
      } else {
        setApiError("Something went wrong. Please try again.");
      }
    } catch {
      setApiError("Network error. Please try again.");
    } finally {
      if (!redirected) setSubmitting(false); // stay disabled while the page reloads
    }
  };

  if (!open) return null;

  return (
    <div
      className={`${body.className} fixed inset-0 z-[100] flex items-center justify-center bg-[#0f2418]/60 p-4 backdrop-blur-sm transition-opacity duration-200 ${
        shown ? "opacity-100" : "opacity-0"
      }`}
      onMouseDown={(e) => e.target === e.currentTarget && closePopup()}
      role="dialog"
      aria-modal="true"
      aria-label="Submit your details"
    >
      <div
        className={`relative max-h-[96vh] w-full max-w-[440px] overflow-y-auto rounded-[28px] bg-white shadow-[0_30px_80px_rgba(0,0,0,0.35)] transition-all duration-300 ${
          shown ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0"
        }`}
      >
        {/* header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#3f7455] via-[#4a8462] to-[#5e9a71] px-6 pb-7 pt-7 text-white sm:px-8">
          <span aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" />
          <span aria-hidden className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#c86b9b]/25" />

          {/* div role=button (not <button>) so the global button:hover rule doesn't repaint it */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Close"
            onClick={closePopup}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && closePopup()}
            className="absolute right-4 top-4 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-white/20 text-white outline-none transition hover:bg-white/35"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </div>

          <div className="relative inline-flex items-center gap-2 rounded-full bg-white/15 py-1 pl-1 pr-3 text-[10.5px] font-bold uppercase tracking-[0.12em]">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[#3f7455]">
              <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="currentColor">
                <path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5V3Z" />
              </svg>
            </span>
            Sudha Skin Hair &amp; Aesthetics
          </div>
          <div className={`${head.className} relative mt-3 text-[26px] font-bold leading-tight tracking-[-0.01em]`}>Submit Your Details</div>
          <div className="relative mt-1.5 text-[14px] text-white/85">Our team will call you back shortly.</div>
        </div>

        {/* form */}
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="space-y-4 px-6 pb-7 pt-6 sm:px-8"
        >
          <Field
            label="Name"
            icon={Icon.user}
            id="lead-name"
            name="name"
            value={values.name}
            onChange={set("name")}
            placeholder="Enter your name"
            autoComplete="name"
            error={errors.name}
          />
          <Field
            label="Phone Number"
            icon={Icon.phone}
            prefix="+91"
            name="phone"
            type="tel"
            inputMode="numeric"
            value={values.phone}
            onChange={set("phone")}
            placeholder="10-digit mobile number"
            autoComplete="tel-national"
            error={errors.phone}
          />
          <Field
            label="City"
            icon={Icon.pin}
            name="city"
            value={values.city}
            onChange={set("city")}
            placeholder="Enter your city"
            autoComplete="address-level2"
            error={errors.city}
          />
          <SelectField
            label="Concern"
            icon={Icon.concern}
            name="concern"
            value={values.concern}
            onChange={set("concern")}
            options={CONDITION_NAMES}
            error={errors.concern}
          />

          {apiError && <div className="rounded-xl bg-[#fbe9f1] px-4 py-2.5 text-[13px] font-medium text-[#b72c78]">{apiError}</div>}

          {/* hidden submit so Enter works; visible control is a div (global button:hover rule) */}
          <input type="submit" className="hidden" />
          <div
            role="button"
            tabIndex={0}
            aria-disabled={submitting}
            onClick={submit}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && submit()}
            className={`${head.className} flex h-[54px] w-full cursor-pointer select-none items-center justify-between rounded-full bg-[#3f7455] pl-7 pr-[7px] text-[15px] font-bold text-white outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[#3f7455]/50 ${
              submitting ? "pointer-events-none opacity-70" : ""
            }`}
          >
            <span>{submitting ? "Submitting..." : "Submit"}</span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#1f3a2b]">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </div>

          <div className="text-center text-[12px] text-[#7a847f]">Your details are safe with us.</div>
        </form>
      </div>
    </div>
  );
}
