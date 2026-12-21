import type { T } from "@/lib/i18n";

// All personal data lives here and in projects.ts. Edit these two files to change the site.
export const profile = {
  name: { uz: "Qobilov Abdulloh", ru: "Кобилов Абдуллох", en: "Qobilov Abdulloh" } as T,
  role: { uz: "Video, web va grafik dizayner", ru: "Видео, веб и графический дизайнер", en: "Video, web and graphic designer" } as T,
  photo: "/media/portrait.jpg",
  email: "abdullohqobilov82@gmail.com",
  // Contact form has no server: it opens a ready email to this address.
  contacts: [
    { label: "Telegram", value: "@umdvc7", url: "https://t.me/umdvc7" },
    { label: "Tel", value: "+998 77 212 22 00", url: "tel:+998772122200" },
    { label: "Tel", value: "+998 90 466 22 00", url: "tel:+998904662200" },
    { label: "GitHub", value: "abdullohh", url: "https://github.com/abdullohh" },
  ],
  languages: [
    { uz: "O'zbek", ru: "Узбекский", en: "Uzbek" },
    { uz: "Rus", ru: "Русский", en: "Russian" },
    { uz: "Ingliz", ru: "Английский", en: "English" },
  ] as T[],
};

export type Discipline = "video" | "ui" | "front" | "graphic" | "auto";
// each discipline's tools stay next to each other: the skills wall prints them in this order
export const tools: { name: string; group: Discipline }[] = [
  { name: "Premiere Pro", group: "video" },
  { name: "After Effects", group: "video" },
  { name: "CapCut", group: "video" },
  { name: "Figma", group: "ui" },
  { name: "PHP", group: "ui" },
  { name: "HTML", group: "front" },
  { name: "CSS", group: "front" },
  { name: "JavaScript", group: "front" },
  { name: "Photoshop", group: "graphic" },
  { name: "Illustrator", group: "graphic" },
  { name: "CorelDRAW", group: "graphic" },
  { name: "Google Sheets", group: "auto" },
  { name: "Telegram Bot", group: "auto" },
];

const callCentre: T = { uz: "\"Kontakt markazi\" MChJ", ru: "ООО «Kontakt markazi»", en: "Kontakt Markazi LLC" };
const telekom: T = { uz: "\"O'zbektelekom\" AJ", ru: "АК «Узбектелеком»", en: "Uzbektelecom JSC" };

/**
 * Timeline tracks. Dates are ISO; `end: null` means "until now".
 * Work clips show only the workplace (no units or job titles, by the owner's choice);
 * study clips carry the programme as `title`. `period` overrides the shown dates when months are partly unknown.
 */
export type Clip = { start: string; end: string | null; title?: T; text?: T; period?: string };
export const tracks: { place: T; kind: "work" | "study"; clips: Clip[] }[] = [
  {
    place: "PROWEB", kind: "study",
    clips: [
      {
        // shortcut: the start month is unknown, the bar starts in January 2020
        start: "2020-01-01", end: "2022-06-30", period: "2020 – 06.2022",
        title: { uz: "Web dasturlash va web dizayn", ru: "Веб-разработка и веб-дизайн", en: "Web development and web design" },
        text: { uz: "O'quv markazi", ru: "Учебный центр", en: "Training centre" },
      },
    ],
  },
  { place: telekom, kind: "work", clips: [{ start: "2022-10-03", end: "2025-01-16" }] },
  { place: callCentre, kind: "work", clips: [{ start: "2025-01-16", end: null }] },
  {
    place: "TMC Institute", kind: "study",
    clips: [
      {
        start: "2024-09-01", end: "2028-06-30",
        title: { uz: "Axborot tizimlari va texnologiyalari", ru: "Информационные системы и технологии", en: "Information Systems and Technologies" },
        text: { uz: "Sirtqi ta'lim, hozir 3-kurs", ru: "Заочное обучение, сейчас 3 курс", en: "Distance learning, currently in year 3" },
      },
    ],
  },
];
