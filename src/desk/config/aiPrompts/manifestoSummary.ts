import type { DeskLocale } from "../../i18n";

/**
 * Manifesto tab notebook bullets — curated copy (not OpenAI yet).
 * Edit here; optional future: wire `buildManifestoSummarySystemPrompt` + live data.
 */
export const MANIFESTO_SUMMARY_BULLETS: Record<DeskLocale, readonly string[]> = {
  en: [
    "First year on the 2024 Sankalp Patra is a split scorecard.",
    "Infrastructure is ahead — Samruddhi Mahamarg is fully open; Navi Mumbai airport Phase 1 and the Mumbai Metro Aqua Line are inaugurated.",
    "Welfare and farm pledges that swung 2024 are slower: Ladki Bahin is still ₹1,500 not ₹2,100, the loan-waiver file is committee-to-cabinet, and the Marathwada water grid is funded more on paper than in pipes.",
    "Overall progress is 64%. The 2029 window holds if 2026 spends political capital on the hike, the waiver and irrigation starts — not only inaugurals.",
  ],
  hi: [
    "2024 संकल्प पत्र पर महायुति का पहला वर्ष दोहरी तस्वीर है।",
    "अवसंरचना आगे है — समृद्धि महामार्ग पूरा खुला; नवी मुंबई हवाई अड्डा चरण-1 और मुंबई मेट्रो एक्वा लाइन का उद्घाटन।",
    "2024 को झुकाने वाले कल्याण और कृषि वचन धीमे हैं: लाडकी बहीण अभी ₹1,500 न कि ₹2,100, ऋण माफी समिति से मंत्रिमंडल तक, मराठवाड़ा जल ग्रिड कागज़ पर अधिक।",
    "समग्र प्रगति 64%। 2029 बचता है यदि 2026 वृद्धि, माफी और सिंचाई शुरूआत पर पूंजी लगाए — केवल उद्घाटन पर नहीं।",
  ],
  mr: [
    "2024 संकल्प पत्रावर महायुतीचे पहिले वर्ष दुहेरी चित्र आहे.",
    "पायाभूत सोयी पुढे — समृद्धी महामार्ग पूर्ण खुला; नवी मुंबई विमानतळ टप्पा-1 आणि मुंबई मेट्रो एक्वा लाईन उद्घाटन.",
    "2024 झुकवणाऱ्या कल्याण व शेती वचनांची गती कमी: लाडकी बहीण अजून ₹1,500 न की ₹2,100, कर्जमाफी समिती ते मंत्रिमंडळ, मराठवाडा जल ग्रिड कागदावर अधिक.",
    "एकूण प्रगती 64%. 2029 वाचतो जर 2026 वाढ, माफी आणि सिंचन सुरुवातीवर भांडवल टाकले — केवळ उद्घाटनांवर नाही.",
  ],
};

/** Reserved for when manifesto summary is generated from `MANIFESTO_AREAS` + live feeds. */
export function buildManifestoSummarySystemPrompt(): string {
  return [
    "You are Drishtikon-AI summarizing Maharashtra governance against the 2024 Sankalp Patra.",
    "Use only manifesto progress percentages and delivered/gaps facts supplied in the user message.",
    "Four short notebook bullets, no markdown; plain professional tone.",
    "Do not invent schemes or dates not in the facts block.",
  ].join(" ");
}

export function manifestoSummaryBulletsForLocale(locale: DeskLocale): readonly string[] {
  return MANIFESTO_SUMMARY_BULLETS[locale];
}