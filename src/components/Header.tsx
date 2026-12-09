"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { dict, locales, type Locale } from "@/lib/i18n";
import { profile } from "@/content/profile";
import { Clock } from "./Clock";
import { setScrollLocked } from "./Chrome";

export const sectionIds = ["about", "works", "expertise", "experience", "contact"] as const;

export function LangSwitch({ lang, className = "" }: { lang: Locale; className?: string }) {
  const path = usePathname();
  return (
    <ul className={`flex gap-1 ${className}`}>
      {locales.map((l) => (
        <li key={l}>
          <Link
            href={path.replace(/^\/(uz|ru|en)/, `/${l}`)}
            hrefLang={l}
            aria-current={l === lang ? "true" : undefined}
            className={`mono block px-1.5 py-1 no-underline ${l === lang ? "bg-paper text-ink" : "opacity-60 hover:opacity-100"}`}
          >
            {l}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Header({ lang }: { lang: Locale }) {
  const t = dict[lang];
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const path = usePathname();

  // the bar takes its colours from the full-width surface scrolling under it
  const [bg, setBg] = useState("rgb(236, 235, 230)");
  useEffect(() => {
    const check = () => {
      let el = document.elementsFromPoint(innerWidth / 2, 28).find((e) => e.closest("main, footer")) ?? null;
      // small blocks (cards, clips, pills) do not count, only section-wide backgrounds
      while (el && (el.clientWidth < innerWidth * 0.85 || getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)")) el = el.parentElement;
      setBg(getComputedStyle(el ?? document.documentElement).backgroundColor);
    };
    check();
    const settled = setTimeout(check, 900); // after the page transition
    addEventListener("scroll", check, { passive: true });
    addEventListener("resize", check);
    return () => { clearTimeout(settled); removeEventListener("scroll", check); removeEventListener("resize", check); };
  }, [path]);
  const [r = 255, g = 255, b = 255] = bg.match(/\d+/g)?.map(Number) ?? [];
  const dark = 0.299 * r + 0.587 * g + 0.114 * b < 100; // orange counts as light: ink reads better on it

  // close the menu when the route changes (e.g. switching language inside it)
  const [prevPath, setPrevPath] = useState(path);
  if (path !== prevPath) { setPrevPath(path); setOpen(false); }
  useEffect(() => {
    setScrollLocked(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* frosted strip tinted like the surface below, so content scrolling under the bar stays apart from it */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-14 border-b border-stone/15 backdrop-blur-md transition-colors duration-300"
        style={{ backgroundColor: `color-mix(in srgb, ${bg} 70%, transparent)` }} />
      <header className={`shell fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${dark ? "text-paper" : "text-ink"}`}>
        <div className="grid-12 items-center py-4">
          <Link href={`/${lang}/`} className="col-span-3 no-underline" aria-label={dict[lang].top}>
            <span className="mono">Q—A</span>
            <span className="mono ml-3 hidden opacity-60 lg:inline">©2026</span>
          </Link>
          <p className="mono col-span-6 whitespace-nowrap text-center sm:col-span-4 md:text-left">
            {t.city} <Clock className="ml-2 opacity-60" />
          </p>
          <div className="col-span-3 flex items-center justify-end gap-6 sm:col-span-5">
            <LangSwitch lang={lang} className={`hidden sm:flex ${dark ? "" : "[&_a[aria-current]]:!bg-ink [&_a[aria-current]]:!text-paper"}`} />
            <button ref={button} type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="menu" className="mono group flex items-center gap-2">
              <span className="flex flex-col gap-[3px]" aria-hidden>
                <span className="h-px w-5 bg-current transition-transform duration-300 group-hover:translate-x-1" />
                <span className="h-px w-5 bg-current" />
              </span>
              {t.menu}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            role="dialog"
            aria-modal="true"
            aria-label={t.nav}
            className="shell fixed inset-0 z-[70] flex flex-col bg-ink pb-6 text-paper"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent
          >
            <div className="grid-12 items-center py-4">
              <span className="mono col-span-6">{t.nav}</span>
              <div className="col-span-6 flex justify-end gap-6">
                <LangSwitch lang={lang} />
                <button type="button" autoFocus onClick={() => { setOpen(false); button.current?.focus(); }} className="mono whitespace-nowrap">
                  {t.close} ✕
                </button>
              </div>
            </div>
            <nav className="my-auto">
              <ol className="border-t border-paper/20">
                {sectionIds.map((id, i) => (
                  <motion.li
                    key={id}
                    className="border-b border-paper/20"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      href={`/${lang}/#${id}`}
                      onClick={() => setOpen(false)}
                      className="group grid-12 items-baseline py-2 no-underline"
                    >
                      <span className="mono col-span-2 text-signal">({String(i + 2).padStart(2, "0")})</span>
                      <span className="display col-span-10 text-[clamp(2.75rem,8vw,7.5rem)] transition-[font-variation-settings,translate] duration-500 ease-out-expo [font-variation-settings:'wght'_760] group-hover:translate-x-4 group-hover:[font-variation-settings:'wght'_220] group-focus-visible:[font-variation-settings:'wght'_220]">
                        {t.sections[id]}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ol>
            </nav>
            <div className="grid-12 mono gap-y-2">
              <a href={`mailto:${profile.email}`} className="col-span-12 md:col-span-4">{profile.email}</a>
              {profile.contacts.slice(0, 2).map((c) => (
                <a key={c.url} href={c.url} className="col-span-12 md:col-span-3">{c.value}</a>
              ))}
              <span className="col-span-12 opacity-60 md:col-span-2 md:text-right">{t.city}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
