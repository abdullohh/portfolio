import Image from "next/image";
import { tr, type Locale } from "@/lib/i18n";
import type { Project } from "@/content/projects";

/**
 * Project preview. Photos and posters fill the frame; graphics are shown whole on paper.
 * Projects without a picture (Figma files, early sites) get a typographic title card instead.
 */
export function Cover({ p, lang, sizes, className = "", priority = false }: { p: Project; lang: Locale; sizes: string; className?: string; priority?: boolean }) {
  if (p.cover) {
    const contain = p.kind === "graphic";
    return (
      <Image
        src={p.cover}
        alt={tr(p.title, lang)}
        fill
        sizes={sizes}
        priority={priority}
        className={`${contain ? "bg-paper object-contain p-[6%]" : "object-cover"} ${className}`}
      />
    );
  }
  return (
    <div className={`absolute inset-0 flex flex-col justify-between overflow-hidden bg-[#1b1b19] p-[6%] text-paper ${className}`}>
      {/* faint 6-column grid, the "artboard" the title card is set on */}
      <div aria-hidden className="absolute inset-0 grid grid-cols-6 opacity-[0.12]">
        {Array.from({ length: 6 }, (_, i) => <span key={i} className="border-r border-paper" />)}
      </div>
      <span className="mono relative flex justify-between text-ash">
        <span>{p.figma ? "Figma" : "HTML / CSS / JS"}</span>
        <span>{p.year}</span>
      </span>
      <span className="display relative text-[clamp(1.5rem,3.2vw,3rem)] leading-[0.92]">
        {tr(p.title, lang)}
        <span className="text-signal">.</span>
      </span>
    </div>
  );
}
