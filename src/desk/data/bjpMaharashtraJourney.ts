import type { DeskLocale } from "../i18n";

export type JourneyLine = {
  en: string;
  hi: string;
  mr: string;
};

export type BjpJourneyMilestone = {
  year: number;
  seats?: number;
  title: JourneyLine;
  foot?: JourneyLine;
};

export const BJP_MH_JOURNEY: readonly BjpJourneyMilestone[] = [
  {
    year: 1947,
    title: {
      en: "India wins independence — after long years without freedom.",
      hi: "भारत स्वतंत्र हुआ — लंबे समय तक स्वतंत्रता नहीं थी।",
      mr: "भारत स्वतंत्र झाले — दीर्घ काळ स्वतंत्रता नव्हती.",
    },
    foot: {
      en: "15 August 1947",
      hi: "15 अगस्त 1947",
      mr: "१५ ऑगस्ट १९४७",
    },
  },
  {
    year: 1951,
    title: {
      en: "Bharatiya Jana Sangh founded nationally.",
      hi: "भारतीय जनसंघ की राष्ट्रीय स्थापना।",
      mr: "भारतीय जनसंघाची राष्ट्रीय स्थापना.",
    },
  },
  {
    year: 1952,
    title: {
      en: "Presence established in Maharashtra.",
      hi: "महाराष्ट्र में उपस्थिति स्थापित।",
      mr: "महाराष्ट्रात अस्तित्व प्रस्थापित.",
    },
  },
  {
    year: 1977,
    title: {
      en: "Jana Sangh merges into Janata Party during the Emergency.",
      hi: "आपातकाल के दौरान जनसंघ का जनता पार्टी में विलय।",
      mr: "आणीबाणीदरम्यान जनसंघाचे जनता पक्षात विलीनीकरण.",
    },
  },
  {
    year: 1980,
    seats: 14,
    title: {
      en: "BJP formed (6 April). Contested Maharashtra Assembly polls.",
      hi: "भाजपा का गठन (6 अप्रैल)। महाराष्ट्र विधानसभा चुनाव लड़े।",
      mr: "भाजपची स्थापना (६ एप्रिल). महाराष्ट्र विधानसभा निवडणूक.",
    },
    foot: {
      en: "9.38% vote share",
      hi: "9.38% वोट शेयर",
      mr: "९.३८% मतांश",
    },
  },
  {
    year: 1985,
    seats: 16,
    title: {
      en: "Tally rises in the Assembly.",
      hi: "विधानसभा में सीटें बढ़ीं।",
      mr: "विधानसभेत जागा वाढल्या.",
    },
  },
  {
    year: 1989,
    title: {
      en: "Alliance with Shiv Sena.",
      hi: "शिवसेना के साथ गठबंधन।",
      mr: "शिवसेनेसोबत आघाडी.",
    },
    foot: {
      en: "25 September",
      hi: "25 सितंबर",
      mr: "२५ सप्टेंबर",
    },
  },
  {
    year: 1990,
    seats: 42,
    title: {
      en: "BJP wins in the Assembly.",
      hi: "भाजपा ने विधानसभा में जीत दर्ज की।",
      mr: "भाजपने विधानसभेत विजय मिळवला.",
    },
  },
  {
    year: 1995,
    seats: 65,
    title: {
      en: "Alliance wins; first non-Congress government.",
      hi: "गठबंधन की जीत; पहली गैर-कांग्रेस सरकार।",
      mr: "आघाडीचा विजय; पहिली बिगर-काँग्रेस सरकार.",
    },
    foot: {
      en: "Gopinath Munde as Deputy CM",
      hi: "गोपीनाथ मुंडे उपमुख्यमंत्री",
      mr: "गोपीनाथ मुंडे उपमुख्यमंत्री",
    },
  },
  {
    year: 1999,
    seats: 56,
    title: {
      en: "In opposition.",
      hi: "विपक्ष में।",
      mr: "विरोधी पक्ष.",
    },
  },
  {
    year: 2004,
    seats: 54,
    title: {
      en: "In opposition.",
      hi: "विपक्ष में।",
      mr: "विरोधी पक्ष.",
    },
  },
  {
    year: 2009,
    seats: 46,
    title: {
      en: "In opposition.",
      hi: "विपक्ष में।",
      mr: "विरोधी पक्ष.",
    },
  },
  {
    year: 2014,
    seats: 122,
    title: {
      en: "Solo surge.",
      hi: "अकेले उछाल।",
      mr: "एकट्याने झेप.",
    },
    foot: {
      en: "Devendra Fadnavis becomes CM",
      hi: "देवेंद्र फडणवीस मुख्यमंत्री बने",
      mr: "देवेंद्र फडणवीस मुख्यमंत्री",
    },
  },
  {
    year: 2019,
    seats: 105,
    title: {
      en: "Alliance government.",
      hi: "गठबंधन सरकार।",
      mr: "आघाडी सरकार.",
    },
  },
  {
    year: 2022,
    title: {
      en: "Return to power (Mahayuti).",
      hi: "सत्ता में वापसी (महायुति)।",
      mr: "सत्तेत परत (महायुती).",
    },
    foot: {
      en: "Eknath Shinde CM; Fadnavis Deputy CM",
      hi: "एकनाथ शिंदे मुख्यमंत्री; फडणवीस उपमुख्यमंत्री",
      mr: "एकनाथ शिंदे मुख्यमंत्री; फडणवीस उपमुख्यमंत्री",
    },
  },
  {
    year: 2024,
    seats: 132,
    title: {
      en: "Record performance.",
      hi: "रिकॉर्ड प्रदर्शन।",
      mr: "विक्रमी कामगिरी.",
    },
    foot: {
      en: "Devendra Fadnavis returns as CM",
      hi: "देवेंद्र फडणवीस फिर मुख्यमंत्री",
      mr: "देवेंद्र फडणवीस पुन्हा मुख्यमंत्री",
    },
  },
  {
    year: 2026,
    title: {
      en: "Expands footprint; wins control of BMC (Mumbai).",
      hi: "विस्तार; BMC (मुंबई) पर नियंत्रण।",
      mr: "विस्तार; BMC (मुंबई) नियंत्रण.",
    },
  },
];

function pick(line: JourneyLine, locale: DeskLocale): string {
  if (locale === "hi") return line.hi;
  if (locale === "mr") return line.mr;
  return line.en;
}

export function bjpJourneyTitle(row: BjpJourneyMilestone, locale: DeskLocale): string {
  return pick(row.title, locale);
}

export function bjpJourneyFoot(row: BjpJourneyMilestone, locale: DeskLocale): string {
  return row.foot ? pick(row.foot, locale) : "";
}
