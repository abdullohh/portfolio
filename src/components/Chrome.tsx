"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { dict, type Locale } from "@/lib/i18n";
import { Header } from "./Header";
import { Cursor } from "./Cursor";
import { Preloader } from "./Preloader";
import { GridGuides } from "./GridGuides";
import { Footer } from "./Footer";

let lenis: Lenis | null = null;
/** Smooth scroll that also works when Lenis is off (reduced motion). */
export const scrollToTarget = (target: string | number) =>
  lenis ? lenis.scrollTo(target) : typeof target === "number" ? window.scrollTo({ top: target }) : document.querySelector(target)?.scrollIntoView();
export const setScrollLocked = (locked: boolean) => (locked ? lenis?.stop() : lenis?.start());

export function Chrome({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
    return () => { lenis?.destroy(); lenis = null; };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="mono fixed left-3 top-3 z-[90] -translate-y-24 bg-signal px-3 py-2 text-ink focus:translate-y-0">
        {dict[lang].skip}
      </a>
      <Preloader lang={lang} />
      <Header lang={lang} />
      <main id="main">{children}</main>
      <Footer lang={lang} />
      <GridGuides />
      <Cursor />
    </MotionConfig>
  );
}
