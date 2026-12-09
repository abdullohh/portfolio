"use client";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { dict, tr, type Locale } from "@/lib/i18n";
import { projects, type Kind, type Project } from "@/content/projects";
import { Cover } from "./Cover";
import { sizes } from "@/content/media-sizes";
import { SectionHead } from "./Reveal";

const ease = [0.16, 1, 0.3, 1] as const;

const href = (lang: Locale, p: Project) => `/${lang}/works/${p.slug}/`;

function Index({ lang }: { lang: Locale }) {
  const t = dict[lang];
  const [kind, setKind] = useState<Kind | "all">("all");
  const [hovered, setHovered] = useState<Project | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 28 });
  const sy = useSpring(y, { stiffness: 220, damping: 28 });
  // lean the preview a few degrees in the direction the pointer moves
  const tilt = useSpring(useTransform(useVelocity(x), [-2500, 0, 2500], [-7, 0, 7]), { stiffness: 160, damping: 20 });
  // scrolling moves the rows away from a still pointer: close the preview
  useEffect(() => {
    const close = () => setHovered(null);
    addEventListener("scroll", close, { passive: true });
    return () => removeEventListener("scroll", close);
  }, []);
  // touch screens have no hover: holding a row shows its picture until the finger lifts or scrolls
  const [held, setHeld] = useState<Project | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wasHeld = useRef(false);
  const press = (p: Project, e: React.PointerEvent) => {
    wasHeld.current = false;
    if (e.pointerType === "mouse") return;
    timer.current = setTimeout(() => { wasHeld.current = true; setHeld(p); }, 250);
  };
  const release = () => { clearTimeout(timer.current); setHeld(null); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const [hw, hh] = held?.cover ? (sizes[held.cover] ?? [16, 10]) : [16, 10];
  // keep the last hovered work while the frame closes, so it does not go blank mid-animation
  const [shown, setShown] = useState<Project | null>(null);
  if (hovered && hovered !== shown) setShown(hovered);
  const [cw, ch] = shown?.cover ? (sizes[shown.cover] ?? [16, 10]) : [16, 10];
  // the preview takes the cover's own ratio, so nothing is cropped (very tall ones are capped)
  const ratio = Math.min(ch / cw, 1.3);
  // no room above the pointer: hang the preview below it
  const [below, setBelow] = useState(false);
  const box = { w: `${ratio > 1 ? 17 : 24}vw`, h: `${(ratio > 1 ? 17 : 24) * ratio}vw` };
  const kinds: (Kind | "all")[] = ["all", "video", "web", "ui", "graphic"];
  const list = kind === "all" ? projects : projects.filter((p) => p.kind === kind);
  // index numbers run 01, 02… within the index itself
  const num = (p: Project) => String(projects.indexOf(p) + 1).padStart(2, "0");

  return (
    <div className="mt-10 md:mt-16" onPointerMove={(e) => {
      const half = innerWidth * 0.12;
      x.set(Math.min(Math.max(e.clientX, half), innerWidth - half));
      y.set(e.clientY);
      setBelow(e.clientY < innerWidth * 0.24 * ratio + 100);
    }}>
      <div className="grid-12 items-end gap-y-6">
        <h3 className="display col-span-12 text-[clamp(2.25rem,5vw,4.5rem)] md:col-span-5">{t.indexTitle}</h3>
        <div role="group" aria-label={t.indexTitle} className="col-span-12 flex flex-wrap gap-2 md:col-span-7 md:justify-end">
          {kinds.map((k) => {
            const n = k === "all" ? projects.length : projects.filter((p) => p.kind === k).length;
            if (!n) return null;
            return (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}
                className={`mono rounded-full border px-3 py-1.5 transition-colors ${kind === k ? "border-signal bg-signal text-ink" : "border-paper/30 hover:border-paper"}`}>
                {k === "all" ? t.all : t.kinds[k]} <sup className="ml-0.5">{n}</sup>
              </button>
            );
          })}
        </div>
      </div>

      <ul className="mt-8 border-t border-paper/25" onPointerLeave={() => setHovered(null)}>
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((p) => (
            <motion.li key={p.slug} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
              className="border-b border-paper/25">
              <Link href={href(lang, p)} onPointerEnter={() => setHovered(p)} onFocus={() => setHovered(null)}
                onPointerDown={(e) => press(p, e)} onPointerUp={release} onPointerCancel={release} onPointerLeave={release}
                onContextMenu={(e) => { if (matchMedia("(hover: none)").matches) e.preventDefault(); }}
                onClick={(e) => { if (wasHeld.current) { e.preventDefault(); wasHeld.current = false; } }}
                draggable={false}
                className="group grid-12 [-webkit-touch-callout:none] [@media(hover:none)]:select-none items-baseline py-4 no-underline md:py-5">
                <span className="mono col-span-2 text-ash transition-colors group-hover:text-signal md:col-span-1">{num(p)}</span>
                <span className="col-span-10 text-[clamp(1.25rem,2.4vw,2.25rem)] leading-tight tracking-[-0.03em] transition-[translate,font-variation-settings] duration-500 ease-out-expo [font-variation-settings:'wght'_480] group-hover:translate-x-3 group-hover:[font-variation-settings:'wght'_720] md:col-span-6">
                  {tr(p.title, lang)}
                </span>
                <span className="mono col-span-5 col-start-3 text-ash md:col-span-3 md:col-start-auto">{t.kinds[p.kind]}</span>
                <span className="mono col-span-3 text-ash md:col-span-1">{p.year}</span>
                <ArrowUpRight aria-hidden size={20} strokeWidth={1.25} className="col-span-2 justify-self-end transition-transform duration-500 ease-out-expo group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-signal md:col-span-1" />
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {held && createPortal(
        <motion.div aria-hidden className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center bg-ink/70"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          <motion.div className="relative overflow-hidden bg-[#1b1b19] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]"
            style={{ aspectRatio: `${hw} / ${hh}`, width: `min(88vw, ${((70 * hw) / hh).toFixed(1)}svh)` }}
            initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ duration: 0.45, ease }}>
            <Cover p={held} lang={lang} sizes="88vw" className="object-top" />
          </motion.div>
        </motion.div>,
        document.body,
      )}

      {/* floating preview that trails the pointer (desktop only): sized to the work's own ratio,
          images cross-fade between rows and the frame leans with the pointer's speed */}
      <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-40 hidden [@media(hover:hover)]:block"
        style={{ x: sx, y: sy, rotate: tilt, translateX: "-50%", translateY: below ? "28px" : "calc(-100% - 28px)" }}>
        <motion.div className="relative overflow-hidden bg-[#1b1b19] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]"
          initial={false}
          animate={hovered ? { width: box.w, height: box.h, clipPath: "inset(0% 0% 0% 0%)" } : { width: box.w, height: box.h, clipPath: "inset(50% 50% 50% 50%)" }}
          transition={{ duration: 0.6, ease }}>
          <AnimatePresence initial={false}>
            {shown && (
              <motion.div key={shown.slug} className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }}
                transition={{ duration: 0.7, ease }}>
                <Cover p={shown} lang={lang} sizes="26vw" className="object-top" />
              </motion.div>
            )}
          </AnimatePresence>
          {shown && (
            <span className="mono absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/80 to-transparent px-2 pb-1.5 pt-6 text-paper">
              <span className="text-signal">{num(shown)}</span><span>{t.kinds[shown.kind]} · {shown.year}</span>
            </span>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

export function Works({ lang }: { lang: Locale }) {
  const t = dict[lang];
  const ref = useRef<HTMLElement>(null);
  // section transition: the dark sheet opens from an inset frame to full bleed as it scrolls in
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const inset = useTransform(scrollYProgress, [0, 1], [6, 0]);
  // once open the clip is removed, otherwise it would also cut the floating preview at the section edge
  const clipPath = useTransform(inset, (v) => (v > 0 ? `inset(0 ${v}% 0 ${v}%)` : "none"));

  return (
    <motion.section ref={ref} id="works" style={{ clipPath }} className="mt-28 bg-ink pb-28 pt-6 text-paper md:mt-40 md:pb-40">
      <div className="shell">
        <SectionHead index="03" title={t.sections.works} note={t.worksNote} tone="paper" />
        <Index lang={lang} />
      </div>
    </motion.section>
  );
}
