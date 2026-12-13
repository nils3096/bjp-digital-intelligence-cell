import type { DeskLocale } from "./i18n";
import { deskAsset } from "./siteUrl";

export const TENANT = {
  stateName: { en: "Maharashtra", hi: "महाराष्ट्र", mr: "महाराष्ट्र" },
  hostParty: { en: "BJP", hi: "भाजपा", mr: "भाजप" },
  brandTitle: {
    en: "Drishtikon-AI",
    hi: "दृष्टीकोण-AI",
    mr: "दृष्टीकोण-AI",
  },
  brandTagline: {
    en: "AI-based political strategy platform for karyakartas",
    hi: "कार्यकर्ताओं के लिए AI आधारित राजनीतिक रणनीति मंच",
    mr: "कार्यकर्त्यांसाठी AI आधारित राजकीय रणनीती मंच",
  },
  platformSubtitle: {
    en: "Maharashtra Political Leadership Intelligence Platform",
    hi: "महाराष्ट्र राजनीतिक नेतृत्व इंटेलिजेंस मंच",
    mr: "महाराष्ट्र राजकीय नेतृत्व इंटेलिजन्स मंच",
  },
  kicker: {
    en: "Insights · Sentiment · Governance · Strategy",
    hi: "अंतर्दृष्टि · भावना · शासन · रणनीति",
    mr: "अंतर्दृष्टी · भावना · शासन · रणनीती",
  },
  brandMarkByLocale: {
    en: deskAsset("drishtikon-brand-en.jpg"),
    hi: deskAsset("drishtikon-brand-hi.jpg"),
    mr: deskAsset("drishtikon-brand-mr-topbar.jpg"),
  },
  parties: {
    en: ["BJP", "Congress", "NCP"] as const,
    hi: ["भाजपा", "कांग्रेस", "एनसीपी"] as const,
    mr: ["भाजप", "काँग्रेस", "राष्ट्रवादी"] as const,
  },
  topics: {
    en: ["Public services", "Markets", "Local facilities"] as const,
    topicShort: {
      en: ["Public services", "Markets", "Local facilities"] as const,
      hi: ["सरकारी सेवाएँ", "बाज़ार", "स्थानीय सुविधाएँ"] as const,
      mr: ["शासकीय सेवा", "बाजारपेठ", "स्थानिक सुविधा"] as const,
    },
  },
  regions: {
    en: [
      "Konkan",
      "Mumbai Metropolitan",
      "Western Maharashtra",
      "North Maharashtra",
      "Marathwada",
      "Vidarbha",
    ] as const,
    hi: [
      "कोंकण",
      "मुंबई महानगर",
      "पश्चिम महाराष्ट्र",
      "उत्तर महाराष्ट्र",
      "मराठवाडा",
      "विदर्भ",
    ] as const,
    mr: [
      "कोंकण",
      "मुंबई महानगर",
      "पश्चिम महाराष्ट्र",
      "उत्तर महाराष्ट्र",
      "मराठवाडा",
      "विदर्भ",
    ] as const,
  },
  cities: {
    en: ["Mumbai", "Thane", "Pune", "Nashik", "Chhatrapati Sambhajinagar", "Nagpur"] as const,
    hi: ["मुंबई", "ठाणे", "पुणे", "नाशिक", "छत्रपती संभाजीनगर", "नागपूर"] as const,
    mr: ["मुंबई", "ठाणे", "पुणे", "नाशिक", "छत्रपती संभाजीनगर", "नागपूर"] as const,
  },
  sourceUrls: [
    [
      "#record-port-groundbreaking",
      "#record-port-broadcast",
      "#record-coastal-press",
      "#record-regional-meeting",
    ],
    ["#record-bridge-inauguration", "#record-bridge-post", "#record-bridge-press"],
    ["#record-assembly-process", "#record-city-launch"],
  ] as const,
} as const;

const BRAND_MARK_ASSET_REV = "5";

export function brandMarkSrc(locale: DeskLocale): string {
  const base = TENANT.brandMarkByLocale[locale];
  return `${base}?v=${BRAND_MARK_ASSET_REV}`;
}
