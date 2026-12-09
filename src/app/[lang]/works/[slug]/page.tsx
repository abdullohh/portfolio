import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { dict, isLocale, tr, type Locale } from "@/lib/i18n";
import { bySlug, projects, type Project } from "@/content/projects";
import { Cover } from "@/components/Cover";
import { Reveal, Words } from "@/components/Reveal";
import { BrowserFrame, Detail, Family, Filmstrip, Palette, Part, PhoneFrame, Shot, dims, shapeOf } from "@/components/case/Frames";

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

async function load(params: PageProps<"/[lang]/works/[slug]">["params"]) {
  const { lang, slug } = await params;
  const p = bySlug(slug);
  if (!isLocale(lang) || !p) notFound();
  return { lang, p };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/works/[slug]">): Promise<Metadata> {
  const { lang, p } = await load(params);
  return { title: tr(p.title, lang), description: tr(p.summary, lang), openGraph: p.cover ? { images: [p.cover] } : undefined };
}

/** what the browser bar shows: the live host, or the Figma file */
const host = (p: Project, lang: Locale) => (p.url ? new URL(p.url).host : `figma.com — ${tr(p.title, lang)}`);

/* 2. Hero: the strongest single view of the work, shown whole. */
function Hero({ p, lang }: { p: Project; lang: Locale }) {
  const title = tr(p.title, lang);
  if (p.video) {
    const [w, h] = dims(p.cover!);
    return (
      <div className="relative overflow-hidden bg-ink py-10 md:py-16">
        {/* blurred poster as ambient light behind the player; the video itself is untouched */}
        <Image src={p.cover!} alt="" aria-hidden fill sizes="50vw" className="scale-125 object-cover opacity-35 blur-3xl" />
        <div className="shell relative">
          <video src={p.video} poster={p.cover} controls playsInline preload="metadata" aria-label={title}
            className="mx-auto max-h-[82vh] max-w-full bg-ink shadow-[0_60px_120px_-40px_rgb(0_0_0/0.8)]" style={{ aspectRatio: `${w}/${h}`, width: w > h ? "100%" : "auto", height: w > h ? "auto" : "82vh" }} />
        </div>
      </div>
    );
  }
  if (p.kind === "graphic") {
    const logo = !!p.palette;
    return (
      <div className={`${logo ? "bg-[#dddcd6]" : "bg-ink"} py-12 md:py-20`}>
        <div className="shell">
          <div className={`crop mx-auto ${logo ? "max-w-[1100px] bg-white p-[5%] text-ink" : "w-fit text-paper/60"}`}>
            <Image src={p.cover!} alt={title} width={dims(p.cover!)[0]} height={dims(p.cover!)[1]} priority sizes="90vw"
              className={logo ? "h-auto w-full" : "h-auto max-h-[84vh] w-auto max-w-full shadow-[0_60px_120px_-40px_rgb(0_0_0/0.9)]"} />
          </div>
        </div>
      </div>
    );
  }
  const first = p.screens?.[0] ?? (p.page ? p.cover : undefined);
  if (first) {
    const phone = shapeOf(first) === "phone";
    return (
      <div className="bg-ink py-10 md:py-16">
        <div className="shell">
          {phone ? (
            <div className="mx-auto flex max-w-[900px] items-end justify-center gap-[3vw]">
              {p.screens!.slice(0, 3).map((s, i) => (
                <PhoneFrame key={s} src={s} alt={`${title} — ${i + 1}`} className={`w-[30%] max-w-[280px] ${i === 1 ? "md:-translate-y-10" : ""}`} />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-[1280px]">
              <BrowserFrame src={first} alt={title} label={host(p, lang)} priority sizes="90vw" scroll={dict[lang].cs.scroll} />
            </div>
          )}
        </div>
      </div>
    );
  }
  if (p.canvas) {
    return <div className="bg-ink py-10 md:py-16"><div className="shell mx-auto max-w-[1400px]"><Shot src={p.canvas} alt={title} priority sizes="90vw" /></div></div>;
  }
  return <div className="shell"><div className="relative aspect-[16/9]"><Cover p={p} lang={lang} sizes="100vw" /></div></div>;
}

/* 4. Main presentation, different for each kind of work. */
function Screens({ p, lang }: { p: Project; lang: Locale }) {
  const title = tr(p.title, lang);
  const t = dict[lang].cs;
  const rest = (p.screens ?? []).slice(shapeOf(p.screens?.[0] ?? "") === "phone" ? 3 : 1);
  const desk = rest.filter((s) => shapeOf(s) === "desktop");
  const pages = rest.filter((s) => shapeOf(s) === "page");
  const phones = (p.screens ?? []).filter((s) => shapeOf(s) === "phone").slice(shapeOf(p.screens?.[0] ?? "") === "phone" ? 3 : 0);
  if (!desk.length && !pages.length && !phones.length) return null;
  const deskPlace = ["md:col-span-9", "md:col-span-8 md:col-start-5", "md:col-span-7 md:col-start-2", "md:col-span-8 md:col-start-5"];
  return (
    <section className="shell mt-20 md:mt-28">
      <Part n="B" title={t.screens} note={t.screensNote} />
      <div className="grid-12 gap-y-12 md:gap-y-20">
        {desk.map((s, i) => (
          <Reveal key={s} className={`col-span-12 ${deskPlace[i % deskPlace.length]}`}>
            <BrowserFrame src={s} alt={`${title} — ${i + 2}`} label={host(p, lang)} sizes="(min-width: 768px) 70vw, 100vw" scroll={t.scroll} />
          </Reveal>
        ))}
        {pages.map((s, i) => (
          <Reveal key={s} className={`col-span-12 md:col-span-6 ${i % 2 ? "md:mt-[10vw]" : ""}`}>
            <BrowserFrame src={s} alt={`${title} — ${desk.length + i + 2}`} label={host(p, lang)} sizes="(min-width: 768px) 48vw, 100vw" scroll={t.scroll} />
          </Reveal>
        ))}
      </div>
      {phones.length > 0 && (
        <div className="mt-16 bg-[#dddcd6] px-[4%] py-12 md:mt-24 md:py-16">
          <p className="mono mb-8 text-stone">{p.slug === "kpi-hub" ? t.mobile : `${String(phones.length).padStart(2, "0")} · ${t.screens}`}</p>
          <ul className="flex flex-wrap items-start justify-center gap-6 md:gap-10">
            {phones.map((s, i) => (
              <li key={s} className={`w-[42%] max-w-[260px] sm:w-[28%] ${i % 2 ? "md:mt-16" : ""}`}><PhoneFrame src={s} alt={`${title} — ${i + 1}`} /></li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Details({ p, lang }: { p: Project; lang: Locale }) {
  const t = dict[lang].cs;
  const src = p.kind === "graphic" ? p.cover : p.screens?.find((s) => shapeOf(s) === "desktop");
  const points = p.focus ?? (src && p.kind !== "graphic" ? ([[18, 22], [62, 58], [84, 30]] as [number, number][]) : undefined);
  if (!src || !points) return null;
  // never magnify past the file's own resolution: a close-up must stay sharp (about 700px wide on screen)
  const zoom = Math.min(p.kind === "graphic" ? 2.4 : 2.8, (dims(src)[0] * 1.2) / 700);
  if (zoom < 1.5) return null;
  const place = ["col-span-12 md:col-span-6", "col-span-6 md:col-span-3 md:mt-[12vw]", "col-span-6 md:col-span-3"];
  return (
    <section className="shell mt-20 md:mt-28">
      <Part n="C" title={t.details} note={t.detailsNote} />
      <div className="grid-12 gap-y-8">
        {points.map(([x, y], i) => (
          <Reveal key={i} className={place[i % place.length]}>
            <Detail src={src} x={x} y={y} index={i + 1} zoom={zoom} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default async function Work({ params }: PageProps<"/[lang]/works/[slug]">) {
  const { lang, p } = await load(params);
  const t = dict[lang];
  const i = projects.indexOf(p);
  const next = projects[(i + 1) % projects.length];
  const title = tr(p.title, lang);
  const meta: [string, React.ReactNode][] = [
    [t.category, t.kinds[p.kind]],
    [t.year, p.year],
    [t.tools, p.tools.join(", ")],
  ];
  if (p.url) meta.push([t.link, <a key="u" href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">{t.openSite} <ArrowUpRight size={14} aria-hidden /></a>]);
  if (p.figma) meta.push(["Figma", <a key="f" href={p.figma} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">{t.openFigma} <ArrowUpRight size={14} aria-hidden /></a>]);

  return (
    <article className="pt-24 md:pt-28">
      {/* 1. Introduction */}
      <header className="shell">
        <div className="grid-12 mono border-t border-ink pt-3">
          <Link href={`/${lang}/#works`} className="group col-span-6 inline-flex items-center gap-2 no-underline">
            <ArrowLeft size={14} aria-hidden className="transition-transform group-hover:-translate-x-1" /> {t.back}
          </Link>
          <span className="col-span-6 text-right text-stone">
            {t.kinds[p.kind]} · {p.year} · <span className="text-signal">{String(i + 1).padStart(2, "0")}</span> / {String(projects.length).padStart(2, "0")}
          </span>
        </div>
        <h1 className="display mb-10 mt-10 max-w-[16ch] text-[clamp(2.75rem,8.4vw,9.5rem)] md:mb-14 md:mt-16"><Words text={title} /></h1>
      </header>

      {/* 2. Hero */}
      <Hero p={p} lang={lang} />

      {/* 3. Description and metadata (5. details: the numbered points) */}
      <section className="shell grid-12 mt-14 gap-y-10 md:mt-20">
        <dl className="col-span-12 grid grid-cols-2 gap-x-6 gap-y-5 self-start md:col-span-3 md:grid-cols-1">
          {meta.map(([k, v]) => (
            <div key={k} className="border-t border-line pt-2">
              <dt className="mono text-stone">{k}</dt>
              <dd className="mt-1">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="col-span-12 md:col-span-7 md:col-start-5">
          <p className="mono mb-4 text-stone">(A) {t.cs.original}</p>
          <p className="serif text-[clamp(1.6rem,2.8vw,2.6rem)] leading-[1.08]">{tr(p.summary, lang)}</p>
          {p.points && (
            <ol className="mt-10 border-t border-ink">
              {p.points.map((pt, k) => (
                <li key={k} className="grid grid-cols-[3rem_1fr] border-b border-line py-3">
                  <span className="mono pt-1 text-signal">{String(k + 1).padStart(2, "0")}</span>
                  <span>{tr(pt, lang)}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {/* 4. Main presentation */}
      {p.frames && (
        <section className="shell mt-20 md:mt-28">
          <Part n="B" title={t.cs.film} note={t.cs.filmNote} />
          <Filmstrip frames={p.frames} alt={title} />
        </section>
      )}
      {p.screens && <Screens p={p} lang={lang} />}
      {p.page && (
        <section className="shell mt-20 md:mt-28">
          <Part n="B" title={t.cs.page} note={t.cs.pageNote} />
          <div className="mx-auto max-w-[1200px]"><BrowserFrame src={p.page} alt={title} label={host(p, lang)} sizes="(min-width: 1200px) 1200px, 100vw" scroll={t.cs.scroll} /></div>
        </section>
      )}
      {p.palette && (
        <section className="shell mt-20 md:mt-28">
          <Part n="B" title={t.cs.palette} note={t.cs.paletteNote} />
          <Palette colors={p.palette} />
        </section>
      )}

      {/* 6. Close-ups */}
      <Details p={p} lang={lang} />

      {/* 7. Final result: the whole canvas, or the brand in use */}
      {p.canvas && p.screens && (
        <section className="mt-20 bg-[#dddcd6] pb-14 pt-3 md:mt-28 md:pb-20">
          <div className="shell">
            <Part n="D" title={t.cs.canvas} note={t.cs.canvasNote} />
            <Reveal><Shot src={p.canvas} alt={`${title} — Figma`} sizes="100vw" /></Reveal>
          </div>
        </section>
      )}
      {p.family && (
        <section className="shell mt-20 md:mt-28">
          <Part n="D" title={t.cs.family} note={t.cs.familyNote} />
          <Family slugs={p.family} current={p.slug} lang={lang} />
        </section>
      )}

      {/* 8. Next project */}
      <Link href={`/${lang}/works/${next.slug}/`} data-cursor={t.view}
        className="group mt-28 block overflow-hidden bg-ink text-paper no-underline md:mt-40">
        <div className="shell grid-12 items-end gap-y-6 py-14 md:py-20">
          <div className="col-span-12 md:col-span-8">
            <span className="mono text-ash">{t.next} · {String(projects.indexOf(next) + 1).padStart(2, "0")} · {t.kinds[next.kind]}</span>
            <span className="display mt-4 flex items-end gap-6 text-[clamp(2.5rem,7vw,8rem)]">
              <span className="transition-[font-variation-settings] duration-700 ease-out-expo group-hover:[font-variation-settings:'wght'_240]">{tr(next.title, lang)}</span>
              <ArrowUpRight aria-hidden strokeWidth={1} className="size-[0.6em] shrink-0 text-signal transition-transform duration-700 ease-out-expo group-hover:rotate-45" />
            </span>
          </div>
          {next.cover && (
            <div className="relative col-span-12 aspect-[16/10] overflow-hidden md:col-span-4">
              <div className="absolute inset-0 transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105">
                <Cover p={next} lang={lang} sizes="(min-width: 768px) 30vw, 100vw" />
              </div>
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}
