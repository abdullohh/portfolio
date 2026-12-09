import type { T } from "@/lib/i18n";

export type Kind = "web" | "ui" | "video" | "graphic";
export type Project = {
  slug: string;
  title: T;
  kind: Kind;
  /** shortcut: years are estimates from file dates, replace with real ones. */
  year: string;
  summary: T;
  tools: string[];
  points?: T[];
  cover?: string;
  images?: string[];
  video?: string;
  figma?: string;
  url?: string;
  /** shape of the cover in the showcase grid */
  shape?: "wide" | "tall" | "square";
  /* Case-study presentation. Every file is the original work: Figma frames exported from the
     author's public files, real video stills, full-page captures of the live sites. */
  /** interface screens; layout (browser / phone / long page) is picked from each image's ratio */
  screens?: string[];
  /** the whole Figma canvas, shown as the closing overview */
  canvas?: string;
  /** stills taken from the video itself */
  frames?: string[];
  /** full-page capture of a live website */
  page?: string;
  /** other projects of the same brand, shown as its applications */
  family?: string[];
  /** close-up points on the artwork, in % of width and height */
  focus?: [number, number][];
  /** colours sampled from the artwork */
  palette?: [string, string][];
};

const figmaUrl = (path: string) => "https://www.figma.com/design/" + path;
const mobileApp = (name: string): T => ({ uz: `${name} mobil ilovasi`, ru: `Мобильное приложение ${name}`, en: `${name} mobile app` });
const landing = (name: string): T => ({ uz: `${name} lending sahifasi`, ru: `Лендинг ${name}`, en: `${name} landing page` });
const uiSummary = (what: T): T => ({
  uz: `${typeof what === "string" ? what : what.uz} uchun Figma'da tayyorlangan maket: tuzilma, tipografika va ekranlar.`,
  ru: `Макет в Figma для проекта «${typeof what === "string" ? what : what.ru}»: структура, типографика и экраны.`,
  en: `Figma design for ${typeof what === "string" ? what : what.en}: structure, typography and screens.`,
});
const ui = (slug: string, title: T, path: string, year = "2025"): Project => ({
  slug, title, kind: "ui", year, tools: ["Figma"], figma: figmaUrl(path), summary: uiSummary(title),
});

export const projects: Project[] = [
  {
    slug: "kpi-hub",
    title: "KPI Hub",
    kind: "web",
    year: "2025",
    shape: "wide",
    summary: {
      uz: "Operatorlar KPI ko'rsatkichlari uchun korporativ dashboard: AI transkripsiya va murojaatlar tahlili, Google Sheets bilan sinxronlash, veb va Telegram Mini App.",
      ru: "Корпоративный дашборд KPI операторов: AI-транскрибация и анализ обращений, синхронизация с Google Sheets, веб и Telegram Mini App.",
      en: "Corporate KPI dashboard for operators: AI transcription and request analysis, Google Sheets sync, web and Telegram Mini App.",
    },
    points: [
      { uz: "Avtomatlashtirilgan Google Sheets jadvali: hisobotlar o'zi yig'iladi", ru: "Автоматизированная таблица Google Sheets: отчёты собираются сами", en: "Automated Google Sheets workbook: reports build themselves" },
      { uz: "Jadvalga ulangan Telegram bot: har kuni 22:00 da Excel hisobotni avtomatik yuboradi", ru: "Telegram-бот, подключённый к таблице: каждый день в 22:00 сам присылает Excel-отчёт", en: "Telegram bot connected to the sheet: sends an Excel report automatically every day at 22:00" },
      { uz: "Bot ichida Telegram Mini App: KPI'ni telefondan ko'rish", ru: "Telegram Mini App внутри бота: KPI с телефона", en: "Telegram Mini App inside the bot: KPIs on your phone" },
      { uz: "Veb-dashboard", ru: "Веб-дашборд", en: "Web dashboard" },
    ],
    tools: ["Google Sheets", "Telegram Bot", "Telegram Mini App", "Python", "AI"],
    cover: "/media/kpi-login.jpg",
    images: ["/media/kpi-cards.jpg", "/media/kpi-mobile-1.jpg", "/media/kpi-bot.jpg", "/media/kpi-chart.jpg", "/media/kpi-mobile-2.jpg", "/media/kpi-operators.jpg", "/media/kpi-login.jpg"],
    url: "https://kpi-sync.89-126-211-120.sslip.io",
  },
  ui("dashboard-v2", { uz: "Call-markaz uchun dashboard", ru: "Дашборд для колл-центра", en: "Call centre dashboard" }, "G838TRyOKxV5Illpasr7sZ/dashboard-v2", "2026"),
  ui("comfort-travel", mobileApp("Comfort Travel"), "fC63tvIm9mTkSO9TPFCAZn/comfort-travel"),
  ui("pubg", landing("PUBG"), "mQOKIQAOhKejClTMGjfkI0/pubg"),
  {
    slug: "vuecinemas", kind: "web", year: "2024", tools: ["HTML", "CSS", "JavaScript"], url: "https://1abuchik.github.io/vue/",
    title: "VueCinemas",
    summary: { uz: "Filmlar haqida sayt: afisha, kartochkalar va moslashuvchan maket.", ru: "Сайт о фильмах: афиша, карточки и адаптивная вёрстка.", en: "Movie website: listings, cards and a responsive layout." },
  },
  {
    slug: "airpods", kind: "web", year: "2024", tools: ["HTML", "CSS", "JavaScript"], url: "https://1abuchik.github.io/airp0ds/",
    title: "AirPods",
    summary: { uz: "AirPods uchun mahsulot sahifasi.", ru: "Продуктовая страница для AirPods.", en: "Product page for AirPods." },
  },
];

const fig = (slug: string, ...nodes: string[]) => nodes.map((n) => `/media/figma/${slug}_${n}.jpg`);
const canvas = (slug: string) => `/media/figma/${slug}-overview.jpg`;

const presentation: Record<string, Partial<Project>> = {
  "kpi-hub": { screens: ["/media/kpi-cards.jpg", "/media/kpi-chart.jpg", "/media/kpi-operators.jpg", "/media/kpi-login.jpg", "/media/kpi-mobile-1.jpg", "/media/kpi-bot.jpg", "/media/kpi-mobile-2.jpg"] },
  "dashboard-v2": { screens: fig("dashboard-v2", "15-5931", "15-3496", "15-4483", "15-5012", "15-1561"), canvas: canvas("dashboard-v2") },
  "comfort-travel": { cover: "/media/comfort-cover.jpg", screens: fig("comfort-travel", "3-2", "4-21", "8-41", "22-314", "57-17", "28-2", "28-2094") },
  pubg: { screens: fig("pubg", "2-2"), canvas: canvas("pubg") },
  vuecinemas: { page: "/media/sites/vuecinemas-full.jpg", cover: "/media/sites/vuecinemas-hero.jpg" },
  airpods: { page: "/media/sites/airpods-full.jpg", cover: "/media/sites/airpods-hero.jpg" },
};
for (const p of projects) {
  Object.assign(p, presentation[p.slug]);
  // interface work without its own cover uses its first screen, then the Figma canvas
  p.cover ??= p.screens?.[0] ?? p.canvas;
}

export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
