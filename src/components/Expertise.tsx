"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { dict, tr, type Locale } from "@/lib/i18n";
import { profile, tools, type Discipline } from "@/content/profile";
import { SectionHead } from "./Reveal";

/**
 * Skills as a type specimen instead of bars: every tool is a word on one wall.
 * Words rest thin and grey; pointing at a discipline (or a tool) makes its tools bold and dark.
 *
 * No flicker: every word keeps the width of its boldest state (an invisible copy reserves it),
 * so thinning never re-wraps the lines, and hover is ignored while the page is scrolling,
 * when words slide under a still pointer.
 */
export function Expertise({ lang }: { lang: Locale }) {
  const t = dict[lang];
  // a mouse previews on hover; a tap or click picks a discipline and keeps it while scrolling
  const [hovered, setHovered] = useState<Discipline | null>(null);
  const [picked, setPicked] = useState<Discipline | null>(null);
  const active = hovered ?? picked;
  const groups = Object.entries(t.disciplines) as [Discipline, string[]][];
  const scrolledAt = useRef(0);
  useEffect(() => {
    const onScroll = (e: Event) => { scrolledAt.current = e.timeStamp; setHovered(null); };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  const hover = (key: Discipline, e: React.PointerEvent) => { if (e.pointerType === "mouse" && e.timeStamp - scrolledAt.current > 250) setHovered(key); };
  const leave = () => setHovered(null);

  return (
    <section id="expertise" className="shell pt-28 md:pt-40">
      <SectionHead index="04" title={t.sections.expertise} note={t.expertiseNote} />
      <div className="grid-12 mt-10 gap-y-10 md:mt-16">
        <ul className="col-span-12 md:sticky md:top-24 md:col-span-3 md:self-start" onPointerLeave={leave}>
          {groups.map(([key, [name]], i) => (
            <li key={key} className="border-b border-line first:border-t">
              <button type="button" aria-pressed={picked === key}
                onPointerEnter={(e) => hover(key, e)} onPointerMove={(e) => hover(key, e)}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setHovered(key); }} onBlur={leave}
                onClick={() => { setPicked(picked === key ? null : key); setHovered(null); }}
                className="flex w-full items-baseline gap-3 py-3 text-left">
                <span className={`mono transition-colors ${active === key ? "text-signal" : "text-stone"}`}>0{i + 1}</span>
                <span className={`transition-[font-variation-settings] duration-300 ${active === key ? "[font-variation-settings:'wght'_640]" : ""}`}>{name}</span>
              </button>
            </li>
          ))}
        </ul>

        <h3 className="sr-only">{t.expertiseTitle}</h3>
        <ul onPointerLeave={leave} className="col-span-12 flex flex-wrap items-baseline gap-x-[0.35em] gap-y-1 text-[clamp(2.4rem,6.4vw,6.75rem)] leading-[0.95] tracking-[-0.05em] md:col-span-9">
          {tools.map((tool, i) => {
            // at rest every word is thin and grey; only the hovered discipline turns bold and dark
            const dim = tool.group !== active;
            return (
              <Fragment key={tool.name}>
              {/* each direction starts on its own line, so its tools stay together */}
              {i > 0 && tools[i - 1].group !== tool.group && <li aria-hidden className="h-4 basis-full md:h-6" />}
              <li onPointerEnter={(e) => hover(tool.group, e)} onPointerMove={(e) => hover(tool.group, e)}
                className={`transition-colors duration-500 ease-out-expo ${dim ? "text-ink/15" : ""}`}>
                <span className="inline-grid">
                  <span aria-hidden className="invisible col-start-1 row-start-1 [font-variation-settings:'wght'_640]">{tool.name}</span>
                  <span className={`col-start-1 row-start-1 transition-[font-variation-settings] duration-500 ease-out-expo ${dim ? "[font-variation-settings:'wght'_200]" : "[font-variation-settings:'wght'_640]"}`}>{tool.name}</span>
                </span>
                <sup className={`mono ml-1 align-super text-[0.65rem] tracking-normal ${active === tool.group ? "text-signal" : "text-stone"}`}>
                  {String(i + 1).padStart(2, "0")}
                </sup>
                {i < tools.length - 1 && <span aria-hidden className="text-signal [font-variation-settings:'wght'_200]">/</span>}
              </li>
              </Fragment>
            );
          })}
        </ul>
      </div>

      <div className="grid-12 mt-20 items-baseline gap-y-3 border-t border-ink pt-4">
        <h3 className="mono col-span-12 text-stone md:col-span-3">{t.languagesTitle}</h3>
        {profile.languages.map((l, i) => (
          <p key={i} className="col-span-12 text-[clamp(1.5rem,2.6vw,2.5rem)] tracking-[-0.03em] [font-variation-settings:'wght'_480] md:col-span-3">
            {tr(l, lang)}
          </p>
        ))}
      </div>
    </section>
  );
}
