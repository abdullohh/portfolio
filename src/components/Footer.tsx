"use client";
import { ArrowUp } from "lucide-react";
import { dict, tr, type Locale } from "@/lib/i18n";
import { profile } from "@/content/profile";
import { Clock } from "./Clock";
import { scrollToTarget } from "./Chrome";

export function Footer({ lang }: { lang: Locale }) {
  const t = dict[lang];
  const surname = tr(profile.name, lang).split(" ")[0];
  return (
    <footer className="overflow-hidden bg-ink text-paper">
      <div className="shell grid-12 mono gap-y-3 border-t border-paper/20 pt-6">
        <span className="col-span-12 md:col-span-3">© {new Date().getFullYear()} {tr(profile.name, lang)}</span>
        <span className="col-span-12 md:col-span-4">{t.footer}</span>
        <Clock className="col-span-6 opacity-60 md:col-span-3" />
        <button type="button" onClick={() => scrollToTarget(0)} className="col-span-6 flex items-center justify-end gap-2 hover:text-signal md:col-span-2">
          {t.top} <ArrowUp size={14} strokeWidth={1.5} aria-hidden />
        </button>
      </div>
      {/* the surname set as large as the sheet allows, with a little air under it */}
      <p aria-hidden className="display shell mt-10 select-none whitespace-nowrap pb-4 leading-[0.9] text-paper/95"
        style={{ fontSize: `calc((100vw - 2 * var(--margin)) / ${((surname.length + 1) * 0.64).toFixed(2)})` }}>
        {surname}<span className="text-signal">.</span>
      </p>
    </footer>
  );
}
