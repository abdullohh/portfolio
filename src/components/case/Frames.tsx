import Image from "next/image";
import Link from "next/link";
import { sizes } from "@/content/media-sizes";
import { bySlug } from "@/content/projects";
import { dict, tr, type Locale } from "@/lib/i18n";

/* Presentation frames for case studies. They only place the original files: no crop, no stretch;
   images keep their natural ratio (width/height from media-sizes). */

export const dims = (src: string) => sizes[src] ?? [16, 9];
export type ScreenShape = "desktop" | "phone" | "page";
export function shapeOf(src: string): ScreenShape {
  const [w, h] = dims(src);
  if (w < 560 && h / w > 1.5) return "phone";
  if (h / w > 1.3) return "page";
  return "desktop";
}

export function Shot({ src, alt, sizes: s = "100vw", className = "", priority = false }: { src: string; alt: string; sizes?: string; className?: string; priority?: boolean }) {
  const [w, h] = dims(src);
  return <Image src={src} alt={alt} width={w} height={h} sizes={s} priority={priority} className={`block h-auto w-full ${className}`} />;
}

/** Minimal browser chrome. Long pages scroll inside the window instead of being cropped. */
export function BrowserFrame({ src, alt, label, sizes: s, priority, scroll }: { src: string; alt: string; label: string; sizes?: string; priority?: boolean; scroll?: string }) {
  const long = shapeOf(src) === "page";
  return (
    <figure className="overflow-hidden rounded-[10px] bg-[#1b1b19] shadow-[0_50px_100px_-40px_rgb(0_0_0/0.55)] ring-1 ring-ink/10">
      <figcaption className="mono flex items-center gap-3 px-3.5 py-2.5 text-[0.625rem] text-ash">
        <span aria-hidden className="flex gap-1.5">
          <i className="size-2 rounded-full bg-paper/25" /><i className="size-2 rounded-full bg-paper/25" /><i className="size-2 rounded-full bg-paper/25" />
        </span>
        <span className="flex-1 truncate rounded bg-paper/10 px-2 py-0.5 text-center normal-case">{label}</span>
        {long && <span className="hidden sm:inline">{scroll}</span>}
      </figcaption>
      {long ? (
        <div data-lenis-prevent tabIndex={0} aria-label={`${alt} — ${scroll}`} className="max-h-[min(78vh,900px)] overflow-y-auto overscroll-contain bg-white [scrollbar-width:thin]">
          <Shot src={src} alt={alt} sizes={s} priority={priority} />
        </div>
      ) : (
        <Shot src={src} alt={alt} sizes={s} priority={priority} className="bg-white" />
      )}
    </figure>
  );
}

