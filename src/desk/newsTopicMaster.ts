import type { DeskLocale } from "./i18n";

export type NewsMasterCategory = {
  id: number;
  label: Record<DeskLocale, string>;
  labelShort: Record<DeskLocale, string>;
  subline: Record<DeskLocale, string>;
  patterns: RegExp[];
};

/** BJP desk news topic master — 10 fixed high-level categories. */
export const NEWS_MASTER_CATEGORIES: NewsMasterCategory[] = [
  {
    id: 1,
    label: {
      en: "Politics, Governance & Electoral Affairs",
      hi: "राजनीति, शासन और चुनावी मामले",
      mr: "राजकारण, शासन आणि निवडणूक विषय",
    },
    labelShort: {
      en: "Politics & governance",
      hi: "राजनीति और शासन",
      mr: "राजकारण आणि शासन",
    },
    subline: {
      en: "Elections · Parliament · Delimitation · Constitution",
      hi: "चुनाव · संसद · परिसीमन · संविधान",
      mr: "निवडणुका · संसद · पुनर्बंधन · घटना",
    },
    patterns: [
      /\belection\b|लोकसभा|विधानसभा|चुनाव|निवडणूक|campaign|मतदान|वोट|poll\b|by-?election/i,
      /parliament|संसद|राज्यसभा|lok sabha|rajya sabha|legislature|विधान परिषद/i,
      /delimitation|परिसीमन|पुनर्बंधन|census|जनगणना|constitution|संविधान|घटना|electoral reform/i,
      /judiciary|सुप्रीम कोर्ट|high court|जज|judgment|verdict|ईडी|ed raids|cbi|enforcement directorate/i,
      /bjp|भाजप|congress|कांग्रेस|ncp|aap|party|सरकार|cabinet|minister|मंत्री|pm modi|मोदी|cm\b|मुख्यमंत्री|governor|राज्यपाल|mp\b|mla\b|speaker|विपक्ष|opposition/i,
      /governance|administration|शासन|policy\b|नीति|ordinance|अध्यादेश|bill passed|विधेयक/i,
    ],
  },
  {
    id: 2,
    label: {
      en: "Economy, Finance & Industry",
      hi: "अर्थव्यवस्था, वित्त और उद्योग",
      mr: "अर्थव्यवस्था, वित्त आणि उद्योग",
    },
    labelShort: {
      en: "Economy & industry",
      hi: "अर्थव्यवस्था और उद्योग",
      mr: "अर्थव्यवस्था आणि उद्योग",
    },
    subline: {
      en: "GDP · Budget · Banking · Manufacturing",
      hi: "जीडीपी · बजट · बैंकिंग · विनिर्माण",
      mr: "जीडीपी · अर्थसंकल्प · बँकिंग · उत्पादन",
    },
    patterns: [
      /gdp|inflation|मुद्रास्फीति|बजट|budget|fiscal|tax|gst|कर\b|finance ministry|वित्त/i,
      /rbi|reserve bank|banking|बैंक|loan|ब्याज|interest rate|sebi|stock|share|sensex|nifty|market cap/i,
      /msme|startup|unicorn|manufacturing|factory|plant|investment|fdi|make in india|production linked/i,
      /industry|उद्योग|economy|अर्थव्यवस्था|trade deficit|export|import|rupee|forex/i,
    ],
  },
  {
    id: 3,
    label: {
      en: "Education, Science & Technology",
      hi: "शिक्षा, विज्ञान और प्रौद्योगिकी",
      mr: "शिक्षण, विज्ञान आणि तंत्रज्ञान",
    },
    labelShort: {
      en: "Education & technology",
      hi: "शिक्षा और तकनीक",
      mr: "शिक्षण आणि तंत्रज्ञान",
    },
    subline: {
      en: "NEP · Digitalisation · AI · Research",
      hi: "नीति · डिजिटल · एआई · अनुसंधान",
      mr: "धोरण · डिजिटल · एआय · संशोधन",
    },
    patterns: [
      /education|school|college|university|शिक्षा|विद्यालय|विश्वविद्यालय|exam|jee|neet|cbse|nep\b/i,
      /scholarship|स्कॉलरशिप|teacher|शिक्षक|student|विद्यार्थी/i,
      /\bai\b|artificial intelligence|machine learning|cyber|digital india|upi\b|tech\b|technology|software|chip|semiconductor/i,
      /isro|space mission|rocket|satellite|research|वैज्ञानिक|science\b|विज्ञान/i,
    ],
  },
  {
    id: 4,
    label: {
      en: "Agriculture & Rural Development",
      hi: "कृषि और ग्रामीण विकास",
      mr: "कृषी आणि ग्रामीण विकास",
    },
    labelShort: {
      en: "Agriculture & rural",
      hi: "कृषि और ग्रामीण",
      mr: "कृषी आणि ग्रामीण",
    },
    subline: {
      en: "MSP · Farmers · Irrigation · Panchayati Raj",
      hi: "एमएसपी · किसान · सिंचाई · पंचायत",
      mr: "एमएसपी · शेतकरी · सिंचन · पंचायत",
    },
    patterns: [
      /farmer|किसान|शेतकरी|msp\b|crop|फसल|पीक|harvest|mandi|आपत्ति|agriculture|कृषि|कृषी/i,
      /farm law|irrigation|सिंचाई|सिंचन|panchayat|पंचायत|rural development|ग्रामीण|village|गांव|गाव/i,
      /kisan|protest.*farm|मोर्चा.*किसान/i,
    ],
  },
  {
    id: 5,
    label: {
      en: "Healthcare & Social Welfare",
      hi: "स्वास्थ्य और सामाजिक कल्याण",
      mr: "आरोग्य आणि सामाजिक कल्याण",
    },
    labelShort: {
      en: "Health & welfare",
      hi: "स्वास्थ्य और कल्याण",
      mr: "आरोग्य आणि कल्याण",
    },
    subline: {
      en: "Hospitals · Women · SC/ST · OBC Welfare",
      hi: "अस्पताल · महिला · अनुसूचित जाति/जनजाति · ओबीसी",
      mr: "रुग्णालय · महिला · अनुसूचित जाती · ओबीसी",
    },
    patterns: [
      /hospital|health|स्वास्थ्य|आरोग्य|doctor|चिकित्सक|medical|वैद्यक|ayushman|pmjay|vaccin|टीका|disease|बीमारी/i,
      /women empower|महिला|sc\/st|अनुसूचित|obc|ओबीसी|welfare scheme|social justice|कल्याण|pension|लाभार्थी/i,
      /anganwadi|mid.?day meal|nutrition|मातृत्व/i,
    ],
  },
  {
    id: 6,
    label: {
      en: "Infrastructure, Transport & Urban Development",
      hi: "अवसंरचना, परिवहन और शहरी विकास",
      mr: "पायाभूत सुविधा, वाहतूक आणि शहरी विकास",
    },
    labelShort: {
      en: "Infrastructure & cities",
      hi: "अवसंरचना और शहर",
      mr: "पायाभूत सोयी आणि शहरे",
    },
    subline: {
      en: "Roads · Railways · Metro · Smart Cities",
      hi: "सड़कें · रेल · मेट्रो · स्मार्ट सिटी",
      mr: "रस्ते · रेल्वे · मेट्रो · स्मार्ट सिटी",
    },
    patterns: [
      /highway|expressway|road|सड़क|रस्ता|bridge|पुल|वादळ|inaugurat.*project/i,
      /railway|train|रेल|मेट्रो|metro\b|airport|विमानतळ|port\b|logistics/i,
      /smart city|urban|शहरी|municipal|नगर|housing|पुणे|मुंबई|housing scheme|sanitation|swachh/i,
      /infrastructure|पायाभूत|vande bharat|bullet train/i,
    ],
  },
  {
    id: 7,
    label: {
      en: "Environment, Energy & Natural Resources",
      hi: "पर्यावरण, ऊर्जा और प्राकृतिक संसाधन",
      mr: "पर्यावरण, ऊर्जा आणि नैसर्गिक संसाधने",
    },
    labelShort: {
      en: "Environment & energy",
      hi: "पर्यावरण और ऊर्जा",
      mr: "पर्यावरण आणि ऊर्जा",
    },
    subline: {
      en: "Climate · Pollution · Solar · Water",
      hi: "जलवायु · प्रदूषण · सौर · जल",
      mr: "हवामान · प्रदूषण · सौर · पाणी",
    },
    patterns: [
      /climate|pollution|प्रदूषण|environment|पर्यावरण|forest|वन|wildlife/i,
      /solar|renewable|green energy|ऊर्जा|power|बिजली|electricity|coal|gas|oil|petroleum|water resource|जल/i,
      /cop\d|emission|carbon/i,
    ],
  },
  {
    id: 8,
    label: {
      en: "Defence, Security & Internal Affairs",
      hi: "रक्षा, सुरक्षा और आंतरिक मामले",
      mr: "संरक्षण, सुरक्षा आणि अंतर्गत व्यवहार",
    },
    labelShort: {
      en: "Defence & security",
      hi: "रक्षा और सुरक्षा",
      mr: "संरक्षण आणि सुरक्षा",
    },
    subline: {
      en: "Defence · Borders · Terrorism · Law & Order",
      hi: "रक्षा · सीमा · आतंक · कानून व्यवस्था",
      mr: "संरक्षण · सीमा · दहशत · कायदा आणि सुव्यवस्था",
    },
    patterns: [
      /army|navy|air force|defence|रक्षा|संरक्षण|border|सीमा|soldier|जवान|rafale|drone strike/i,
      /terror|आतंक|naxal|maoist|isis|militant|security forces|crpf|bsf/i,
      /police|पुलिस|crime|अपराध|arrest|गिरफ्तार|law and order|दंगा|riot|encounter/i,
    ],
  },
  {
    id: 9,
    label: {
      en: "Foreign Affairs & International Relations",
      hi: "विदेश मामले और अंतर्राष्ट्रीय संबंध",
      mr: "परराष्ट्र व्यवहार आणि आंतरराष्ट्रीय संबंध",
    },
    labelShort: {
      en: "Foreign affairs",
      hi: "विदेश मामले",
      mr: "परराष्ट्र व्यवहार",
    },
    subline: {
      en: "Diplomacy · Foreign Policy · Bilateral Relations",
      hi: "कूटनीति · विदेश नीति · द्विपक्षीय",
      mr: "राजनय · परराष्ट्र धोरण · द्विपक्षीय",
    },
    patterns: [
      /diplomat|embassy|bilateral|g20|un\b|united nations|foreign minister|विदेश/i,
      /modi.*visit|pm.*abroad|trade deal|sanction|pakistan|china.*border|us president|trump|putin/i,
      /international|वैश्विक|global summit|brics|sco\b/i,
    ],
  },
  {
    id: 10,
    label: {
      en: "Society, Culture, Sports & Youth",
      hi: "समाज, संस्कृति, खेल और युवा",
      mr: "समाज, संस्कृती, क्रीडा आणि युवा",
    },
    labelShort: {
      en: "Society, culture & sports",
      hi: "समाज, संस्कृति और खेल",
      mr: "समाज, संस्कृती आणि क्रीडा",
    },
    subline: {
      en: "Religion · Heritage · Sports · Youth",
      hi: "धर्म · विरासत · खेल · युवा",
      mr: "धर्म · वारसा · क्रीडा · युवा",
    },
    patterns: [
      /temple|mandir|मंदिर|religion|धर्म|festival|त्योहार|उत्सव|heritage|culture|संस्कृति|cultural/i,
      /cricket|sport|olympic|ipl|football|hockey|खेल|क्रीडा|tournament|youth|युवा|स्काउट/i,
      /film|bollywood|entertainment|celebrity|award ceremony/i,
    ],
  },
];

const BY_ID = new Map(NEWS_MASTER_CATEGORIES.map((c) => [c.id, c]));

export function masterCategory(id: number): NewsMasterCategory | undefined {
  return BY_ID.get(id);
}

export function masterLabel(id: number, locale: DeskLocale, short = false): string {
  const cat = BY_ID.get(id);
  if (!cat) return "";
  return short ? cat.labelShort[locale] : cat.label[locale];
}

export function masterSubline(id: number, locale: DeskLocale): string {
  return BY_ID.get(id)?.subline[locale] ?? "";
}

/** Regex fallback: pick best-scoring master category (1–10). */
export function classifyHeadlineToCategory(headline: string, source = ""): number {
  const blob = `${headline} ${source}`;
  let bestId = 1;
  let bestScore = 0;
  for (const cat of NEWS_MASTER_CATEGORIES) {
    let score = 0;
    for (const p of cat.patterns) {
      if (p.test(blob)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = cat.id;
    }
  }
  return bestId;
}

export function masterCategoriesForPrompt(): { id: number; title: string; includes: string }[] {
  return NEWS_MASTER_CATEGORIES.map((c) => ({
    id: c.id,
    title: c.label.en,
    includes: c.subline.en.replace(/·/g, ","),
  }));
}