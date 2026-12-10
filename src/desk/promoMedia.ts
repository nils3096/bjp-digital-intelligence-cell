import type { DeskBundle } from "./i18n";
import { deskAsset } from "./siteUrl";
import type { DeskLocale } from "./i18n/types";

export type HeroSlide = {
  src: string;
  alt: string;
  caption?: string;
  graphic?: boolean;
  /** Use contain for wide charts/infographics so labels are not cropped. */
  fit?: "cover" | "contain";
  /** Match slide frame to asset (panoramic 7:2 vs standard 16:9). */
  frame?: "wide" | "standard";
};

export type MatterStory = {
  id: string;
  img: string;
  title: string;
  page: number;
  more: string;
  caseIndex?: number;
  href?: string;
  date?: string;
  source?: string;
};

export type BreakingItem = {
  id: string;
  line: string;
  caseIndex?: number;
  page: number;
  href?: string;
  date?: string;
  source?: string;
  headline?: string;
};

export type LivePromo = {
  breaking?: BreakingItem[];
  stories?: MatterStory[];
};

const HERO_SLIDES_EN: HeroSlide[] = [
  {
    src: deskAsset("years-of-transformation-wide.jpg"),
    alt: "12 years of transformation",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: deskAsset("nda-footprints-wide.jpg"),
    alt: "Our footprints · NDA in 22 states",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: deskAsset("atal-tribute-wide.jpg"),
    alt: "Tribute to Atal Bihari Vajpayee",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: deskAsset("rise-of-bjp-infographic.jpg"),
    alt: "The rise of the BJP — Lok Sabha seat distribution since independence",
    graphic: true,
    fit: "contain",
    frame: "standard",
  },
  {
    src: deskAsset("modi-shah-vision-poster.jpg"),
    alt: "Vote for India, vote for Modi — Vision of Modi with Brand India, Rainbow of India, and 8 Point Development Model",
    graphic: true,
    fit: "contain",
    frame: "standard",
  },
];

const HERO_SLIDES_HI: HeroSlide[] = [
  {
    src: deskAsset("years-of-transformation-wide.jpg"),
    alt: "१२ वर्षों का परिवर्तन",
    graphic: true,
    fit: "contain",
    frame: "wide",
    caption: "गुणोत्तर विकास · शासन और जनकल्याण",
  },
  {
    src: deskAsset("nda-footprints-wide.jpg"),
    alt: "एनडीए · २२ राज्यों में उपस्थिति",
    graphic: true,
    frame: "wide",
    caption: "राष्ट्रव्यापी जनसंपर्क और संगठन",
  },
  {
    src: deskAsset("atal-tribute-wide.jpg"),
    alt: "अटल बिहारी वाजपयी — श्रद्धांजलि",
    graphic: true,
    frame: "wide",
    caption: "हर कार्यकर्ता के प्रेरणास्रोत, देश के प्रिय नेता",
  },
  {
    src: deskAsset("rise-of-bjp-infographic.jpg"),
    alt: "भाजप का उदय — स्वतंत्रता के बाद लोकसभा सीट वितरण",
    graphic: true,
    fit: "contain",
    frame: "standard",
  },
  {
    src: deskAsset("modi-shah-vision-poster.jpg"),
    alt: "भारत के लिए वोट, मोदी के लिए वोट — मोदी की दृष्टि, ब्रांड इंडिया और विकास मॉडल",
    graphic: true,
    fit: "contain",
    frame: "standard",
  },
];

const HERO_SLIDES_MR: HeroSlide[] = [
  {
    src: deskAsset("years-of-transformation-wide.jpg"),
    alt: "१२ वर्षांचे परिवर्तन",
    graphic: true,
    fit: "contain",
    frame: "wide",
    caption: "गुणोत्तर विकास · शासन आणि जनकल्याण",
  },
  {
    src: deskAsset("nda-footprints-wide.jpg"),
    alt: "एनडीए · २२ राज्यांमध्ये उपस्थिती",
    graphic: true,
    frame: "wide",
    caption: "राष्ट्रव्यापी जनसंपर्क आणि संघटना",
  },
  {
    src: deskAsset("atal-tribute-wide.jpg"),
    alt: "अटल बिहारी वाजपेयी — श्रद्धांजली",
    graphic: true,
    frame: "wide",
    caption: "प्रत्येक कार्यकर्त्याचा प्रेरणास्रोत, देशाचे प्रिय नेते",
  },
  {
    src: deskAsset("rise-of-bjp-infographic.jpg"),
    alt: "भाजपचा उदय — स्वातंत्र्यानंतर लोकसभा जागा वितरण",
    graphic: true,
    fit: "contain",
    frame: "standard",
  },
  {
    src: deskAsset("modi-shah-vision-poster.jpg"),
    alt: "भारतासाठी मत, मोदींसाठी मत — मोदींची दृष्टी, ब्रँड इंडिया आणि विकास मॉडेल",
    graphic: true,
    fit: "contain",
    frame: "standard",
  },
];

export const HERO_SLIDES = HERO_SLIDES_EN;

export function heroSlidesFor(locale: DeskLocale): HeroSlide[] {
  if (locale === "hi") return HERO_SLIDES_HI;
  if (locale === "mr") return HERO_SLIDES_MR;
  return HERO_SLIDES_EN;
}

const STORY_IMAGES = [
  deskAsset("highway-interchange.jpg"),
  deskAsset("years-of-transformation.jpg"),
  deskAsset("nda-footprints.jpg"),
  deskAsset("atal-tribute.jpg"),
  deskAsset("years-of-transformation-wide.jpg"),
  deskAsset("highway-interchange.jpg"),
] as const;

export function getPromoCopy(bundle: DeskBundle, live?: LivePromo | null) {
  const b = bundle;
  const waiting: BreakingItem[] = [{ id: "wait", line: b.view.feedWaiting, page: 0 }];
  const breaking = live?.breaking?.length ? live.breaking : waiting;
  const stories = live?.stories?.length ? live.stories : [];

  return {
    breakingLabel: b.htmlLang === "mr" ? "ताजी बातमी" : b.htmlLang === "hi" ? "ब्रेकिंग" : "Breaking",
    breaking,
    stories,
    heroMetric: 74,
    heroMetricLabel:
      b.htmlLang === "mr"
        ? "चर्चेतील वाटा"
        : b.htmlLang === "hi"
          ? "चर्चा में हिस्सा"
          : "Share of discussion",
  };
}

export function storyDetail(bundle: DeskBundle, story: MatterStory | BreakingItem): {
  title: string;
  img: string;
  body: string;
  place?: string;
  date?: string;
  page: number;
  caseIndex?: number;
  href?: string;
} {
  const href = "href" in story ? story.href : undefined;
  const date = "date" in story ? story.date : undefined;
  const source = "source" in story ? story.source : undefined;
  const img =
    "caseIndex" in story && story.caseIndex != null
      ? STORY_IMAGES[story.caseIndex] ?? STORY_IMAGES[0]
      : "img" in story
        ? story.img
        : "";

  if (story.caseIndex != null && !href) {
    const c = bundle.cases[story.caseIndex]!;
    return {
      title: c.head,
      img,
      body: `${c.summary}\n\n${c.next}`,
      place: c.place,
      date: c.date,
      page: story.page,
      caseIndex: story.caseIndex,
    };
  }

  const title = "title" in story ? story.title : story.line;
  return {
    title,
    img,
    body: href ? bundle.view.newsOpenBody : bundle.view.feedWaiting,
    place: source,
    date,
    page: story.page,
    href,
  };
}