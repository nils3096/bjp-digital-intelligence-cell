import { deskAsset } from "./siteUrl";

export const TENANT = {
  stateName: { en: "Maharashtra", hi: "महाराष्ट्र", mr: "महाराष्ट्र" },
  hostParty: { en: "BJP", hi: "भाजपा", mr: "भाजप" },
  brandTitle: {
    en: "BJP Digital Intelligence Cell",
    hi: "भाजपा डिजिटल इंटेलिजेंस सेल",
    mr: "भाजप डिजिटल इंटेलिजन्स सेल",
  },
  kicker: {
    en: "BJP",
    hi: "भाजपा",
    mr: "भाजप",
  },
  brandMarkSrc: deskAsset("party-lotus.png?v=bare"),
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
