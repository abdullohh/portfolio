"use client";
import { useNow } from "@/lib/use-client";
import { motion } from "motion/react";
import { dict, tr, type Locale } from "@/lib/i18n";
import { tracks, type Clip } from "@/content/profile";
import { SectionHead } from "./Reveal";

const FROM = Date.UTC(2020, 0, 1);
const TO = Date.UTC(2029, 0, 1);
const years = Array.from({ length: 9 }, (_, i) => 2020 + i);
const pct = (ms: number) => ((Math.min(Math.max(ms, FROM), TO) - FROM) / (TO - FROM)) * 100;
const d = (iso: string) => Date.parse(iso);
const fmt = (iso: string | null, now: string) => (iso ? iso.slice(0, 7).split("-").reverse().join(".") : now);
const when = (c: Clip, now: string) => c.period ?? `${fmt(c.start, now)} – ${fmt(c.end, now)}`;

/**
 * Experience as an editing timeline: a ruler of years, one track per place,
 * one clip per period there (a job or a study programme) and a REC playhead at today. Under it, the same data as plain type.
 * `builtAt` keeps server and first client render identical; the playhead moves to the real date after mount.
 */
export function Experience({ lang, builtAt }: { lang: Locale; builtAt: number }) {
  const t = dict[lang];
  const now = useNow(builtAt);
  const entries = tracks.flatMap((tr_) => tr_.clips.map((c) => ({ ...c, place: tr_.place, kind: tr_.kind }))).sort((a, b) => d(b.start) - d(a.start));

  return (
    <section id="experience" className="shell">
      <SectionHead index="05" title={t.sections.experience} note={t.experienceNote} />
      <h2 className="display mt-10 text-[clamp(3.25rem,11vw,12rem)] md:mt-16">{t.experienceTitle}</h2>

      <div className="mt-12 overflow-x-auto pb-4 md:mt-20" data-lenis-prevent-wheel>
        {/* phones: the whole span fits the screen, names and dates sit above their bars */}
        <div className="relative md:min-w-[760px]">
          {/* ruler */}
          <div className="grid-12 mono text-stone">
            <span className="col-span-3 max-md:hidden" />
            <div className="relative col-span-12 h-6 border-b border-ink md:col-span-9">
              {years.map((y) => (
                <span key={y} className="absolute bottom-0 h-3 border-l border-ink pl-1.5 leading-none" style={{ left: `${pct(Date.UTC(y, 0, 1))}%` }}>
                  <span className="relative -top-3">{y}</span>
                </span>
              ))}
            </div>
          </div>
          {/* tracks */}
          {tracks.map((track, ti) => (
            <div key={ti} className="grid-12 items-center border-b border-line">
              <span className="mono relative z-10 col-span-12 justify-self-start bg-paper pr-2 pt-3 md:col-span-3 md:justify-self-stretch md:bg-transparent md:py-5 md:pr-4">
                <span className="text-signal">{track.kind === "study" ? "A" : "V"}{ti + 1}</span> {tr(track.place, lang)}
                <span className="block text-stone md:hidden">{track.clips.map((c) => `${t.trackKinds[track.kind]} · ${when(c, t.now)}`).join(", ")}</span>
              </span>
              <div className="relative col-span-12 h-10 md:col-span-9 md:h-16">
                {track.clips.map((c, ci) => {
                  const left = pct(d(c.start));
                  const width = pct(c.end ? d(c.end) : now) - left;
                  return (
                    <motion.div key={ci}
                      className={`absolute top-2 bottom-2 flex flex-col justify-center overflow-hidden border px-2 ${track.kind === "study" ? "border-dashed border-ink bg-[repeating-linear-gradient(135deg,transparent_0_6px,rgb(14_14_13/0.06)_6px_7px)]" : "border-ink bg-ink text-paper"}`}
                      style={{ left: `${left}%`, width: `calc(${width}% - 2px)`, transformOrigin: "left" }}
                      initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }}
                      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.15 * (ti + ci) }}
                      title={`${t.trackKinds[track.kind]}: ${tr(c.title ?? track.place, lang)} · ${when(c, t.now)}`}>
                      <span className="truncate text-sm leading-tight max-md:hidden [font-variation-settings:'wght'_560]">{tr(c.title ?? track.place, lang)}</span>
                      <span className="mono truncate text-[0.625rem] opacity-60 max-md:hidden">{t.trackKinds[track.kind]} · {when(c, t.now)}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
          {/* playhead */}
          <div className="grid-12 pointer-events-none absolute inset-0">
            <span className="col-span-3 max-md:hidden" />
            <div className="relative col-span-12 md:col-span-9">
              <div className="absolute -top-1 bottom-0 w-px bg-signal" style={{ left: `${pct(now)}%` }}>
                <span className="mono absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-signal px-1.5 text-ink">{t.now}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ol className="mt-16 border-t border-ink md:mt-24">
        {entries.map((e, i) => (
          <li key={i} className="grid-12 items-baseline gap-y-1 border-b border-line py-5">
            <span className="mono col-span-12 tabular-nums text-stone md:col-span-3">{when(e, t.now)}</span>
            {/* work: the workplace leads; study: the programme leads, with the school under it */}
            <span className="col-span-12 text-[clamp(1.25rem,2vw,1.75rem)] leading-tight tracking-[-0.02em] [font-variation-settings:'wght'_560] md:col-span-5">{tr(e.title ?? e.place, lang)}</span>
            <span className="col-span-12 md:col-span-4">
              <span className="mono block text-signal">{t.trackKinds[e.kind]}</span>
              {e.title && <span className="block">{tr(e.place, lang)}</span>}
              {e.text && <span className="block text-stone">{tr(e.text, lang)}</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
