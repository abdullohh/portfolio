import { dict, type Locale } from "@/lib/i18n";
import { tools, type Discipline } from "@/content/profile";
import { Reveal, SectionHead, Words } from "./Reveal";

export function About({ lang }: { lang: Locale }) {
  const t = dict[lang];
  const facts = [
    // the owner's total: only a selection of the work is published on the site
    ["30+", t.facts.works],
    ["2022", t.facts.since],
  ];
  const disciplines = Object.entries(t.disciplines) as [Discipline, string[]][];

  return (
    <section id="about" className="shell pt-28 md:pt-40">
      <SectionHead index="02" title={t.sections.about} />

      {/* the statement is set as large as a headline: the bio is the design */}
      <p className="mt-10 text-[clamp(1.75rem,3.9vw,4rem)] leading-[1.04] tracking-[-0.035em] [font-variation-settings:'wght'_420] md:mt-16 md:pl-[calc((100%-11*var(--gutter))/12*2+2*var(--gutter))]">
        <Words text={t.aboutLead} /> <span className="serif text-signal">{t.aboutLeadAccent}</span>
      </p>

      <div className="grid-12 mt-20 gap-y-10 md:mt-32">
        <h3 className="mono col-span-12 text-stone md:col-span-2">{t.principlesTitle}</h3>
        {t.principles.map(([title, text], i) => (
          <Reveal key={title} delay={i * 0.08} className="col-span-12 border-t border-line pt-4 sm:col-span-4 md:col-span-3">
            <span className="display block text-[4.5rem] text-signal [font-variation-settings:'wght'_160]">{i + 1}</span>
            <h4 className="mt-6 text-xl [font-variation-settings:'wght'_600]">{title}</h4>
            <p className="mt-2 text-stone">{text}</p>
          </Reveal>
        ))}
      </div>

      <div className="mt-20 md:mt-32">
        <h3 className="mono mb-4 text-stone">{t.disciplinesTitle}</h3>
        <ul className="border-t border-ink">
          {disciplines.map(([key, [name, text]], i) => (
            <li key={key} className="group relative overflow-hidden border-b border-ink">
              {/* ink fills the row from below on hover, like a clip being selected */}
              <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-500 ease-out-expo group-hover:scale-y-100" />
              <div className="grid-12 relative items-baseline gap-y-2 py-5 transition-colors duration-300 group-hover:text-paper md:py-6">
                <span className="mono col-span-2 text-signal md:col-span-1">0{i + 1}</span>
                <span className="col-span-10 text-[clamp(1.6rem,3.4vw,3.25rem)] leading-none tracking-[-0.04em] [font-variation-settings:'wght'_620] md:col-span-5">{name}</span>
                <span className="col-span-10 col-start-3 text-stone group-hover:text-paper/70 md:col-span-3 md:col-start-auto">{text}</span>
                <span className="mono col-span-10 col-start-3 md:col-span-3 md:col-start-auto md:text-right">
                  {tools.filter((x) => x.group === key).map((x) => x.name).join(" / ")}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <dl className="grid-12 mt-20 gap-y-8 md:mt-28">
        {facts.map(([n, label], i) => (
          <Reveal key={label} delay={i * 0.06} className="col-span-6">
            <dt className="display text-[clamp(4rem,9vw,9rem)] tabular-nums [font-variation-settings:'wght'_200]">{n}</dt>
            <dd className="mono mt-2 text-stone">{label}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
