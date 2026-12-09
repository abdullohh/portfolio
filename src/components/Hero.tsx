"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { dict, tr, type Locale } from "@/lib/i18n";
import { profile } from "@/content/profile";
import { scrollToTarget } from "./Chrome";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * The name reacts to the pointer: letters near it thin out (variable weight 760 -> 200),
 * like a focus pull. Thinner letters are narrower, so a line can never overflow.
 */
function useWeightField(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = Array.from(root.querySelectorAll<HTMLElement>("[data-l]"));
    let px = -1e4, py = -1e4, raf = 0;
    const paint = () => {
      raf = 0;
      for (const el of letters) {
        const r = el.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        const k = Math.max(0, 1 - d / 420);
        el.style.fontVariationSettings = `"wght" ${Math.round(760 - k * k * 560)}`;
      }
    };
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener("pointermove", move);
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, [ref]);
}

/** Running SMPTE-style timecode over the portrait, 25 fps. */
function Timecode() {
  const [f, setF] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setF((v) => v + 1), 40);
    return () => clearInterval(id);
  }, []);
  const p = (n: number) => String(n).padStart(2, "0");
  return <span className="tabular-nums">{`${p(Math.floor(f / 90000))}:${p(Math.floor(f / 1500) % 60)}:${p(Math.floor(f / 25) % 60)}:${p(f % 25)}`}</span>;
}

function Portrait({ name, className }: { name: string; className: string }) {
  // hover colours it with a mouse; a tap or click keeps it coloured (and the next one turns it back)
  const [color, setColor] = useState(false);
  return (
    <motion.figure
      className={`crop group text-ink ${className}`}
      initial={{ clipPath: "inset(100% 0 0 0)" }}
      animate={{ clipPath: "inset(0% 0 0 0)" }}
      transition={{ duration: 1.2, ease, delay: 0.5 }}
    >
      <button type="button" onClick={() => setColor(!color)} aria-pressed={color} aria-label={name} className="relative block aspect-[4/5] w-full overflow-hidden bg-ash text-left">
        <Image
          src={profile.photo}
          alt={name}
          fill
          priority
          sizes="(min-width: 1024px) 18vw, 50vw"
          className={`object-cover contrast-[1.08] transition-[filter,scale] duration-700 ease-out-expo group-hover:scale-[1.03] group-hover:grayscale-0 ${color ? "" : "grayscale"}`}
        />
        <figcaption className="mono absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/70 to-transparent p-2 pt-8 text-paper">
          <span><span className="rec rec-blink mr-1.5" />REC</span>
          <Timecode />
        </figcaption>
      </button>
    </motion.figure>
  );
}

export function Hero({ lang }: { lang: Locale }) {
  const t = dict[lang];
  const name = tr(profile.name, lang);
  const [first, second] = name.split(" ");
  const nameRef = useRef<HTMLHeadingElement>(null);
  useWeightField(nameRef);

  const line = (word: string, delay: number) =>
    word.split("").map((ch, i) => (
      // the mask is wider and deeper than the letter box (tight tracking and leading let glyphs
      // overhang it); equal negative margins keep the layout where it was
      // «д» and «у» both reach below the line and collide under tight tracking: that pair gets it back
      <span key={i} className={`${ch === "у" && word[i - 1] === "д" ? "-ml-[0.045em]" : "-ml-[0.1em]"} -mr-[0.1em] -mb-[0.14em] inline-block overflow-hidden px-[0.1em] pb-[0.02em] align-bottom`}>
        <motion.span
          data-l
          className="inline-block pb-[0.18em] [font-variation-settings:'wght'_760]"
          initial={{ y: "102%" }}
          animate={{ y: 0 }}
          transition={{ duration: 1.1, ease, delay: delay + i * 0.035 }}
        >
          {ch}
        </motion.span>
      </span>
    ));

  return (
    <section id="top" className="shell relative flex min-h-[100svh] flex-col pb-6 pt-20 md:pt-24">
      <div className="grid-12 mono gap-y-1 text-stone">
        <span className="col-span-6 md:col-span-3">(01) Portfolio</span>
        <span className="col-span-6 text-right md:col-span-4 md:text-left">{tr(profile.role, lang)}</span>
        <span className="col-span-12 mt-3 flex items-center gap-2 text-ink md:col-span-5 md:mt-0 md:justify-end">
          <span className="rec rec-blink" /> {t.available} · 2026
        </span>
      </div>

      <div className="relative mt-auto pt-10">
        <h1 ref={nameRef} aria-label={name} className="display whitespace-nowrap text-[clamp(3.6rem,15.2vw,17rem)] lg:text-[clamp(3.6rem,14.3vw,17rem)] max-lg:text-center">
          <span aria-hidden className="block">{line(first, 0.2)}</span>
          <span aria-hidden className="block lg:pl-[calc((100%-11*var(--gutter))/12*3+3*var(--gutter))]">{line(second ?? "", 0.35)}</span>
        </h1>
        {/* portrait sits in the empty right end of the first line */}
        <Portrait name={name} className="absolute bottom-[calc(0.86em+0.12em)] right-0 hidden w-[15vw] text-[clamp(3.6rem,15.2vw,17rem)] lg:text-[clamp(3.6rem,14.3vw,17rem)] lg:block" />
      </div>

      <div className="grid-12 mt-8 items-end gap-y-8 md:mt-10">
        <Portrait name={name} className="col-span-6 col-start-4 sm:col-span-4 sm:col-start-5 lg:hidden" />
        <motion.button
          type="button"
          onClick={() => scrollToTarget("#about")}
          className="mono group col-span-12 flex items-center gap-3 self-end md:col-span-3"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ink transition-colors group-hover:bg-ink group-hover:text-paper">
            <ArrowDown size={16} strokeWidth={1.5} aria-hidden className="transition-transform group-hover:translate-y-0.5" />
          </span>
          {t.scroll}
        </motion.button>
        <motion.div
          className="col-span-12 row-start-2 md:col-span-6 md:col-start-4 md:row-start-auto"
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.9 }}
        >
          <p className="serif text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95]">
            {t.claim[0]} <span className="text-signal">{t.claim[1]}</span>
          </p>
          <p className="mt-4 max-w-[48ch] text-stone">{t.intro}</p>
        </motion.div>
      </div>
    </section>
  );
}
