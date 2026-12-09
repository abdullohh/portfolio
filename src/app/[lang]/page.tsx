import { isLocale } from "@/lib/i18n";
import { notFound } from "next/navigation";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Works } from "@/components/Works";
import { Expertise } from "@/components/Expertise";
import { Experience } from "@/components/Experience";
import { Contact } from "@/components/Contact";

const builtAt = Date.now();

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <Hero lang={lang} />
      <About lang={lang} />
      <Works lang={lang} />
      <Expertise lang={lang} />
      <Experience lang={lang} builtAt={builtAt} />
      <Contact lang={lang} />
    </>
  );
}
