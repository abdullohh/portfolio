"use client";
import { useEffect, useState } from "react";
import { dict, tr, type Locale } from "@/lib/i18n";
import { profile } from "@/content/profile";

/**
 * First visit per tab: a frame counter 000 -> 100, then the sheet lifts.
 * Hiding is pure CSS (see .preloader in globals.css), so it never blocks the page
 * even when JavaScript fails; an inline script skips it on repeat visits.
 */
export function Preloader({ lang }: { lang: Locale }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    try { sessionStorage.setItem("qa-seen", "1"); } catch {}
    const start = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min((t - start) / 1300, 1);
      setN(Math.round(100 * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: "try{sessionStorage.getItem('qa-seen')&&document.documentElement.classList.add('seen')}catch(e){}" }} />
      <div aria-hidden className="preloader shell fixed inset-0 z-[80] flex flex-col justify-between bg-ink py-4 text-paper">
        <div className="grid-12 mono">
          <span className="col-span-6"><span className="rec rec-blink mr-2" />REC</span>
          <span className="col-span-6 text-right">{dict[lang].loading}</span>
        </div>
        <div className="grid-12 items-end">
          <p className="display col-span-12 text-[clamp(2.5rem,7vw,6rem)] md:col-span-8">{tr(profile.name, lang)}</p>
          <p className="display col-span-12 text-right text-[clamp(4rem,16vw,15rem)] tabular-nums text-signal md:col-span-4">
            {String(n).padStart(3, "0")}
          </p>
        </div>
      </div>
    </>
  );
}
