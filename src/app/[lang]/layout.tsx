import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { dict, isLocale, locales, tr } from "@/lib/i18n";
import { profile } from "@/content/profile";
import { Chrome } from "@/components/Chrome";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#ecebe6" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const name = tr(profile.name, lang);
  const description = dict[lang].intro;
  return {
    // shortcut: the server's IP until a domain exists; change it here when one is bought.
    metadataBase: new URL("http://89.126.211.120:3001"),
    title: { default: `${name} | ${tr(profile.role, lang)}`, template: `%s | ${name}` },
    description,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}/`])) },
    openGraph: { title: name, description, type: "profile", locale: lang, images: ["/media/portrait.jpg"] },
    icons: { icon: "/favicon.svg" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: tr(profile.name, "en"),
    jobTitle: tr(profile.role, lang),
    email: `mailto:${profile.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Tashkent", addressCountry: "UZ" },
    sameAs: profile.contacts.filter((c) => c.url.startsWith("http")).map((c) => c.url),
  };
  return (
    <html lang={lang}>
      <body className="antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <Chrome lang={lang}>{children}</Chrome>
      </body>
    </html>
  );
}
