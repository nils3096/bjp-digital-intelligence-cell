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

const GUEST_HERO_CACHE = "v=20261213";

function guestHeroAsset(file: string): string {
  return deskAsset(`${file}?${GUEST_HERO_CACHE}`);
}

const HERO_SLIDES_EN: HeroSlide[] = [
  {
    src: guestHeroAsset("guest-hero-12-years-en.jpg"),
    alt: "12 years of transformation",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: guestHeroAsset("guest-hero-loksabha-en.jpg"),
    alt: "Our footprints · BJP-led NDA in 22 states",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: guestHeroAsset("guest-hero-atal-en.jpg"),
    alt: "Tribute to Shri Atal Bihari Vajpayee",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: guestHeroAsset("guest-hero-8-models-en.jpg"),
    alt: "Vote for India, vote for Modi — Vision of Modi with Brand India, Rainbow of India, and 8 Point Development Model",
    graphic: true,
    fit: "contain",
    frame: "standard",
  },
];

const HERO_SLIDES_HI: HeroSlide[] = [
  {
    src: guestHeroAsset("guest-hero-12-years-hi.jpg"),
    alt: "१२ वर्षों में ऐतिहासिक परिवर्तन",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: guestHeroAsset("guest-hero-loksabha-hi.jpg"),
    alt: "हमारे कदमों के निशान · भाजपा के नेतृत्व वाली एनडीए सरकार 22 राज्यों में",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: guestHeroAsset("guest-hero-atal-hi.jpg"),
    alt: "श्री अटल बिहारी वाजपेयी जी — श्रद्धांजलि",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: guestHeroAsset("guest-hero-8-models-hi.jpg"),
    alt: "भारत के लिए वोट, मोदी के लिए वोट — मोदी का विजन",
    graphic: true,
    fit: "contain",
    frame: "standard",
  },
];

const HERO_SLIDES_MR: HeroSlide[] = [
  {
    src: guestHeroAsset("guest-hero-12-years-mr.jpg"),
    alt: "१२ वर्षांतील ऐतिहासिक परिवर्तन",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: guestHeroAsset("guest-hero-loksabha-mr.jpg"),
    alt: "आपल्या विकासाचा ठसा · भाजपा-नेतृत्वाखालील एनडीए सरकार २२ राज्यांमध्ये",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: guestHeroAsset("guest-hero-atal-mr.jpg"),
    alt: "श्री अटल बिहारी वाजपेयी जी — श्रद्धांजली",
    graphic: true,
    fit: "contain",
    frame: "wide",
  },
  {
    src: guestHeroAsset("guest-hero-8-models-mr.jpg"),
    alt: "भारतासाठी मतदान, मोदींसाठी मतदान — मोदींचा दूरदर्शी संकल्प",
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