"use client";
import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { dict, type Locale } from "@/lib/i18n";
import { profile } from "@/content/profile";
import { SectionHead, Words } from "./Reveal";

/** Round button that leans toward the pointer. */
function MagneticButton({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  return (
    <motion.button
      ref={ref}
      type="submit"
      style={{ x, y }}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.3);
        y.set((e.clientY - r.top - r.height / 2) * 0.3);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
      whileTap={{ scale: 0.94 }}
      className="group flex aspect-square w-36 shrink-0 flex-col items-center justify-center gap-1 rounded-full bg-ink text-paper transition-colors hover:bg-paper hover:text-ink md:w-44"
    >
      {children}
    </motion.button>
  );
}

export function Contact({ lang }: { lang: Locale }) {
  const t = dict[lang];
  const [copied, setCopied] = useState(false);
  const field = "peer w-full border-b border-ink bg-transparent pb-2 pt-6 text-lg outline-none placeholder-transparent focus:border-b-2";
  const label = "mono pointer-events-none absolute left-0 top-0 text-ink/70";

  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { location.href = `mailto:${profile.email}`; }
  };
  // No backend on a static site: the form composes an email in the visitor's mail app.
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const subject = `Portfolio: ${f.get("name")}`;
    const body = `${f.get("message")}\n\n— ${f.get("name")}, ${f.get("contact")}`;
    location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="contact" className="mt-28 bg-signal pb-20 pt-6 text-ink md:mt-40 md:pb-28">
      <div className="shell">
        <SectionHead index="06" title={t.sections.contact} />
        <h2 className="mt-12 text-[clamp(3rem,9.6vw,10.5rem)] leading-[0.88] tracking-[-0.055em] md:mt-20">
          <span className="block [font-variation-settings:'wght'_760]"><Words text={t.contactTitle[0]} /></span>
          <span className="serif block pl-[8vw] text-[1.08em] tracking-[-0.03em]"><Words text={t.contactTitle[1]} delay={0.2} /></span>
        </h2>

        <div className="grid-12 mt-16 gap-y-14 md:mt-24">
          <div className="col-span-12 md:col-span-6">
            <p className="max-w-[40ch] text-lg">{t.contactNote}</p>
            <button type="button" onClick={copy}
              className="group mt-8 flex w-full items-center justify-between gap-4 border-y border-ink py-5 text-left">
              <span className="break-all text-[clamp(1.25rem,2.6vw,2.4rem)] leading-none tracking-[-0.03em] [font-variation-settings:'wght'_560]">{profile.email}</span>
              <span className="mono flex shrink-0 items-center gap-2" aria-live="polite">
                {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden className="transition-transform group-hover:-rotate-6" />}
                {copied ? t.copied : t.copy}
              </span>
            </button>
            <ul>
              {profile.contacts.map((c) => (
                <li key={c.url} className="border-b border-ink">
                  <a href={c.url} target={c.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                    className="group flex items-baseline justify-between py-3 no-underline">
                    <span className="mono w-28 shrink-0">{c.label}</span>
                    <span className="flex-1 text-lg transition-transform duration-500 ease-out-expo group-hover:translate-x-2">{c.value}</span>
                    <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={send} className="col-span-12 md:col-span-5 md:col-start-8">
            {([["name", "text", "name"], ["contact", "text", "email"]] as const).map(([name, type, auto]) => (
              <div key={name} className="relative mb-6">
                <input id={`f-${name}`} name={name} type={type} autoComplete={auto} required placeholder=" " className={field} />
                <label htmlFor={`f-${name}`} className={label}>{t.form[name]}</label>
              </div>
            ))}
            <div className="relative mb-8">
              <textarea id="f-message" name="message" rows={4} required placeholder=" " className={`${field} resize-none`} />
              <label htmlFor="f-message" className={label}>{t.form.message}</label>
            </div>
            <div className="flex items-center gap-6">
              <MagneticButton>
                <ArrowUpRight size={22} strokeWidth={1.25} aria-hidden className="transition-transform duration-500 group-hover:rotate-45" />
                <span className="mono">{t.form.send}</span>
              </MagneticButton>
              <p className="text-sm text-ink/70">{t.form.hint}</p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