/** Phone body drawn in CSS; tall screens scroll inside it. */
export function PhoneFrame({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [w, h] = dims(src);
  const long = h / w > 2.17;
  return (
    <figure className={`rounded-[2.4rem] bg-ink p-[9px] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] ring-1 ring-paper/10 ${className}`}>
      <div className="relative overflow-hidden rounded-[1.95rem] bg-white">
        <span aria-hidden className="absolute left-1/2 top-2 z-10 h-[18px] w-[30%] -translate-x-1/2 rounded-full bg-ink" />
        <div data-lenis-prevent={long || undefined} tabIndex={long ? 0 : undefined} className={long ? "aspect-[9/19.5] overflow-y-auto overscroll-contain [scrollbar-width:none]" : ""}>
          <Shot src={src} alt={alt} sizes="(min-width: 768px) 22vw, 70vw" />
        </div>
      </div>
    </figure>
  );
}

/** A magnified window onto one point of the artwork. Uses the original file, scaled with CSS. */
export function Detail({ src, x, y, zoom = 2.6, index, className = "" }: { src: string; x: number; y: number; zoom?: number; index: number; className?: string }) {
  return (
    <figure className={className}>
      <div
        role="img"
        aria-label={`Detail ${index}`}
        className="aspect-square w-full bg-paper bg-no-repeat transition-[background-size] duration-[1.2s] ease-out-expo hover:[background-size:calc(var(--z)*115%)]"
        style={{ backgroundImage: `url(${src})`, backgroundSize: `${zoom * 100}%`, backgroundPosition: `${x}% ${y}%`, ["--z" as string]: zoom }}
      />
      <figcaption className="mono mt-2 flex justify-between text-stone">
        <span>{String(index).padStart(2, "0")}</span>
        <span>×{zoom.toFixed(1)} · {x}/{y}</span>
      </figcaption>
    </figure>
  );
}

/** Real stills from the video on a strip of film, with their running order. */
export function Filmstrip({ frames, alt }: { frames: string[]; alt: string }) {
  const [w, h] = dims(frames[0]);
  const vertical = h > w;
  return (
    <div data-lenis-prevent-wheel className="-mx-[var(--margin)] overflow-x-auto bg-ink px-[var(--margin)] py-6 [scrollbar-width:thin]">
      {/* sprocket holes, top and bottom */}
      <div className="relative min-w-max py-7 before:absolute before:inset-x-0 before:top-1.5 before:h-3 before:bg-[repeating-linear-gradient(90deg,transparent_0_10px,rgb(236_235_230/0.22)_10px_22px,transparent_22px_32px)] after:absolute after:inset-x-0 after:bottom-1.5 after:h-3 after:bg-[repeating-linear-gradient(90deg,transparent_0_10px,rgb(236_235_230/0.22)_10px_22px,transparent_22px_32px)]">
        <ol className="flex gap-3">
          {frames.map((f, i) => (
            <li key={f} className={vertical ? "w-[min(62vw,300px)]" : "w-[min(80vw,560px)]"}>
              <Shot src={f} alt={`${alt} — ${i + 1}`} sizes="(min-width: 768px) 300px, 62vw" />
              <span className="mono mt-2 flex justify-between text-ash">
                <span className="text-signal">{String(i + 1).padStart(2, "0")}</span>
                <span>{`F${String(i + 1).padStart(3, "0")}`}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function Palette({ colors }: { colors: [string, string][] }) {
  return (
    <ul className="grid grid-cols-2 gap-px bg-line md:grid-cols-4">
      {colors.map(([name, hex]) => (
        <li key={hex} className="bg-paper">
          <div className="aspect-[4/3] ring-1 ring-inset ring-ink/10" style={{ background: hex }} />
          <p className="mono flex justify-between px-2 py-2"><span>{name}</span><span className="text-stone">{hex.toUpperCase()}</span></p>
        </li>
      ))}
    </ul>
  );
}

/** Other pieces of the same brand, linked to their own case pages. */
export function Family({ slugs, current, lang }: { slugs: string[]; current: string; lang: Locale }) {
  const items = slugs.filter((s) => s !== current).map((s) => bySlug(s)!).filter((p) => p?.cover);
  const span = ["md:col-span-5", "md:col-span-4 md:mt-[8vw]", "md:col-span-3", "md:col-span-4 md:col-start-2", "md:col-span-6 md:mt-[5vw]"];
  return (
    <ul className="grid-12 gap-y-10">
      {items.map((p, i) => (
        <li key={p.slug} className={`col-span-6 ${span[i % span.length]}`}>
          <Link href={`/${lang}/works/${p.slug}/`} data-cursor={dict[lang].view} className="group block no-underline">
            {/* long pages are previewed from the top; the full page is on its own case page */}
            <div className={`overflow-hidden bg-white ${dims(p.cover!)[1] / dims(p.cover!)[0] > 1.4 ? "aspect-[4/5]" : ""}`}>
              <Shot src={p.cover!} alt={tr(p.title, lang)} sizes="(min-width: 768px) 40vw, 50vw" className="transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.03]" />
            </div>
            <p className="mt-2 flex justify-between gap-3 text-sm">
              <span className="[font-variation-settings:'wght'_560]">{tr(p.title, lang)}</span>
              <span className="mono shrink-0 text-stone">{dict[lang].kinds[p.kind]}</span>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Numbered sub-heading inside a case study. */
export function Part({ n, title, note, tone = "ink" }: { n: string; title: string; note?: string; tone?: "ink" | "paper" }) {
  return (
    <div className={`grid-12 mono mb-8 gap-y-1 border-t pt-3 md:mb-12 ${tone === "ink" ? "border-ink" : "border-paper/30"}`}>
      <span className="col-span-2 text-signal">({n})</span>
      <h2 className="col-span-10 md:col-span-5">{title}</h2>
      {note && <p className="col-span-12 font-display text-sm normal-case tracking-normal opacity-60 md:col-span-5 md:col-start-8">{note}</p>}
    </div>
  );
}
