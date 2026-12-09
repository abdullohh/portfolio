"use client";
import { motion } from "motion/react";

const ease = [0.16, 1, 0.3, 1] as const;

/** Fades and lifts its children once they enter the viewport. */
export function Reveal({ children, className = "", delay = 0, as = "div" }: { children: React.ReactNode; className?: string; delay?: number; as?: "div" | "li" | "p" }) {
  const Tag = motion[as];
  return (
    <Tag className={className} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ duration: 0.9, ease, delay }}>
      {children}
    </Tag>
  );
}

/** Each word slides up from behind its own line mask, like a title card. */
export function Words({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={className} aria-label={text} role="text">
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "105%" }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease, delay: delay + i * 0.06 }}
          >
            {w}
            {" "}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Section label row shared by every section: index, title, note. */
export function SectionHead({ index, title, note, tone = "ink" }: { index: string; title: string; note?: string; tone?: "ink" | "paper" }) {
  const rule = tone === "ink" ? "border-ink" : "border-paper/30";
  return (
    <div className={`grid-12 mono gap-y-2 border-t ${rule} pt-3`}>
      <span className="col-span-2 text-signal">({index})</span>
      <h2 className="col-span-10 md:col-span-4">{title}</h2>
      {note && <p className="col-span-12 max-w-[42ch] font-display text-sm normal-case tracking-normal opacity-60 md:col-span-5 md:col-start-8">{note}</p>}
    </div>
  );
}
