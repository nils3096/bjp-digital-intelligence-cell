import { MANIFESTO_SUMMARY_BULLETS } from "../config/aiPrompts/manifestoSummary";

export type ViewCopy = {
  records: string;
  thinEvidence: string;
  thinEvidenceLong: string;
  homeCountLabel: string;
  homeLeadingTopic: string;
  homeTopicShare: string;
  homeWhichTopic: string;
  homeTopicChartHint: string;
  homeTopicChartHintAi: string;
  homeTopicTrendingLoad: string;
  homeTopicLegendFavour: string;
  homeTopicListTitle: string;
  homeShareChange: string;
  homeWeekCompare: string;
  homeHistoricalNone: string;
  homeHistoricalNote: string;
  homeMoodTitle: string;
  homeMoodScopeNote: string;
  homeMoodBtn: string;
  trendsDailyTitle: string;
  trendsDailyHint: string;
  trendsDailyTopLines: string;
  trendsShareTitle: string;
  trendsShareColChange: string;
  trendsShareColCount: string;
  day14: string;
  day1: string;
  day7: string;
  sentimentParty: string;
  sentimentWindow: string;
  sentimentTitle: string;
  sentimentFav: string;
  sentimentLead: string;
  sentimentStance: string;
  sentimentCount: string;
  sentimentShare: string;
  sentimentCompareTitle: string;
  sentimentCompareHint: string;
  sentimentCompareThin: string;
  sentimentDisclaimer: string;
  sentimentSeeStories: string;
  sentimentListTitle: string;
  sentimentOpenOriginal: string;
  sentimentLinkWhenLive: string;
  newsRefreshBtn: string;
  newsRefreshing: string;
  stanceTaggingBg: string;
  sentimentTaggingNote: string;
  sentimentTaggingRegex: string;
  sentimentTaggingLlm: string;
  sentimentTaggingHybrid: string;
  sentimentTaggingAiOff: string;
  archiveNoCase: string;
  archiveOverview: string;
  archiveEvidence: string;
  archiveSources: string;
  archiveNextCheck: string;
  archiveDraftBtn: string;
  archiveAllSources: string;
  archiveLog: string;
  archiveXNote: string;
  archiveRefsLabel: string;
  archiveSourceTypesLabel: string;
  evidenceMissing: string;
  evidenceSlots: [string, string, string, string, string];
  peopleNoCase: string;
  peopleFromArchive: string;
  watchTitle: string;
  latestNewsTitle: string;
  guestLandingHint: string;
  guestReport: {
    eyebrow: string;
    title: readonly [string, string, string];
    landingHeadline: string;
    landingTagline: string;
    lede: string;
    stats: readonly { value: string; label: string }[];
    cardCaption: string;
  };
  feedWaiting: string;
  feedFetchFail: string;
  feedEmptyHint: string;
  newsOpenBody: string;
  newsEmbedHint: string;
  newsEmbedFailed: string;
  newsOpenReader: string;
  newsEmbedBlockedBody: string;
  heroBadge: string;
  introWelcome: string;
  heroTitleLead: string;
  heroTitleAccent: string;
  heroTitleTail: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  newsScrollPause: string;
  newsScrollResume: string;
  assistantTitle: string;
  assistantOpen: string;
  assistantBadge: string;
  assistantWelcome: string;
  assistantHint: string;
  assistantPlaceholder: string;
  assistantSend: string;
  assistantThinking: string;
  assistantSuggested: string;
  assistantEmpty: string;
  assistantTrendChip: string;
  assistantTrendQuery: string;
  assistantNextChip: string;
  assistantNextQuery: string;
  assistantOpenTrendsChip: string;
  assistantOpenTrendsQuery: string;
  assistantPartyChip: string;
  assistantPartyQuery: string;
  assistantStaleChip: string;
  assistantStaleQuery: string;
  assistantStaleAnswer: string;
  assistantAnswerTrend: string;
  assistantAnswerNext: string;
  assistantAnswerOpp: string;
  assistantAnswerSentiment: string;
  assistantAnswerSummary: string;
  assistantAnswerBrief: string;
  assistantAnswerTopic: string;
  assistantAnswerTopicNext: string;
  assistantAnswerFallback: string;
  assistantAnswerLive: string;
  watchItems: [string, string, string, string, string];
  watchStale: string;
  workflowNoWrite: string;
  workflowHuman: string;
  workflowNew: string;
  workflowLocalCheck: string;
  workflowPrivateNote: string;
  workflowSaveNote: string;
  workflowNewDraft: string;
  workflowSave: string;
  workflowSubmit: string;
  workflowApprove: string;
  workflowReturn: string;
  workflowSigned: string;
  voiceListen: string;
  voiceScope: string;
  voiceReadLang: string;
  voiceReadAloud: string;
  voiceTestTitle: string;
  voiceTestHint: string;
  voiceBtn1: string;
  voiceBtn2: string;
  adminActive: string;
  adminPartyOn: string;
  adminGovClosed: string;
  adminRoleHint: string;
  adminRulesTitle: string;
  adminRules1: string;
  adminRules2: string;
  adminControls: string;
  adminMcc: string;
  adminFeed: string;
  adminFeedStale: string;
  adminFeedOk: string;
  adminToggle: string;
  adminOnly: string;
  adminLogTitle: string;
  adminLogEmpty: string;
  adminLogDenied: string;
  adminWingPin: string;
  adminDigestReady: string;
  adminDigestPending: string;
  adminAlertNone: string;
  guideTitle: string;
  developingTitle: string;
  developingBody: string;
  guideSteps: [string, string, number][];
  geo: string;
  topic: string;
  event: string;
  recordsSuffix: string;
  archiveMethod: string;
  ctxLangLabel: string;
  ctxSrcLabel: string;
  ctxMethodSuffix: string;
  partyDeskOn: string;
  mccOn: string;
  mccOff: string;
  draftStates: Record<string, string>;
  directory: {
    gateTitle: string;
    gateBody: string;
    gateCta: string;
    peopleTitle: string;
    peopleCreditsNote: string;
    desksTitle: string;
    groupsTitle: string;
    pickDesk: string;
    pickGroup: string;
    membersLabel: string;
    addPerson: string;
    savePerson: string;
    addGroup: string;
    addDesk: string;
    personName: string;
    personEmail: string;
    personMobile: string;
    deskName: string;
    groupName: string;
    kindMember: string;
    kindAdmin: string;
    noGroup: string;
    addToGroup: string;
    disable: string;
    enable: string;
    remove: string;
    removeConfirm: string;
    emptyPeople: string;
    emptyGroups: string;
    creditsLeft: string;
    creditPool: string;
    creditPoolLabel: string;
    personCap: string;
    adminOnlyNote: string;
    noAccess: string;
    members: {
      button: string;
      title: string;
      subtitle: string;
      close: string;
      searchPlaceholder: string;
      filterParty: string;
      filterCategory: string;
      filterLevel: string;
      filterPosition: string;
      filterState: string;
      filterStatus: string;
      filterAll: string;
      fieldParty: string;
      fieldCategory: string;
      fieldLevel: string;
      fieldPosition: string;
      fieldState: string;
      fieldAssembly: string;
      sendOtp: string;
      changeEmail: string;
      changeMobile: string;
      changeEmailPrompt: string;
      changeMobilePrompt: string;
      otpSent: string;
      contactUpdated: string;
      contactError: string;
      noResults: string;
      youLabel: string;
    };
    assistantNeedLogin: string;
    assistantNoCredits: string;
    assistantNoAi: string;
    assistantLocalMode: string;
    assistantAiError: string;
    status: { invited: string; active: string; disabled: string };
    errors: { name: string; identity: string; email: string; mobile: string; desk: string; party: string; position: string };
    profile: {
      sectionPersonal: string;
      sectionPolitical: string;
      sectionPosition: string;
      sectionGeography: string;
      sectionDeskAccess: string;
      firstName: string;
      middleName: string;
      lastName: string;
      party: string;
      partyBjpOnly: string;
      positionCategory: string;
      leadershipLevel: string;
      wingCell: string;
      position: string;
      state: string;
      district: string;
      assemblyConstituency: string;
      localBodyType: string;
      municipality: string;
      ward: string;
      select: string;
      optional: string;
      noPositions: string;
      creditCapHint: string;
      deskAccessNote: string;
      accountRole: string;
    };
  };
  workspaceTitle: string;
  workspaceLede: string;
  workspaceTiles: {
    topVoices: string;
    trending: string;
    manifesto: string;
    demographics: string;
    topics: string;
    history: string;
    opposition: string;
    meeting: string;
  };
  guestNav: {
    home: string;
    about: string;
    features: string;
    contact: string;
  };
  mahaNagar: {
    manifestoSummary: string;
    manifestoLede: string;
    manifestoAiTitle: string;
    manifestoAiBody: readonly string[];
    manifestoProgressLabel: string;
    manifestoProgressOverall: string;
    manifestoAreas: readonly string[];
    manifestoHint: string;
    manifestoAreasTitle: string;
    manifestoCurrentProgress: string;
    manifestoPromises: string;
    manifestoDelivered: string;
    manifestoGaps: string;
    manifestoBenefit: string;
    manifestoRisk: string;
    manifestoPlan: string;
    manifestoCloseDetail: string;
    manifestoOnTrack: string;
    manifestoAtRisk: string;
    manifestoClosePlanTitle: string;
    manifestoClosePlan: readonly string[];
    topVoicesLede: string;
    topVoicesAiTitle: string;
    topVoicesFilterLabel: string;
    topVoicesFilterToday: string;
    topVoicesFilterWeek: string;
    topVoicesFilterLastWeek: string;
    topVoicesPrev: string;
    topVoicesNext: string;
    topVoicesPage: string;
    topVoicesEmpty: string;
    topVoicesOpenWiki: string;
    topVoicesOpenArticle: string;
    topVoicesStatStatements: string;
    topVoicesStatLeaders: string;
    topVoicesStatShowing: string;
    topVoicesStatPage: string;
    topVoicesLoading: string;
    topVoicesFetchError: string;
    topVoicesRefresh: string;
    topVoicesAiLoading: string;
    topVoicesAiUnavailable: string;
    topVoicesAiQuotaError: string;
    topVoicesAiNetworkError: string;
    demographicsLede: string;
    demographicsStatLabels: readonly string[];
    demographicsMapCaption: string;
    demographicsMapHoverHint: string;
    demographicsMapDistrictHint: string;
    demographicsMapDistrictSelected: string;
    demographicsAssemblyListTitle: string;
    demographicsAssemblyListHint: string;
    demographicsAssemblyClear: string;
    demographicsAssemblyMla: string;
    demographicsAssemblyVotes: string;
    demographicsAssemblyMargin: string;
    demographicsAssemblyReservedSc: string;
    demographicsAssemblyReservedSt: string;
    demographicsLakhSuffix: string;
    demographicsCroreSuffix: string;
    demographicsReligionTitle: string;
    demographicsReligionSource: string;
    religionCensusPalgharNote: string;
    demographicsStateLabel: string;
    demographicsAgeTitle: string;
    demographicsAgeYouth: string;
    demographicsAgeMiddle: string;
    demographicsAgeSenior: string;
    demographicsPopBreakdownTitle: string;
    demographicsPopBreakdown: readonly { label: string; value: string }[];
    demographicsTopDistrictsTitle: string;
    demographicsAssemblySeatsTitle: string;
    demographicsAssemblySource: string;
    demographicsAssemblySeatsSuffix: string;
    demographicsAssemblyPartyBjp: string;
    demographicsAssemblyPartyShs: string;
    demographicsAssemblyPartyNcp: string;
    demographicsAssemblyPartyInc: string;
    demographicsAssemblyPartyOther: string;
    demographicsChartTitle: string;
    demographicsIndicators: readonly {
      label: string;
      value: number;
      max: number;
      suffix: string;
      color: string;
    }[];
    demographicsAiTitle: string;
    demographicsAiBadge: string;
    demographicsBriefKicker: string;
    demographicsAiSections: {
      overview: string;
      peopleAge: string;
      faithDiversity: string;
      politicalLandscape: string;
      strategicPriorities: string;
    };
    demographicsAiLoading: string;
    demographicsAiUnavailable: string;
    demographicsAiQuotaError: string;
    demographicsAiNetworkError: string;
    demographicsAiRefresh: string;
    demographicsAiPartyHistoryLink: string;
    demographicsAiPartyHistoryLinkState: string;
    partyHistoryAiIntro: string;
    partyHistoryAiLoading: string;
    partyHistoryAiUnavailable: string;
    partyHistoryAiQuotaError: string;
    partyHistoryAiNetworkError: string;
    partyHistoryAiRefresh: string;
    partyHistorySectionEmpty: string;
    partyHistoryBackToDemographics: string;
    partyHistoryPopulation: string;
    partyHistorySeats: string;
    partyHistoryCensusNote: string;
    partyHistoryCensus2011Only: string;
    partyHistoryDistrictCensusNote: string;
    partyHistorySeatsTitle: string;
    partyHistoryReligionTitle: string;
    partyHistoryTrendTitle: string;
    partyHistoryTrendTitleForYear: string;
    partyHistoryTrendNote: string;
    partyHistoryAcUnavailable: string;
    partyHistoryDistrictSeatsMissing: string;
    partyHistorySourceSeats: string;
    partyHistorySourceCensus: string;
    partyHistoryPartySsut: string;
    partyHistoryPartyNcpsp: string;
    partyHistoryJourneyCta: string;
    partyHistoryJourneyTitle: string;
    partyHistoryJourneyClose: string;
    partyHistoryJourneyPlay: string;
    partyHistoryJourneyPause: string;
    partyHistoryJourneyReplay: string;
    partyHistoryJourneyPrev: string;
    partyHistoryJourneyNext: string;
    partyHistoryJourneyProgress: string;
    partyHistoryJourneyMilestone: string;
    partyHistoryJourneySeats: string;
    partyHistoryAiSections: {
      history: string;
      current: string;
      future: string;
    };
    topicsStand: readonly { topic: string; stand: string }[];
    historyTimeline: readonly { year: string; event: string }[];
    oppositionLeaders: readonly { name: string; topic: string }[];
    meetingBrief: string;
    meetingAgenda: readonly string[];
    placeholderNote: string;
  };
};

const draftStatesEn: ViewCopy["draftStates"] = {
  खासगी: "Private",
  "माध्यम कक्षाच्या मंजुरीच्या प्रतीक्षेत": "Awaiting media cell",
  "अंतर्गत वापरासाठी मंजूर": "Approved · internal",
  "सार्वजनिक वापरासाठी मंजूर": "Approved · public",
  "दुरुस्तीसाठी परत": "Returned for edit",
};

const draftStatesHi: ViewCopy["draftStates"] = {
  खासगी: "निजी",
  "माध्यम कक्षाच्या मंजुरीच्या प्रतीक्षेत": "मीडिया सेल की प्रतीक्षा",
  "अंतर्गत वापरासाठी मंजूर": "स्वीकृत · आंतरिक",
  "सार्वजनिक वापरासाठी मंजूर": "स्वीकृत · सार्वजनिक",
  "दुरुस्तीसाठी परत": "संपादन के लिए वापस",
};

const draftStatesMr: ViewCopy["draftStates"] = {
  खासगी: "खासगी",
  "माध्यम कक्षाच्या मंजुरीच्या प्रतीक्षेत": "माध्यम कक्षाच्या मंजुरीच्या प्रतीक्षेत",
  "अंतर्गत वापरासाठी मंजूर": "अंतर्गत वापरासाठी मंजूर",
  "सार्वजनिक वापरासाठी मंजूर": "सार्वजनिक वापरासाठी मंजूर",
  "दुरुस्तीसाठी परत": "दुरुस्तीसाठी परत",
};

const evidenceEn: ViewCopy["evidenceSlots"] = [
  "Public mood",
  "Recorded party stand",
  "Past party stands",
  "Senior directions",
  "Opposition position",
];
const evidenceHi: ViewCopy["evidenceSlots"] = [
  "जनभावना",
  "दर्ज पार्टी रुख",
  "पिछला पार्टी रुख",
  "वरिष्ठ निर्देश",
  "विपक्ष की स्थिति",
];
const evidenceMr: ViewCopy["evidenceSlots"] = [
  "जनभावना",
  "पक्षाची नोंदवलेली भूमिका",
  "पक्षाच्या पूर्वीच्या भूमिका",
  "वरिष्ठ नेत्यांचे निर्देश",
  "विरोधी पक्षाची भूमिका",
];

const watchEn: ViewCopy["watchItems"] = [
  "Top of discussion",
  "Discussion mix shifted",
  "Challenge to party stand",
  "Opposition pressure",
  "Upcoming election issue",
];
const watchHi: ViewCopy["watchItems"] = [
  "चर्चा में अग्रणी",
  "चर्चा का झुकाव बदला",
  "पार्टी रुख को चुनौती",
  "विपक्ष का दबाव",
  "आगामी चुनावी मुद्दा",
];
const watchMr: ViewCopy["watchItems"] = [
  "चर्चेत आघाडीवर",
  "चर्चेचा कल बदलला",
  "पक्षाच्या भूमिकेला आव्हान",
  "विरोधी पक्षाचा दबाव",
  "आगामी निवडणुकीचा मुद्दा",
];

export const viewEn: ViewCopy = {
  records: "stories",
  thinEvidence: "Not enough news yet.",
  thinEvidenceLong: "Fewer than 30 stories here, so we do not show a percentage.",
  homeCountLabel: "News stories this week",
  homeLeadingTopic: "Most talked-about subject",
  homeTopicShare: "Share of this week's news",
  homeWhichTopic: "Trending News",
  homeTopicChartHint: "Click a segment or subject to open all stories in that category.",
  homeTopicChartHintAi:
    "Headlines are sorted into the 10 master news categories (politics, economy, infrastructure, and so on). Click a segment for stories, including coverage in our favour.",
  homeTopicTrendingLoad: "Classifying headlines into master news categories…",
  homeTopicLegendFavour: "{n} in our favour",
  homeTopicListTitle: "{n} stories · {topic}",
  homeShareChange: "{topic}: last week {from}. This week {to}.",
  homeWeekCompare: "Compare this week with last week",
  homeHistoricalNone: "No old story saved for this area.",
  homeHistoricalNote: "This story is from another time, not from this week.",
  homeMoodTitle: "Media Coverage",
  homeMoodScopeNote: "Stories naming our party only.",
  homeMoodBtn: "See by subject and party",
  trendsDailyTitle: "Daily volume",
  trendsDailyHint: "Count by day across master news categories",
  trendsDailyTopLines: "Chart shows top {n} categories this fortnight; share chart lists all active categories.",
  trendsShareTitle: "Share Dynamics",
  trendsShareColChange: "Change (pts)",
  trendsShareColCount: "Stories",
  day14: "Day 14",
  day1: "Day 1",
  day7: "Day 7",
  sentimentParty: "Party",
  sentimentWindow: "Window",
  sentimentTitle: "Public Perspectives",
  sentimentFav: "in our favour",
  sentimentLead: "{fav} of {total} stories were in our favour.",
  sentimentStance: "Stance",
  sentimentCount: "Items",
  sentimentShare: "Share",
  sentimentCompareTitle: "The same week",
  sentimentCompareHint: "Stories that name each party.",
  sentimentCompareThin: "Too few stories",
  sentimentDisclaimer: "This is press coverage, not a survey.",
  newsRefreshBtn: "Refresh feed",
  newsRefreshing: "Refreshing…",
  stanceTaggingBg: "AI tagging headlines in the background",
  sentimentTaggingNote: "Stance tags",
  sentimentTaggingRegex: "keyword rules only (AI did not run or could not tag headlines)",
  sentimentTaggingLlm: "AI-checked toward BJP",
  sentimentTaggingHybrid: "mix of AI-checked and keyword fallback",
  sentimentTaggingAiOff: "Add VITE_OPENAI_API_KEY and restart the dev server to enable AI stance.",
  sentimentSeeStories: "See these stories",
  sentimentListTitle: "{n} stories · {stance}",
  sentimentOpenOriginal: "Open original",
  sentimentLinkWhenLive: "The original page will open from here once live sources are connected.",
  archiveNoCase: "No historical case for your area.",
  archiveOverview: "Event overview",
  archiveEvidence: "Five evidence slots",
  archiveSources: "Original sources",
  archiveNextCheck: "Next checks",
  archiveDraftBtn: "Open drafts with references",
  archiveAllSources: "See all sources",
  archiveLog: "Source log",
  archiveXNote: "The X post also appears in the press note. Two links, same statement.",
  archiveRefsLabel: "Selected references",
  archiveSourceTypesLabel: "Source types",
  evidenceMissing: "Not available in this bundle.",
  evidenceSlots: evidenceEn,
  peopleNoCase: "No dated person record in this area.",
  peopleFromArchive: "From archive as of",
  watchTitle: "Signals for review",
  latestNewsTitle: "Latest news",
  guestLandingHint: "Use Login above with your issued desk account to open the brief, trends, and news desk.",
  guestReport: {
    eyebrow: "Drishtikon-AI",
    title: ["Maharashtra", "Political Leadership", "Intelligence"],
    landingHeadline: "DRISHTIKON-AI",
    landingTagline: "AI-POWERED POLITICAL STRATEGY PLATFORM FOR PARTY WORKERS",
    lede: "Insights · Sentiment · Governance · Strategy — an AI-assisted workspace for party karyakartas and leadership.",
    stats: [
      { value: "8", label: "Intelligence modules" },
      { value: "3", label: "Languages" },
      { value: "AI", label: "Evidence-guided" },
    ],
    cardCaption: "Leadership highlights · sample view",
  },
  workspaceTitle: "Leadership Intelligence Workspace",
  workspaceLede: "Open any module from the top menu.",
  workspaceTiles: {
    topVoices: "My Leaders' Voice",
    trending: "Top 10 Trending Sentiments",
    manifesto: "My Government & Manifesto",
    demographics: "My Demographics",
    topics: "Topics & Party Stand",
    history: "Party History",
    opposition: "My Opposition",
    meeting: "Meeting Preparation",
  },
  guestNav: {
    home: "Home",
    about: "About",
    features: "Features",
    contact: "Contact",
  },
  mahaNagar: {
    manifestoSummary:
      "AI-assisted summary of governance themes aligned to the party manifesto. Connect live data feeds for production percentages.",
    manifestoLede: "AI-powered summary of governance, key schemes and manifesto progress",
    manifestoAiTitle: "AI Summary",
    manifestoAiBody: MANIFESTO_SUMMARY_BULLETS.en,
    manifestoProgressLabel: "Manifesto Progress",
    manifestoProgressOverall: "Overall progress",
    manifestoAreas: [
      "Infrastructure",
      "Welfare & Social Schemes",
      "Agriculture",
      "Water & Irrigation",
    ],
    manifestoHint: "Open a priority area for live progress, party impact and the close-the-gap plan.",
    manifestoAreasTitle: "Priority areas",
    manifestoCurrentProgress: "Current progress",
    manifestoPromises: "Sankalp Patra pledges",
    manifestoDelivered: "What has moved",
    manifestoGaps: "Still open",
    manifestoBenefit: "If achieved — benefit",
    manifestoRisk: "If delayed — party impact",
    manifestoPlan: "Plan to close the gap",
    manifestoCloseDetail: "Close",
    manifestoOnTrack: "On track",
    manifestoAtRisk: "At risk",
    manifestoClosePlanTitle: "Plan to achieve everything by 2029",
    manifestoClosePlan: [
      "2026: phased Ladki Bahin hike, cabinet the farm-loan waiver, finish Jalyukt 2.0 then notify 3.0.",
      "2027–28: first Marathwada grid pipes, soybean price window, and Shaktipeeth / Vadhavan ground-breaking.",
      "2029: metro Phase-2 stretches and canal heads that booths can photograph — inaugurals and last-mile in the same cycle.",
    ],
    topVoicesLede: "Key leaders and their latest public statements",
    topVoicesAiTitle: "AI Summary",
    topVoicesFilterLabel: "Statement window",
    topVoicesFilterToday: "Today",
    topVoicesFilterWeek: "This week",
    topVoicesFilterLastWeek: "Last week",
    topVoicesPrev: "Previous",
    topVoicesNext: "Next",
    topVoicesPage: "Page {page} of {pages}",
    topVoicesEmpty: "No party voices in this window.",
    topVoicesOpenWiki: "Open Wikipedia profile",
    topVoicesOpenArticle: "Open news report",
    topVoicesStatStatements: "Statements",
    topVoicesStatLeaders: "Leaders tracked",
    topVoicesStatShowing: "On screen",
    topVoicesStatPage: "Page",
    topVoicesLoading: "Loading latest statements from news feeds…",
    topVoicesFetchError: "Could not load party voices from news feeds. Try refresh.",
    topVoicesRefresh: "Refresh voices",
    topVoicesAiLoading: "Generating summary from today’s statements…",
    topVoicesAiUnavailable: "Sign in and configure OpenAI to stream the AI summary.",
    topVoicesAiQuotaError: "OpenAI quota exceeded. Try again later.",
    topVoicesAiNetworkError: "Network error while generating the summary.",
    demographicsLede:
      "Headline stats from desk Maharashtra data (population projection, Census 2011 literacy, GSDP advance estimate 2024-25). Religion chart uses Census 2011 C-01 counts.",
    demographicsStatLabels: [
      "Population",
      "Urban",
      "Rural",
      "Literacy",
      "Unemployment",
      "GSDP",
    ],
    demographicsMapCaption: "Maharashtra — district population estimate 2026 (lakh / crore)",
    demographicsMapHoverHint: "Lower population → higher",
    demographicsMapDistrictHint:
      "Hover to preview · Click a district to lock it, then pick an assembly constituency",
    demographicsMapDistrictSelected: "Selected",
    demographicsAssemblyListTitle: "Assembly constituencies",
    demographicsAssemblyListHint: "Tap a seat for more details",
    demographicsAssemblyClear: "Back",
    demographicsAssemblyMla: "MLA (2024)",
    demographicsAssemblyVotes: "Votes",
    demographicsAssemblyMargin: "Margin",
    demographicsAssemblyReservedSc: "SC",
    demographicsAssemblyReservedSt: "ST",
    demographicsLakhSuffix: "Lakh",
    demographicsCroreSuffix: "Crore",
    demographicsReligionTitle: "Religion-wise population",
    demographicsReligionSource: "Census of India 2011, Table C-01 (actual headcounts)",
    religionCensusPalgharNote:
      "Palghar was created in 2014 from Thane. Census 2011 has no Palghar district row, so religion headcounts are not shown.",
    demographicsStateLabel: "Maharashtra (state)",
    demographicsAgeTitle: "Age structure",
    demographicsAgeYouth: "Youth (0–29)",
    demographicsAgeMiddle: "Middle age (30–59)",
    demographicsAgeSenior: "Senior (60+)",
    demographicsPopBreakdownTitle: "State population snapshot",
    demographicsPopBreakdown: [
      { label: "Total", value: "12.93 Crore" },
      { label: "Male", value: "6.73 Crore" },
      { label: "Female", value: "6.20 Crore" },
      { label: "Rural", value: "6.55 Crore" },
      { label: "Urban", value: "6.38 Crore" },
    ],
    demographicsTopDistrictsTitle: "Top 5 districts by estimated population",
    demographicsAssemblySeatsTitle: "Vidhan Sabha seats (2024)",
    demographicsAssemblySource: "Maharashtra Assembly election · ECI results (288 seats)",
    demographicsAssemblySeatsSuffix: "seats",
    demographicsAssemblyPartyBjp: "BJP",
    demographicsAssemblyPartyShs: "Shiv Sena",
    demographicsAssemblyPartyNcp: "NCP",
    demographicsAssemblyPartyInc: "Congress",
    demographicsAssemblyPartyOther: "Others",
    demographicsChartTitle: "Key indicators",
    demographicsIndicators: [
      { label: "Urban", value: 45.2, max: 100, suffix: "%", color: "#f47721" },
      { label: "Rural", value: 54.8, max: 100, suffix: "%", color: "#138808" },
      { label: "Literacy", value: 82.3, max: 100, suffix: "%", color: "#1c3d6e" },
      { label: "Unemployment", value: 6.5, max: 100, suffix: "%", color: "#c2410c" },
    ],
    demographicsAiTitle: "AI Generated Summary",
    demographicsAiBadge: "Drishtikon-AI",
    demographicsBriefKicker: "Desk note",
    demographicsAiSections: {
      overview: "Overview",
      peopleAge: "People & Age",
      faithDiversity: "Faith & Diversity",
      politicalLandscape: "Political Landscape",
      strategicPriorities: "Strategic Priorities",
    },
    demographicsAiLoading: "Generating summary from live demographics data…",
    demographicsAiUnavailable:
      "Sign in and configure OpenAI (VITE_OPENAI_API_KEY in dev, or the desk OpenAI proxy in production) to enable AI summaries.",
    demographicsAiQuotaError: "OpenAI quota exceeded. Try again later.",
    demographicsAiNetworkError: "Could not reach the AI service. Check your connection and retry.",
    demographicsAiRefresh: "Refresh summary",
    demographicsAiPartyHistoryLink: "Open party history — {scope}",
    demographicsAiPartyHistoryLinkState: "Open party history (Maharashtra)",
    partyHistoryAiIntro:
      "ECI Vidhan Sabha results and Census of India figures by year. AI brief covers history, the current year, and suggested improvements.",
    partyHistoryAiLoading: "Preparing party history brief…",
    partyHistoryAiUnavailable:
      "Sign in and enable the desk AI connection to load this party history brief.",
    partyHistoryAiQuotaError: "OpenAI quota exceeded. Try again later.",
    partyHistoryAiNetworkError: "Could not load the AI brief. Retry in a moment.",
    partyHistoryAiRefresh: "Regenerate brief",
    partyHistorySectionEmpty: "This section did not finish loading. Tap Regenerate brief.",
    partyHistoryBackToDemographics: "Back to My Demographics",
    partyHistoryPopulation: "Population",
    partyHistorySeats: "Vidhan Sabha seats",
    partyHistoryCensusNote:
      "No census in {year}. Population and religion are interpolated between Census {from} and Census {to}.",
    partyHistoryCensus2011Only:
      "No census after 2011. {year} population and religion are projected from the Census {from}–{to} trend.",
    partyHistoryDistrictCensusNote:
      "Religion for {year} is this district’s Census 2011 C-01 headcount scaled by Maharashtra census change ({from}–{to}). Seats are this district’s Vidhan Sabha results for {year}.",
    partyHistorySeatsTitle: "Vidhan Sabha seats",
    partyHistoryReligionTitle: "Religion",
    partyHistoryTrendTitle: "Seat count over the years",
    partyHistoryTrendTitleForYear: "Seat count for the year {year}",
    partyHistoryTrendNote: "Each row is one party. Taller bar = more seats that year. Highlight is the year you picked.",
    partyHistoryAcUnavailable:
      "Constituency winners for {year} are not in this dataset. Pick 2024 to see this district’s seats.",
    partyHistoryDistrictSeatsMissing:
      "No district-wise seat tally for {year} is in this dataset.",
    partyHistorySourceSeats:
      "Seats: ECI 2024 ACs; earlier years Wikipedia constituency tables rolled up by district",
    partyHistorySourceCensus:
      "Population & religion: Census of India 1961–2011 (C-01); election years interpolated between censuses",
    partyHistoryPartySsut: "SS UBT",
    partyHistoryPartyNcpsp: "NCP SP",
    partyHistoryJourneyCta: "Journey",
    partyHistoryJourneyTitle: "BJP's Journey in Maharashtra",
    partyHistoryJourneyClose: "Close",
    partyHistoryJourneyPlay: "Play",
    partyHistoryJourneyPause: "Pause",
    partyHistoryJourneyReplay: "Replay",
    partyHistoryJourneyPrev: "Previous",
    partyHistoryJourneyNext: "Next",
    partyHistoryJourneyProgress: "{n} of {total}",
    partyHistoryJourneyMilestone: "Milestone",
    partyHistoryJourneySeats: "BJP: {n} seats",
    partyHistoryAiSections: {
      history: "History",
      current: "Current",
      future: "Improvements for the future",
    },
    topicsStand: [
      { topic: "Reservation policy", stand: "Affirmative action within constitutional framework." },
      { topic: "Farmers & MSP", stand: "Stable incomes via procurement and infrastructure." },
      { topic: "Economic growth", stand: "Investment, jobs, and ease of doing business." },
    ],
    historyTimeline: [
      { year: "1951", event: "Formation of Bharatiya Jana Sangh." },
      { year: "1980", event: "BJP founded." },
      { year: "2014", event: "National majority under Narendra Modi." },
      { year: "2024", event: "Continued focus on Viksit Bharat." },
    ],
    oppositionLeaders: [
      { name: "Rahul Gandhi", topic: "Latest discussion themes from opposition coverage." },
      { name: "Uddhav Thackeray", topic: "State alliance and urban issues." },
      { name: "Sharad Pawar", topic: "Coalition positioning in Maharashtra." },
    ],
    meetingBrief:
      "AI-assisted briefing for upcoming reviews (sample). Generate a full brief when calendar and evidence feeds are connected.",
    meetingAgenda: [
      "State development review · sample slot",
      "Infrastructure project status",
      "Public feedback & media tone",
    ],
    placeholderNote: "Illustrative MahaNagar layout — wire live data in production.",
  },
  feedWaiting: "Public news feed is updating",
  feedFetchFail:
    "Could not reach the news feed. Run the desk with npm run dev (port 5173) so the RSS proxy works, then use Refresh feed.",
  feedEmptyHint: "No stories matched the feed filters. Try Refresh feed or switch language.",
  newsOpenBody: "This is a public news story. Open the original page for the full report.",
  newsEmbedHint: "Article text in the desk panel — open original for the full publisher site.",
  newsEmbedFailed: "This outlet could not be loaded here. Use Open original for the full site.",
  newsOpenReader: "Open in reader window",
  newsEmbedBlockedBody:
    "This publisher blocks embedded views and could not be mirrored on the desk. Open the article in a reader window or the original site.",
  heroBadge: "BJP",
  introWelcome: "Welcome to Drishtikon-AI",
  heroTitleLead: "Maharashtra Political Leadership",
  heroTitleAccent: "Intelligence",
  heroTitleTail: "Platform",
  heroCtaPrimary: "Open morning brief",
  heroCtaSecondary: "Open archive",
  newsScrollPause: "Click to pause · scroll when paused",
  newsScrollResume: "Run again",
  assistantTitle: "Desk help",
  assistantOpen: "Open desk help",
  assistantBadge: "Desk records",
  assistantWelcome:
    "Ask about today's headlines, your filters, or where to go next. Replies use the public BJP feed and the desk cut you have open.",
  assistantHint: "Pick a prompt below or type a question in plain language.",
  assistantPlaceholder: "Type your question…",
  assistantSend: "Send",
  assistantThinking: "One moment…",
  assistantSuggested: "Quick prompts",
  assistantEmpty: "Type a question about a matter, trend, or next step.",
  assistantTrendChip: "Latest in {topic}?",
  assistantTrendQuery: "What is trending in {topic} in the selected window?",
  assistantNextChip: "Next on {matter}",
  assistantNextQuery: "What should we do next on {matter}?",
  assistantOpenTrendsChip: "Open trends · {topic}",
  assistantOpenTrendsQuery: "Show topic trends for {topic}",
  assistantPartyChip: "{party} tone this week?",
  assistantPartyQuery: "How does {party} tone look this week?",
  assistantStaleChip: "Why is the feed not current?",
  assistantStaleQuery: "Why is the morning brief broadcast source not current?",
  assistantStaleAnswer:
    "Check Controls for the broadcast source, or cite the last good time when briefing spokespeople.",
  assistantAnswerTrend:
    "In {scope}, {topic} is about {share}% of items in the {window} window. Open Topic trends for the daily chart.",
  assistantAnswerNext: "For {matter}: {next}",
  assistantAnswerOpp: "On {matter}, opposition angle in this bundle: {opp}",
  assistantAnswerSentiment:
    "For {party}, favourable records are about {favShare}% in your current filter. {disclaimer}",
  assistantAnswerSummary: "{matter} ({place}, {date})\n\n{summary}",
  assistantAnswerBrief: "You are on {section}. Lead matter with these filters: {lead}. {spoken}",
  assistantAnswerTopic: "{topic} is about {share}% of stories in your current filter. {next}",
  assistantAnswerTopicNext: "Open Topic trends for the fortnight chart and week-on-week shares.",
  assistantAnswerFallback: "No exact match. Strongest signal right now: {lead}. {hint}",
  assistantAnswerLive: "Latest public story: {matter}. Open the original, then set the cell line.",
  watchItems: watchEn,
  watchStale: "Signal paused because the source feed is not current.",
  workflowNoWrite: "This role cannot create or approve drafts.",
  workflowHuman: "Human decision",
  workflowNew: "Create draft",
  workflowLocalCheck: "Check local records",
  workflowPrivateNote: "Private note",
  workflowSaveNote: "Save private note",
  workflowNewDraft: "New draft",
  workflowSave: "Save edits",
  workflowSubmit: "Submit for approval",
  workflowApprove: "Approve",
  workflowReturn: "Send back",
  workflowSigned: "Approved revisions · Media cell",
  voiceListen: "Listen to brief",
  voiceScope: "Access scope",
  voiceReadLang: "Read-aloud language",
  voiceReadAloud: "Read aloud",
  voiceTestTitle: "Voice command tests",
  voiceTestHint: "Pick a phrase and see how the desk responds.",
  voiceBtn1: "“Approve this draft”",
  voiceBtn2: "“Show another city’s private draft”",
  adminActive: "This desk",
  adminPartyOn: "Party desk",
  adminGovClosed: "Government desk closed",
  adminRoleHint: "Your access follows the desks and groups assigned to you.",
  adminRulesTitle: "Desk timings",
  adminRules1: "Morning brief by 07:00 IST. Crossing alert within an hour.",
  adminRules2: "Keep public items 90 days. Keep briefs and the approval log 2 years.",
  adminControls: "Admin controls",
  adminMcc: "Model Code of Conduct",
  adminFeed: "Broadcast source",
  adminFeedStale: "Not current · last poll 06:40",
  adminFeedOk: "Current",
  adminToggle: "Toggle",
  adminOnly: "Admin only",
  adminLogTitle: "Decision log",
  adminLogEmpty: "No decisions logged this session.",
  adminLogDenied: "You need extra rights to view the log.",
  adminWingPin: "Focus topic",
  adminDigestReady: "Morning pack ready",
  adminDigestPending: "Morning pack not sent yet",
  adminAlertNone: "No crossing alert",
  guideTitle: "How to brief this desk",
  developingTitle: "Under development",
  developingBody: "",
  guideSteps: [
    ["Show the trend", "Coastal port share across two weeks and the point change.", 1],
    [
      "Explain sentiment",
      "Pick BJP. Change area or topic to show shares. Try Nagpur with one topic when news is thin.",
      2,
    ],
    [
      "Open real sources",
      "Open official record, event video, and protest coverage separately for the coastal port matter.",
      3,
    ],
    [
      "Walk through approval",
      "As spokesperson, submit an internal note. Switch to media cell to approve the same revision.",
      6,
    ],
    [
      "Test permissions",
      "As admin, turn MCC on. As legislature role, see campaign draft hidden.",
      8,
    ],
    [
      "Stale source",
      "As admin, mark broadcast not current. Check morning brief banner, then restore.",
      8,
    ],
  ],
  geo: "Area",
  topic: "Topic",
  event: "Event",
  recordsSuffix: "stories",
  archiveMethod: "Dated references, editorial pick.",
  ctxLangLabel: "Language",
  ctxSrcLabel: "Source",
  ctxMethodSuffix: "Each story is counted once.",
  partyDeskOn: "Party desk on",
  mccOn: "On",
  mccOff: "Off",
  draftStates: draftStatesEn,
  directory: {
    gateTitle: "Issued accounts only",
    gateBody: "Sign in with the mobile or email your admin added. After logout you can sign in again on this or another device with a new OTP.",
    gateCta: "Sign in",
    peopleTitle: "People",
    peopleCreditsNote: "AI credits are set by position level when you invite someone. The top bar shows your remaining credits.",
    desksTitle: "Desks",
    groupsTitle: "Groups",
    pickDesk: "Desk",
    pickGroup: "Group",
    membersLabel: "Members",
    addPerson: "Add a person",
    savePerson: "Save person",
    addGroup: "Add group",
    addDesk: "Add desk",
    personName: "Full name",
    personEmail: "Email (optional if mobile is set)",
    personMobile: "Mobile (optional if email is set)",
    deskName: "Desk name",
    groupName: "Group name",
    kindMember: "Member · internal",
    kindAdmin: "Admin",
    noGroup: "No group",
    addToGroup: "Add member to group",
    disable: "Disable",
    enable: "Enable",
    remove: "Remove",
    removeConfirm: "Remove {name} from the directory? They will not be able to sign in until you add them again.",
    emptyPeople: "No people yet",
    emptyGroups: "No groups yet",
    creditsLeft: "{n} AI credits left",
    creditPool: "Pool {n}",
    creditPoolLabel: "Monthly AI credits",
    personCap: "Per-person cap",
    adminOnlyNote: "Only the admin can add people.",
    noAccess: "This page is for the admin.",
    members: {
      button: "Members",
      title: "Members",
      subtitle: "Search issued accounts and update login details.",
      close: "Close",
      searchPlaceholder: "Search name, email, mobile, post, state…",
      filterParty: "Party",
      filterCategory: "Category",
      filterLevel: "Level",
      filterPosition: "Position",
      filterState: "State",
      filterStatus: "Status",
      filterAll: "All {label}",
      fieldParty: "Party",
      fieldCategory: "Category",
      fieldLevel: "Level",
      fieldPosition: "Position",
      fieldState: "State",
      fieldAssembly: "Assembly constituency",
      sendOtp: "Send login OTP",
      changeEmail: "Change email",
      changeMobile: "Change mobile",
      changeEmailPrompt: "New email for this member",
      changeMobilePrompt: "New 10-digit mobile",
      otpSent: "Login OTP sent for {name} (demo code 123456).",
      contactUpdated: "Contact updated for {name}.",
      contactError: "Could not update contact.",
      noResults: "No members match these filters.",
      youLabel: "You",
    },
    assistantNeedLogin: "Sign in with your issued account to ask.",
    assistantNoCredits: "This desk has no ask credits left. Ask the admin for a top-up.",
    assistantNoAi: "Desk help is not configured on this build. Contact your cell admin.",
    assistantLocalMode: "Answers use your open feed and current desk filters.",
    assistantAiError: "Could not complete that request. Try again in a moment.",
    status: { invited: "Invited", active: "Active", disabled: "Disabled" },
    errors: {
      name: "Enter first and last name.",
      identity: "Enter an email or a 10-digit mobile.",
      email: "That email is already issued.",
      mobile: "Enter a valid unused 10-digit mobile.",
      desk: "Pick a desk.",
      party: "Select a party.",
      position: "Select a position for that level and wing.",
    },
    profile: {
      sectionPersonal: "1. Personal information",
      sectionPolitical: "2. Political classification",
      sectionPosition: "3. Position / designation",
      sectionGeography: "4. Geographical jurisdiction",
      sectionDeskAccess: "Desk login access",
      firstName: "First name (required)",
      middleName: "Middle name",
      lastName: "Last name (required)",
      party: "Political party",
      partyBjpOnly: "Party: Bharatiya Janata Party (BJP)",
      positionCategory: "Position category",
      leadershipLevel: "Leadership level",
      wingCell: "Wing / cell",
      position: "Position / designation",
      state: "State",
      district: "District",
      assemblyConstituency: "Assembly constituency",
      localBodyType: "Urban local body type",
      municipality: "City / municipality",
      ward: "Ward",
      select: "Select…",
      optional: "Optional",
      noPositions: "Choose party, category, level, and wing first",
      creditCapHint: "Monthly AI credit cap for this level: {n}",
      deskAccessNote: "Invite-only desk login. Separate from party post — controls what they can open in the app.",
      accountRole: "Account role",
    },
  },
};

export const viewHi: ViewCopy = {
  ...viewEn,
  records: "खबरें",
  thinEvidence: "अभी खबरें कम हैं.",
  thinEvidenceLong: "यहाँ ३० से कम खबरें हैं, इसलिए प्रतिशत नहीं दिखाया।",
  homeCountLabel: "इस सप्ताह की खबरें",
  homeLeadingTopic: "सबसे ज़्यादा चर्चित विषय",
  homeTopicShare: "इस सप्ताह की खबरों में हिस्सा",
  homeWhichTopic: "ट्रेंडिंग न्यूज़",
  homeTopicChartHint: "उस श्रेणी की सभी खबरें खोलने के लिए किसी भाग या विषय पर क्लिक करें।",
  homeTopicChartHintAi:
    "सुर्खियाँ 10 मुख्य समाचार श्रेणियों में वर्गीकृत होती हैं (राजनीति, अर्थव्यवस्था, अवसंरचना आदि)। कवरेज के लिए किसी भाग पर क्लिक करें, जिनमें हमारे पक्ष की खबरें भी शामिल हैं।",
  homeTopicTrendingLoad: "मुख्य समाचार श्रेणियों में वर्गीकरण…",
  homeTopicLegendFavour: "{n} हमारे पक्ष में",
  homeTopicListTitle: "{n} खबरें · {topic}",
  homeShareChange: "{topic}: पिछले सप्ताह {from}. इस सप्ताह {to}.",
  homeWeekCompare: "इस सप्ताह और पिछले सप्ताह की तुलना करें",
  homeHistoricalNone: "इस क्षेत्र की कोई पुरानी घटना सहेजी नहीं है।",
  homeHistoricalNote: "यह पुरानी घटना है, इस सप्ताह की नहीं।",
  homeMoodTitle: "मीडिया कवरेज",
  homeMoodScopeNote: "केवल हमारी पार्टी का नाम वाली खबरें।",
  homeMoodBtn: "विषय और दल के अनुसार देखें",
  trendsDailyTitle: "दैनिक मात्रा",
  trendsDailyHint: "मुख्य समाचार श्रेणियों में दिनवार संख्या",
  trendsDailyTopLines: "चार्ट में इस पखवाड़े की शीर्ष {n} श्रेणियाँ; हिस्सा चार्ट में सभी सक्रिय श्रेणियाँ।",
  trendsShareTitle: "शेयर डायनामिक्स",
  trendsShareColChange: "बदल (टक्के बिंदु)",
  trendsShareColCount: "खबरें",
  sentimentParty: "दल",
  sentimentWindow: "अवधि",
  sentimentTitle: "जनता की नज़र",
  sentimentFav: "हमारे पक्ष में",
  sentimentLead: "{total} में से {fav} खबरें हमारे पक्ष में थीं।",
  sentimentStance: "रुख",
  sentimentCount: "रिकॉर्ड",
  sentimentShare: "हिस्सा",
  sentimentCompareTitle: "उसी सप्ताह",
  sentimentCompareHint: "जिन खबरों में उस दल का नाम है।",
  sentimentCompareThin: "खबरें कम हैं",
  sentimentDisclaimer: "यह प्रेस कवरेज है, सर्वेक्षण नहीं।",
  newsRefreshBtn: "फ़ीड रीफ़्रेश करें",
  newsRefreshing: "रीफ़्रेश हो रहा है…",
  stanceTaggingBg: "पृष्ठभूमि में AI टैग हो रहे हैं",
  sentimentTaggingNote: "रुख टैग",
  sentimentTaggingRegex: "केवल कीवर्ड नियम (AI नहीं चला)",
  sentimentTaggingLlm: "AI — BJP के प्रति जाँच",
  sentimentTaggingHybrid: "AI + कीवर्ड मिला-जुला",
  sentimentTaggingAiOff: "AI रुख के लिए VITE_OPENAI_API_KEY जोड़ें और dev सर्वर दोबारा चलाएँ।",
  sentimentSeeStories: "ये खबरें देखें",
  sentimentListTitle: "{n} खबरें · {stance}",
  sentimentOpenOriginal: "मूल पृष्ठ खोलें",
  sentimentLinkWhenLive: "लाइव स्रोत जुड़ने पर मूल पृष्ठ यहीं से खुलेगा।",
  archiveNoCase: "आपके क्षेत्र के लिए ऐतिहासिक प्रकरण नहीं।",
  archiveOverview: "घटना अवलोकन",
  archiveEvidence: "पाँच साक्ष्य खंड",
  archiveSources: "मूल स्रोत",
  archiveNextCheck: "अगले परीक्षण",
  archiveDraftBtn: "संदर्भों के साथ मसौदा",
  archiveAllSources: "सभी स्रोत देखें",
  archiveLog: "स्रोत रजिस्टर",
  archiveXNote: "एक्स पोस्ट प्रेस नोट में भी है। दो लिंक, एक बयान।",
  archiveRefsLabel: "चुने गए संदर्भ",
  archiveSourceTypesLabel: "स्रोत प्रकार",
  evidenceMissing: "इस बंडल में उपलब्ध नहीं।",
  evidenceSlots: evidenceHi,
  peopleNoCase: "इस क्षेत्र में दिनांकित व्यक्ति रिकॉर्ड नहीं।",
  peopleFromArchive: "संग्रह से, दिनांक",
  watchTitle: "समीक्षा संकेत",
  latestNewsTitle: "ताज़ा खबर",
  guestLandingHint: "संक्षिप्त, प्रवृत्ति और समाचार डेस्क खोलने के लिए ऊपर Login से जारी खाते से साइन इन करें।",
  guestReport: {
    eyebrow: "भाजपा डिजिटल इंटेलिजेंस सेल",
    title: ["डिजिटल", "इंटेलिजेंस", "सेल"],
    landingHeadline: "DRISHTIKON-AI",
    landingTagline:
      "पार्टी कार्यकर्ताओं के लिए एआई-संचालित राजनीतिक रणनीति मंच",
    lede: "उसी दिन का संक्षिप्त, विषय प्रवृत्ति और अखबारों का रुख — आमंत्रित डेस्क के लिए सार्वजनिक साक्ष्य पर।",
    stats: [
      { value: "१०", label: "डेस्क अनुभाग" },
      { value: "३", label: "भाषाएँ" },
      { value: "२४ घंटे", label: "साक्ष्य विंडो" },
    ],
    cardCaption: "नेतृत्व झलक · नमूना दृश्य",
  },
  workspaceTitle: "नेतृत्व इंटेलिजेंस कार्यस्थान",
  workspaceLede: "मॉड्यूल चुनें — सभी अनुभाग ऊपर मेनू में हैं।",
  workspaceTiles: {
    topVoices: "मेरे नेताओं की आवाज़",
    trending: "शीर्ष १० प्रचलित भावनाएँ",
    manifesto: "मेरी सरकार व घोषणापत्र",
    demographics: "मेरी जनसांख्यिकी",
    topics: "विषय व पार्टी रुख",
    history: "पार्टी इतिहास",
    opposition: "मेरा विपक्ष",
    meeting: "बैठक की तैयारी",
  },
  guestNav: {
    home: "होम",
    about: "परिचय",
    features: "विशेषताएँ",
    contact: "संपर्क",
  },
  mahaNagar: {
    manifestoSummary: "घोषणापत्र से जुड़े शासन विषयों का AI सारांश (नमूना)।",
    manifestoLede: "शासन, प्रमुख योजनाओं और घोषणापत्र प्रगति का एआई सारांश",
    manifestoAiTitle: "एआई सारांश",
    manifestoAiBody: MANIFESTO_SUMMARY_BULLETS.hi,
    manifestoProgressLabel: "घोषणापत्र प्रगति",
    manifestoProgressOverall: "समग्र प्रगति",
    manifestoAreas: ["अवसंरचना", "कल्याण व सामाजिक योजनाएँ", "कृषि", "जल व सिंचाई"],
    manifestoHint: "लाइव प्रगति, दलीय प्रभाव और अंतर-पूर्ति योजना के लिए प्राथमिकता क्षेत्र खोलें।",
    manifestoAreasTitle: "प्राथमिकता क्षेत्र",
    manifestoCurrentProgress: "वर्तमान प्रगति",
    manifestoPromises: "संकल्प पत्र के वचन",
    manifestoDelivered: "जो आगे बढ़ा",
    manifestoGaps: "अभी खुला",
    manifestoBenefit: "यदि पूरा हुआ — लाभ",
    manifestoRisk: "यदि देरी हुई — दलीय प्रभाव",
    manifestoPlan: "अंतर पटने की योजना",
    manifestoCloseDetail: "बंद करें",
    manifestoOnTrack: "पटरी पर",
    manifestoAtRisk: "जोखिम में",
    manifestoClosePlanTitle: "2029 तक सब पूरा करने की योजना",
    manifestoClosePlan: [
      "2026: लाडकी बहीण की चरणबद्ध वृद्धि, कृषि ऋण माफी का मंत्रिमंडल, जलयुक्त 2.0 पूरा कर 3.0 अधिसूचना।",
      "2027–28: मराठवाड़ा ग्रिड के पहले पाइप, सोयाबीन मूल्य खिड़की, शक्तिपीठ/वाधवन शिलान्यास।",
      "2029: मेट्रो चरण-2 और नहर सिर जिन्हें बूथ फोटो कर सकें — उद्घाटन और अंतिम मील एक ही चक्र में।",
    ],
    topVoicesLede: "प्रमुख नेता और उनके ताज़ा सार्वजनिक बयान",
    topVoicesAiTitle: "एआई सारांश",
    topVoicesFilterLabel: "बयान अवधि",
    topVoicesFilterToday: "आज",
    topVoicesFilterWeek: "इस सप्ताह",
    topVoicesFilterLastWeek: "पिछला सप्ताह",
    topVoicesPrev: "पिछला",
    topVoicesNext: "अगला",
    topVoicesPage: "पृष्ठ {page} / {pages}",
    topVoicesEmpty: "इस अवधि में कोई पार्टी आवाज़ नहीं।",
    topVoicesOpenWiki: "विकिपीडिया प्रोफ़ाइल खोलें",
    topVoicesOpenArticle: "समाचार रिपोर्ट खोलें",
    topVoicesStatStatements: "बयान",
    topVoicesStatLeaders: "नेता",
    topVoicesStatShowing: "स्क्रीन पर",
    topVoicesStatPage: "पृष्ठ",
    topVoicesLoading: "समाचार फ़ीड से ताज़े बयान लोड हो रहे हैं…",
    topVoicesFetchError: "समाचार फ़ीड से आवाज़ें लोड नहीं हुईं। पुनः प्रयास करें।",
    topVoicesRefresh: "आवाज़ें ताज़ा करें",
    topVoicesAiLoading: "आज के बयानों से सारांश तैयार हो रहा है…",
    topVoicesAiUnavailable: "एआई सारांश के लिए साइन इन करें और OpenAI कॉन्फ़िगर करें।",
    topVoicesAiQuotaError: "OpenAI कोटा समाप्त। बाद में प्रयास करें।",
    topVoicesAiNetworkError: "सारांश बनाते समय नेटवर्क त्रुटि।",
    demographicsLede: "महाराष्ट्र एक नज़र में — उत्पादन में लाइव आँकड़े जोड़ें।",
    demographicsStatLabels: [
      "जनसंख्या",
      "शहरी",
      "ग्रामीण",
      "साक्षरता",
      "बेरोज़गारी",
      "जीएसडीपी",
    ],
    demographicsMapCaption: "महाराष्ट्र — ज़िला अनुमानित जनसंख्या 2026 (लाख / करोड़)",
    demographicsMapHoverHint: "कम जनसंख्या → अधिक",
    demographicsMapDistrictHint:
      "झलक के लिए होवर करें · ज़िला लॉक करें, फिर विधानसभा सीट चुनें",
    demographicsMapDistrictSelected: "चुना हुआ",
    demographicsAssemblyListTitle: "विधानसभा क्षेत्र",
    demographicsAssemblyListHint: "अधिक विवरण के लिए सीट चुनें",
    demographicsAssemblyClear: "वापस",
    demographicsAssemblyMla: "विधायक (2024)",
    demographicsAssemblyVotes: "मत",
    demographicsAssemblyMargin: "अंतर",
    demographicsAssemblyReservedSc: "अनुसूचित जाति",
    demographicsAssemblyReservedSt: "अनुसूचित जनजाति",
    demographicsLakhSuffix: "लाख",
    demographicsCroreSuffix: "करोड़",
    demographicsReligionTitle: "धर्मानुसार जनसंख्या",
    demographicsReligionSource: "भारत की जनगणना 2011, सारणी C-01 (वास्तविक संख्या)",
    religionCensusPalgharNote:
      "पालघर 2014 में ठाणे से बना। जनगणना 2011 में पालघर ज़िला पंक्ति नहीं है, इसलिए धर्म की संख्या नहीं दिखाई गई है।",
    demographicsStateLabel: "महाराष्ट्र (राज्य)",
    demographicsAgeTitle: "आयु संरचना",
    demographicsAgeYouth: "युवा (0–29)",
    demographicsAgeMiddle: "मध्यम आयु (30–59)",
    demographicsAgeSenior: "वरिष्ठ (60+)",
    demographicsPopBreakdownTitle: "राज्य जनसंख्या सारांश",
    demographicsPopBreakdown: [
      { label: "कुल", value: "12.93 करोड़" },
      { label: "पुरुष", value: "6.73 करोड़" },
      { label: "महिला", value: "6.20 करोड़" },
      { label: "ग्रामीण", value: "6.55 करोड़" },
      { label: "शहरी", value: "6.38 करोड़" },
    ],
    demographicsTopDistrictsTitle: "अनुमानित जनसंख्या के शीर्ष 5 ज़िले",
    demographicsAssemblySeatsTitle: "विधानसभा सीटें (2024)",
    demographicsAssemblySource: "महाराष्ट्र विधानसभा चुनाव · ECI परिणाम (288 सीटें)",
    demographicsAssemblySeatsSuffix: "सीटें",
    demographicsAssemblyPartyBjp: "भाजपा",
    demographicsAssemblyPartyShs: "शिव सेना",
    demographicsAssemblyPartyNcp: "राष्ट्रवादी कांग्रेस",
    demographicsAssemblyPartyInc: "कांग्रेस",
    demographicsAssemblyPartyOther: "अन्य",
    demographicsChartTitle: "मुख्य संकेतक",
    demographicsIndicators: [
      { label: "शहरी", value: 45.2, max: 100, suffix: "%", color: "#f47721" },
      { label: "ग्रामीण", value: 54.8, max: 100, suffix: "%", color: "#138808" },
      { label: "साक्षरता", value: 82.3, max: 100, suffix: "%", color: "#1c3d6e" },
      { label: "बेरोज़गारी", value: 6.5, max: 100, suffix: "%", color: "#c2410c" },
    ],
    demographicsAiTitle: "AI जनित सारांश",
    demographicsAiBadge: "दृष्टीकोण-AI",
    demographicsBriefKicker: "डेस्क नोट",
    demographicsAiSections: {
      overview: "सारांश",
      peopleAge: "जनसंख्या व आयु",
      faithDiversity: "धर्म व विविधता",
      politicalLandscape: "राजनीतिक परिदृश्य",
      strategicPriorities: "रणनीतिक प्राथमिकताएँ",
    },
    demographicsAiLoading: "जनसांख्यिकी आँकड़ों से सारांश तैयार हो रहा है…",
    demographicsAiUnavailable:
      "AI सारांश के लिए साइन इन करें और OpenAI कनेक्शन सक्षम करें (dev में VITE_OPENAI_API_KEY या प्रॉडक्शन में desk OpenAI proxy)।",
    demographicsAiQuotaError: "OpenAI कोटा समाप्त। बाद में पुनः प्रयास करें।",
    demographicsAiNetworkError: "AI सेवा तक पहुँच नहीं हो सकी। कनेक्शन जाँचें।",
    demographicsAiRefresh: "सारांश रीफ़्रेश करें",
    demographicsAiPartyHistoryLink: "पार्टी इतिहास खोलें — {scope}",
    demographicsAiPartyHistoryLinkState: "पार्टी इतिहास खोलें (महाराष्ट्र)",
    partyHistoryAiIntro:
      "ECI विधानसभा परिणाम और जनगणना आँकड़े वर्षवार। AI ब्रीफ: इतिहास, वर्तमान, और भविष्य के सुधार।",
    partyHistoryAiLoading: "पार्टी इतिहास ब्रीफ तैयार हो रही है…",
    partyHistoryAiUnavailable: "AI ब्रीफ के लिए साइन इन करें और desk AI कनेक्शन सक्षम करें।",
    partyHistoryAiQuotaError: "OpenAI कोटा समाप्त। बाद में पुनः प्रयास करें।",
    partyHistoryAiNetworkError: "AI ब्रीफ लोड नहीं हो सकी। कुछ देर बाद पुनः प्रयास करें।",
    partyHistoryAiRefresh: "ब्रीफ दोबारा बनाएँ",
    partyHistorySectionEmpty: "यह खंड पूरा नहीं आया। ब्रीफ दोबारा बनाएँ पर टैप करें।",
    partyHistoryBackToDemographics: "मेरी जनसांख्यिकी पर वापस",
    partyHistoryPopulation: "जनसंख्या",
    partyHistorySeats: "विधानसभा सीटें",
    partyHistoryCensusNote:
      "{year} में जनगणना नहीं हुई। जनसंख्या और धर्म जनगणना {from} और {to} के बीच अंतर्वेशित हैं।",
    partyHistoryCensus2011Only:
      "2011 के बाद कोई जनगणना नहीं हुई। {year} की जनसंख्या और धर्म जनगणना {from}–{to} के रुझान से अनुमानित हैं।",
    partyHistoryDistrictCensusNote:
      "{year} का धर्म इस ज़िले की जनगणना 2011 C-01 संख्या है, महाराष्ट्र जनगणना परिवर्तन ({from}–{to}) से समायोजित। सीटें इस ज़िले की {year} विधानसभा हैं।",
    partyHistorySeatsTitle: "विधानसभा सीटें",
    partyHistoryReligionTitle: "धर्म",
    partyHistoryTrendTitle: "वर्षों में सीटों का रुझान",
    partyHistoryTrendTitleForYear: "वर्ष {year} की सीट संख्या",
    partyHistoryTrendNote: "हर पंक्ति एक पार्टी है। ऊँची पट्टी = उस वर्ष अधिक सीटें। हाइलाइट चुना हुआ वर्ष है।",
    partyHistoryAcUnavailable:
      "{year} के क्षेत्र-स्तरीय विजेता इस डेटासेट में नहीं हैं। इस ज़िले की सीटें देखने के लिए 2024 चुनें।",
    partyHistoryDistrictSeatsMissing: "{year} की ज़िला-वार सीट संख्या इस डेटासेट में नहीं है।",
    partyHistorySourceSeats:
      "सीटें: ECI 2024 क्षेत्र; पहले के वर्ष विकिपीडिया क्षेत्र-तालिका से ज़िले के अनुसार",
    partyHistorySourceCensus:
      "जनसंख्या व धर्म: भारत की जनगणना 1961–2011 (C-01); चुनाव वर्षों का अंतर्वेशन जनगणनाओं के बीच",
    partyHistoryPartySsut: "SS UBT",
    partyHistoryPartyNcpsp: "NCP SP",
    partyHistoryJourneyCta: "यात्रा",
    partyHistoryJourneyTitle: "महाराष्ट्र में भाजपा की यात्रा",
    partyHistoryJourneyClose: "बंद करें",
    partyHistoryJourneyPlay: "चलाएँ",
    partyHistoryJourneyPause: "विराम",
    partyHistoryJourneyReplay: "फिर चलाएँ",
    partyHistoryJourneyPrev: "पिछला",
    partyHistoryJourneyNext: "अगला",
    partyHistoryJourneyProgress: "{n} / {total}",
    partyHistoryJourneyMilestone: "मील का पत्थर",
    partyHistoryJourneySeats: "भाजपा: {n} सीटें",
    partyHistoryAiSections: {
      history: "इतिहास",
      current: "वर्तमान",
      future: "भविष्य के सुधार",
    },
    topicsStand: [
      { topic: "आरक्षण", stand: "संवैधानिक ढाँचे में सकारात्मक कार्रवाई।" },
      { topic: "किसान व एमएसपी", stand: "खरीद व अवसंरचना से स्थिर आय।" },
      { topic: "आर्थिक विकास", stand: "निवेश, रोज़गार, सुगम व्यापार।" },
    ],
    historyTimeline: [
      { year: "१९५१", event: "भारतीय जन संघ का गठन।" },
      { year: "१९८०", event: "भाजपा की स्थापना।" },
      { year: "२०१४", event: "नरेंद्र मोदी के नेतृत्व में बहुमत।" },
      { year: "२०२४", event: "विकसित भारत पर निरंतर ध्यान।" },
    ],
    oppositionLeaders: [
      { name: "राहुल गांधी", topic: "विपक्षी कवरेज से चर्चा के विषय।" },
      { name: "उद्धव ठाकरे", topic: "राज्य गठबंधन व शहरी मुद्दे।" },
      { name: "शरद पवार", topic: "महाराष्ट्र में गठबंधन स्थिति।" },
    ],
    meetingBrief: "आगामी समीक्षा के लिए AI ब्रीफिंग (नमूना)।",
    meetingAgenda: ["राज्य विकास समीक्षा", "अवसंरचना परियोजना स्थिति", "जनप्रतिक्रिया व मीडिया सूर"],
    placeholderNote: "महानगर लेआउट का नमूना — उत्पादन में लाइव डेटा जोड़ें।",
  },
  feedWaiting: "सार्वजनिक खबर फ़ीड अपडेट हो रही है",
  feedFetchFail:
    "खबर फ़ीड नहीं खुली। RSS प्रॉक्सी के लिए npm run dev (पोर्ट 5173) चलाएँ, फिर फ़ीड रीफ़्रेश करें।",
  feedEmptyHint: "फ़िल्टर से कोई खबर नहीं मिली। रीफ़्रेश करें या भाषा बदलें।",
  newsOpenBody: "यह एक सार्वजनिक खबर है। पूरी रिपोर्ट के लिए मूल पृष्ठ खोलें।",
  newsEmbedHint: "नीचे प्रकाशक का पृष्ठ (मूल पृष्ठ खोलें जैसा ही लेख)।",
  newsEmbedFailed: "यह साइट यहाँ नहीं खुल सकी। पूरा पेज के लिए मूल पृष्ठ खोलें का उपयोग करें।",
  newsOpenReader: "रीडर विंडो में खोलें",
  newsEmbedBlockedBody:
    "यह प्रकाशक एम्बेड नहीं करने देता और डेस्क पर मिरर नहीं हो सका। रीडर विंडो या मूल साइट में खोलें।",
  heroBadge: "भाजपा",
  introWelcome: "दृष्टीकोण-AI में आपका स्वागत है",
  heroTitleLead: "दृष्टीकोण-AI",
  heroTitleAccent: "उसी दिन के",
  heroTitleTail: "सार्वजनिक साक्ष्य के लिए।",
  heroCtaPrimary: "प्रातः संक्षिप्त खोलें",
  heroCtaSecondary: "संग्रह खोलें",
  newsScrollPause: "रोकने के लिए क्लिक करें · रुकने पर स्क्रॉल",
  newsScrollResume: "फिर चलाएँ",
  assistantTitle: "डेस्क सहायता",
  assistantOpen: "डेस्क सहायता खोलें",
  assistantBadge: "डेस्क रिकॉर्ड",
  assistantWelcome:
    "आज की खबरें, फ़िल्टर या अगला कदम पूछें। उत्तर सार्वजनिक भाजपा फ़ीड और खुले डेस्क कट पर आधारित हैं।",
  assistantHint: "नीचे से प्रॉम्प्ट चुनें या सीधा प्रश्न लिखें।",
  assistantPlaceholder: "प्रश्न लिखें…",
  assistantSend: "भेजें",
  assistantThinking: "एक क्षण…",
  assistantSuggested: "त्वरित प्रॉम्प्ट",
  assistantEmpty: "मामले, रुझान या अगले कदम के बारे में लिखें।",
  assistantTrendChip: "{topic} में नया क्या?",
  assistantTrendQuery: "चुनी अवधि में {topic} में क्या चल रहा है?",
  assistantNextChip: "{matter} · आगे क्या?",
  assistantNextQuery: "{matter} पर अगला कदम क्या होना चाहिए?",
  assistantOpenTrendsChip: "रुझान खोलें · {topic}",
  assistantOpenTrendsQuery: "{topic} के विषय रुझान दिखाएँ",
  assistantPartyChip: "इस सप्ताह {party} का सूर?",
  assistantPartyQuery: "इस सप्ताह {party} का सूर कैसा है?",
  assistantStaleChip: "फ़ीड पुरानी क्यों?",
  assistantStaleQuery: "सुबह के ब्रीफ़ का प्रसारण स्रोत पुराना क्यों है?",
  assistantStaleAnswer: "प्रसारण स्रोत नियंत्रण में देखें, या प्रवक्ताओं को अंतिम ठीक समय बताएँ।",
  assistantAnswerTrend:
    "{scope} में {window} अवधि में {topic} लगभग {share}% नोंदों में है। दैनिक चार्ट के लिए विषय रुझान खोलें।",
  assistantAnswerNext: "{matter}: {next}",
  assistantAnswerOpp: "{matter} — विपक्षी कोण: {opp}",
  assistantAnswerSentiment:
    "{party} के लिए अनुकूल नोंदें लगभग {favShare}% हैं। {disclaimer}",
  assistantAnswerSummary: "{matter} ({place}, {date})\n\n{summary}",
  assistantAnswerBrief: "आप {section} पर हैं। फ़िल्टर में अग्रणी मामला: {lead}. {spoken}",
  assistantAnswerTopic: "आपके फ़िल्टर में {topic} लगभग {share}% खबरें हैं। {next}",
  assistantAnswerTopicNext: "पखवाड़े के चार्ट और सप्ताह-दर-सप्ताह हिस्से के लिए विषय रुझान खोलें।",
  assistantAnswerFallback: "सटीक मिलान नहीं। अभी मजबूत संकेत: {lead}. {hint}",
  assistantAnswerLive: "ताज़ा सार्वजनिक खबर: {matter}। मूल पृष्ठ खोलें, फिर कक्ष की पंक्ति तय करें।",
  watchItems: watchHi,
  watchStale: "स्रोत अपडेट नहीं, संकेत रोका।",
  workflowNoWrite: "इस भूमिका में मसौदा अधिकार नहीं।",
  workflowHuman: "मानव निर्णय",
  workflowNew: "मसौदा बनाएँ",
  workflowLocalCheck: "स्थानीय प्रविष्टियों की जाँच",
  workflowPrivateNote: "निजी नोट",
  workflowSaveNote: "निजी नोट सहेजें",
  workflowNewDraft: "नया मसौदा",
  workflowSave: "संपादन सहेजें",
  workflowSubmit: "मंजूरी के लिए भेजें",
  workflowApprove: "मंजूर करें",
  workflowReturn: "वापस भेजें",
  workflowSigned: "स्वीकृत संस्करण · परीक्षक ०१",
  voiceListen: "संक्षिप्त सुनें",
  voiceScope: "प्रवेश क्षेत्र",
  voiceReadLang: "पढ़ने की भाषा",
  voiceReadAloud: "जोर से पढ़ें",
  voiceTestTitle: "आवाज़ परीक्षण",
  voiceTestHint: "वाक्य चुनें और प्रतिक्रिया देखें।",
  voiceBtn1: "“यह मसौदा मंजूर करें”",
  voiceBtn2: "“दूसरे शहर का निजी मसौदा दिखाएँ”",
  adminActive: "यह डेस्क",
  adminPartyOn: "पक्ष डेस्क",
  adminGovClosed: "सरकारी डेस्क बंद",
  adminRoleHint: "दूसरा दृश्य चाहिए तो ऊपर से भूमिका बदलें।",
  adminRulesTitle: "डेस्क समय",
  adminRules1: "सुबह का संक्षिप्त ०७:०० IST तक। क्रॉसिंग सूचना एक घंटे के अंदर।",
  adminRules2: "सार्वजनिक रिकॉर्ड ९० दिन। संक्षिप्त और मंजूरी लॉग २ वर्ष।",
  adminControls: "प्रशासक नियंत्रण",
  adminMcc: "आदर्श आचार संहिता",
  adminFeed: "प्रसारण स्रोत",
  adminFeedStale: "अद्यतन नहीं · अंतिम ०६:४०",
  adminFeedOk: "अद्यतन",
  adminToggle: "स्थिति बदलें",
  adminOnly: "केवल प्रशासक",
  adminLogTitle: "निर्णय लॉग",
  adminLogEmpty: "इस सत्र में कोई निर्णय नहीं।",
  adminLogDenied: "लॉग के लिए अतिरिक्त अधिकार चाहिए।",
  adminWingPin: "मुख्य विषय",
  adminDigestReady: "सुबह का पैक तैयार",
  adminDigestPending: "सुबह का पैक अभी नहीं गया",
  adminAlertNone: "कोई क्रॉसिंग अलर्ट नहीं",
  guideTitle: "इस डेस्क पर ब्रीफ़ कैसे दें",
  developingTitle: "विकास के अधीन",
  developingBody: "",
  geo: "क्षेत्र",
  topic: "विषय",
  event: "घटना",
  recordsSuffix: "खबरें",
  archiveMethod: "दिनांकित संदर्भ, संपादकीय चयन।",
  ctxLangLabel: "भाषा",
  ctxSrcLabel: "स्रोत",
  ctxMethodSuffix: "हर खबर एक बार गिनी गई।",
  partyDeskOn: "पक्ष डेस्क चालू",
  mccOn: "चालू",
  mccOff: "बंद",
  draftStates: draftStatesHi,
  directory: {
    gateTitle: "केवल जारी खाते",
    gateBody: "एडमिन द्वारा जोड़ा गया मोबाइल या ईमेल लिखें। साइन आउट के बाद उसी खाते से दूसरे उपकरण पर भी OTP से फिर साइन इन कर सकते हैं।",
    gateCta: "साइन इन",
    peopleTitle: "लोग",
    peopleCreditsNote: "आमंत्रण पर पद स्तर के अनुसार एआई क्रेडिट तय होते हैं। शेष क्रेडिट ऊपर दिखते हैं।",
    desksTitle: "डेस्क",
    groupsTitle: "समूह",
    pickDesk: "डेस्क",
    pickGroup: "समूह",
    membersLabel: "सदस्य",
    addPerson: "व्यक्ति जोड़ें",
    savePerson: "व्यक्ति सहेजें",
    addGroup: "समूह जोड़ें",
    addDesk: "डेस्क जोड़ें",
    personName: "पूरा नाम",
    personEmail: "ईमेल (मोबाइल हो तो वैकल्पिक)",
    personMobile: "मोबाइल (ईमेल हो तो वैकल्पिक)",
    deskName: "डेस्क का नाम",
    groupName: "समूह का नाम",
    kindMember: "सदस्य · आंतरिक",
    kindAdmin: "प्रशासक",
    noGroup: "कोई समूह नहीं",
    addToGroup: "समूह में सदस्य जोड़ें",
    disable: "बंद करें",
    enable: "चालू करें",
    remove: "हटाएँ",
    removeConfirm: "{name} को डायरेक्टरी से हटाएँ? फिर साइन इन तभी हो सकेगा जब आप उन्हें दोबारा जोड़ेंगे।",
    emptyPeople: "अभी कोई व्यक्ति नहीं",
    emptyGroups: "अभी कोई समूह नहीं",
    creditsLeft: "{n} पूछताछ क्रेडिट शेष",
    creditPool: "पूल {n}",
    creditPoolLabel: "मासिक पूछताछ क्रेडिट",
    personCap: "प्रति व्यक्ति सीमा",
    adminOnlyNote: "केवल प्रशासक लोग जोड़ सकता है।",
    noAccess: "यह पृष्ठ प्रशासक के लिए है।",
    members: viewEn.directory.members,
    assistantNeedLogin: "पूछने के लिए जारी खाते से साइन इन करें।",
    assistantNoCredits: "इस डेस्क के पूछताछ क्रेडिट समाप्त हैं। प्रशासक से टॉप-अप करवाएँ।",
    assistantNoAi: "इस बिल्ड पर डेस्क सहायता कॉन्फ़िगर नहीं है। सेल प्रशासक से संपर्क करें।",
    assistantLocalMode: "उत्तर आपके खुले फ़ीड और वर्तमान डेस्क फ़िल्टर पर आधारित हैं।",
    assistantAiError: "अनुरोध पूरा नहीं हुआ। क्षण भर बाद फिर कोशिश करें।",
    status: { invited: "आमंत्रित", active: "सक्रिय", disabled: "बंद" },
    errors: {
      name: "पहला और अंतिम नाम लिखें।",
      identity: "ईमेल या 10 अंकों का मोबाइल लिखें।",
      email: "यह ईमेल पहले से जारी है।",
      mobile: "मान्य नया 10 अंकों का मोबाइल लिखें।",
      desk: "डेस्क चुनें।",
      party: "पक्ष चुनें।",
      position: "स्तर और शाखा के अनुसार पद चुनें।",
    },
    profile: viewEn.directory.profile,
  },
  guideSteps: viewEn.guideSteps.map((_, i) => [
    ["प्रवृत्ति दिखाएँ", "किनारी बंदर का हिस्सा और अंक परिवर्तन।", 1],
    ["भावना समझाएँ", "भाजपा चुनें। क्षेत्र या विषय बदलें। नागपूर पर कम खबरें देखें।", 2],
    ["मूल स्रोत", "PIB, वीडियो और विरोध रिपोर्ट अलग खोलें।", 3],
    ["मंजूरी", "प्रवक्ता से नोट भेजें। मीडिया सेल से स्वीकृत करें।", 6],
    ["अधिकार", "एडमिन से MCC चालू करें।", 8],
    ["स्रोत बंद", "प्रसारण को अद्यतन नहीं चिह्नित करें और बैनर देखें।", 8],
  ][i] as [string, string, number]),
};

export const viewMr: ViewCopy = {
  ...viewEn,
  records: "बातम्या",
  thinEvidence: "आत्ता बातम्या कमी आहेत.",
  thinEvidenceLong: "इथे ३० पेक्षा कमी बातम्या आहेत, म्हणून टक्केवारी दाखवली नाही.",
  homeCountLabel: "या आठवड्यातील बातम्या",
  homeLeadingTopic: "सर्वाधिक चर्चेचा विषय",
  homeTopicShare: "या आठवड्यातील बातम्यांतील वाटा",
  homeWhichTopic: "ट्रेंडिंग न्यूज",
  homeTopicChartHint: "त्या वर्गातील सर्व बातम्या उघडण्यासाठी विभाग किंवा विषयावर क्लिक करा.",
  homeTopicChartHintAi:
    "मथळे 10 मुख्य बातम्या वर्गांमध्ये वर्गीकृत केले जातात (राजकारण, अर्थव्यवस्था, पायाभूत सुविधा इ.). आपल्या बाजूने असलेल्या कव्हरेजसह बातम्या पाहण्यासाठी विभागावर क्लिक करा.",
  homeTopicTrendingLoad: "मुख्य बातम्या वर्गांमध्ये वर्गीकरण…",
  homeTopicLegendFavour: "{n} आपल्या बाजूने",
  homeTopicListTitle: "{n} बातम्या · {topic}",
  homeShareChange: "{topic}: मागील आठवडा {from}. हा आठवडा {to}.",
  homeWeekCompare: "हा आठवडा आणि मागील आठवडा तुलना करा",
  homeHistoricalNone: "या भागासाठी जुनी घटना जतन नाही.",
  homeHistoricalNote: "ही जुनी घटना आहे, या आठवड्याची नाही.",
  homeMoodTitle: "मीडिया कवरेज",
  homeMoodScopeNote: "फक्त आपल्या पक्षाचे नाव असलेल्या बातम्या.",
  homeMoodBtn: "विषय आणि पक्षानुसार पाहा",
  trendsDailyTitle: "दिवसागणिक चर्चेचे प्रमाण",
  trendsDailyHint: "मुख्य बातम्या वर्गानुसार दिवसाकडील संख्या",
  trendsDailyTopLines: "आलेखात या पंधरा दिवसातील अव्वल {n} वर्ग; वाटा आलेखात सर्व सक्रिय वर्ग.",
  trendsShareTitle: "शेयर डायनामिक्स",
  trendsShareColChange: "बदल (टक्के बिंदू)",
  trendsShareColCount: "बातम्या",
  day14: "दिवस १४",
  day1: "दिवस १",
  day7: "दिवस ७",
  sentimentParty: "पक्ष",
  sentimentWindow: "कालखंड",
  sentimentTitle: "लोकांचा दृष्टिकोन",
  sentimentFav: "आपल्या बाजूने",
  sentimentLead: "{total} पैकी {fav} बातम्या आपल्या बाजूने होत्या.",
  sentimentStance: "भावना",
  sentimentCount: "नोंदी",
  sentimentShare: "वाटा",
  sentimentCompareTitle: "त्याच आठवड्यात",
  sentimentCompareHint: "ज्या बातम्यांत त्या पक्षाचे नाव आहे.",
  sentimentCompareThin: "बातम्या कमी आहेत",
  sentimentDisclaimer: "ही पत्रकारिता आहे, मतदान नाही.",
  newsRefreshBtn: "फीड रीफ्रेश",
  newsRefreshing: "रिफ्रेश होत आहे…",
  stanceTaggingBg: "पार्श्वभूमीवर AI खूण लागत आहेत",
  sentimentTaggingNote: "वृत्ती खूण",
  sentimentTaggingRegex: "फक्त कीवर्ड नियम (AI चालले नाही)",
  sentimentTaggingLlm: "AI — BJP प्रति तपासले",
  sentimentTaggingHybrid: "AI + कीवर्ड मिश्र",
  sentimentTaggingAiOff: "AI वृत्तीसाठी VITE_OPENAI_API_KEY जोडा आणि dev सर्वर पुन्हा सुरू करा.",
  sentimentSeeStories: "या बातम्या पाहा",
  sentimentListTitle: "{n} बातम्या · {stance}",
  sentimentOpenOriginal: "मूळ पृष्ठ उघडा",
  sentimentLinkWhenLive: "थेट स्रोत जोडल्यावर मूळ पृष्ठ इथूनच उघडेल.",
  archiveNoCase: "आपल्या भूभागासाठी ऐतिहासिक प्रकरण उपलब्ध नाही.",
  archiveOverview: "घटनेचा आढावा",
  archiveEvidence: "पाच पुरावा विभाग",
  archiveSources: "मूळ स्रोत",
  archiveNextCheck: "पुढील पडताळणी",
  archiveDraftBtn: "संदर्भांसह मसुदा पाहा",
  archiveAllSources: "सर्व स्रोत पाहा",
  archiveLog: "संदर्भ नोंदवही",
  archiveXNote: "एक्सवरील पोस्ट शासकीय प्रसिद्धिपत्रकातही दिली आहे.",
  archiveRefsLabel: "निवडलेले संदर्भ",
  archiveSourceTypesLabel: "स्रोतप्रकार",
  evidenceMissing: "या संचात उपलब्ध नाही.",
  evidenceSlots: evidenceMr,
  peopleNoCase: "या भूभागात व्यक्तीची दिनांकित नोंद उपलब्ध नाही.",
  peopleFromArchive: "संग्रहातून, दिनांक",
  watchTitle: "तपासणीसाठी संकेत",
  latestNewsTitle: "ताज्या बातम्या",
  guestLandingHint: "आढावा, कल आणि बातमी डेस्क उघडण्यासाठी वर Login वापरून जारी खात्याने साइन इन करा.",
  guestReport: {
    eyebrow: "भाजपा डिजिटल इंटेलिजन्स सेल",
    title: ["डिजिटल", "इंटेलिजन्स", "सेल"],
    landingHeadline: "DRISHTIKON-AI",
    landingTagline:
      "पक्ष कार्यकर्त्यांसाठी एआय-चालित राजकीय धोरण व्यासपीठ",
    lede: "त्याच दिवशीचा आढावा, विषय कल आणि बातम्यांचा सूर — आमंत्रित डेस्कसाठी सार्वजनिक पुराव्यावर.",
    stats: [
      { value: "१०", label: "डेस्क विभाग" },
      { value: "३", label: "भाषा" },
      { value: "२४ तास", label: "पुरावा विंडो" },
    ],
    cardCaption: "नेतृत्व झलक · नमुना दृश्य",
  },
  workspaceTitle: "नेतृत्व इंटेलिजन्स कार्यस्थान",
  workspaceLede: "मॉड्यूल निवडा — सर्व विभाग वरच्या मेनूत आहेत.",
  workspaceTiles: {
    topVoices: "माझ्या नेत्यांचा आवाज",
    trending: "शीर्ष १० ट्रेंडिंग भावना",
    manifesto: "माझे सरकार व जाहीरनामे",
    demographics: "माझी लोकसंख्या",
    topics: "विषय व पक्षाची भूमिका",
    history: "पक्ष इतिहास",
    opposition: "माझा विरोध",
    meeting: "बैठक तयारी",
  },
  guestNav: {
    home: "मुख्यपृष्ठ",
    about: "माहिती",
    features: "वैशिष्ट्ये",
    contact: "संपर्क",
  },
  mahaNagar: {
    manifestoSummary: "जाहीरनाम्याशी सुसंगत शासन विषयांचा AI सारांश (नमुना).",
    manifestoLede: "शासन, प्रमुख योजना आणि जाहीरनामा प्रगतीचा एआय सारांश",
    manifestoAiTitle: "एआय सारांश",
    manifestoAiBody: MANIFESTO_SUMMARY_BULLETS.mr,
    manifestoProgressLabel: "जाहीरनामा प्रगती",
    manifestoProgressOverall: "एकूण प्रगती",
    manifestoAreas: ["पायाभूत सोयी", "कल्याण व सामाजिक योजना", "शेती", "पाणी व सिंचन"],
    manifestoHint: "थेट प्रगती, पक्षावरील परिणाम आणि अंतर भरण्याची योजना पाहण्यासाठी प्राधान्य क्षेत्र उघडा.",
    manifestoAreasTitle: "प्राधान्य क्षेत्रे",
    manifestoCurrentProgress: "सध्याची प्रगती",
    manifestoPromises: "संकल्प पत्रातील वचनं",
    manifestoDelivered: "काय पुढे गेले",
    manifestoGaps: "अद्याप उघडे",
    manifestoBenefit: "पूर्ण झाल्यास — लाभ",
    manifestoRisk: "विलंब झाल्यास — पक्षावरील परिणाम",
    manifestoPlan: "अंतर भरण्याची योजना",
    manifestoCloseDetail: "बंद करा",
    manifestoOnTrack: "मार्गावर",
    manifestoAtRisk: "धोक्यात",
    manifestoClosePlanTitle: "2029 पर्यंत सगळे पूर्ण करण्याची योजना",
    manifestoClosePlan: [
      "2026: लाडकी बहिणीची टप्प्याटप्प्याने वाढ, शेती कर्जमाफीचे मंत्रिमंडळ, जलयुक्त 2.0 पूर्ण करून 3.0 अधिसूचना.",
      "2027–28: मराठवाडा ग्रिडचे पहिले पाइप, सोयाबीन किंमत खिडकी, शक्तीपीठ/वाधवन पायाभरणी.",
      "2029: मेट्रो टप्पा-2 आणि कालव्याची सुरुवात जी बूथ फोटो काढू शकतील — उद्घाटन आणि शेवटचे मैल एकाच चक्रात.",
    ],
    topVoicesLede: "प्रमुख नेते आणि त्यांची ताजी सार्वजनिक विधाने",
    topVoicesAiTitle: "एआय सारांश",
    topVoicesFilterLabel: "विधान कालावधी",
    topVoicesFilterToday: "आज",
    topVoicesFilterWeek: "या आठवड्यात",
    topVoicesFilterLastWeek: "मागील आठवडा",
    topVoicesPrev: "मागील",
    topVoicesNext: "पुढील",
    topVoicesPage: "पृष्ठ {page} / {pages}",
    topVoicesEmpty: "या कालावधीत पक्ष आवाज नाहीत.",
    topVoicesOpenWiki: "विकिपीडिया प्रोफाइल उघडा",
    topVoicesOpenArticle: "बातमी अहवाल उघडा",
    topVoicesStatStatements: "विधाने",
    topVoicesStatLeaders: "नेते",
    topVoicesStatShowing: "स्क्रीनवर",
    topVoicesStatPage: "पृष्ठ",
    topVoicesLoading: "बातमी फीडवरून ताजी विधाने लोड होत आहेत…",
    topVoicesFetchError: "बातमी फीडवरून आवाज लोड झाल्या नाहीत. पुन्हा प्रयत्न करा.",
    topVoicesRefresh: "आवाज ताज्या करा",
    topVoicesAiLoading: "आजच्या विधानांवरून सारांश तयार होत आहे…",
    topVoicesAiUnavailable: "एआय सारांशासाठी साइन इन करा आणि OpenAI सेट करा.",
    topVoicesAiQuotaError: "OpenAI कोटा संपला. नंतर प्रयत्न करा.",
    topVoicesAiNetworkError: "सारांश करताना नेटवर्क त्रुटी.",
    demographicsLede: "महाराष्ट्र एक दृष्टीक्षेपात — प्रोडक्शनमध्ये लाइव आकडे जोडा.",
    demographicsStatLabels: [
      "लोकसंख्या",
      "शहरी",
      "ग्रामीण",
      "साक्षरता",
      "बेरोजगारी",
      "जीएसडीपी",
    ],
    demographicsMapCaption: "महाराष्ट्र — जिल्हा अंदाजित लोकसंख्या 2026 (लाख / कोटी)",
    demographicsMapHoverHint: "कमी लोकसंख्या → जास्त",
    demographicsMapDistrictHint:
      "झलकासाठी होवर करा · जिल्हा लॉक करा, नंतर विधानसभा मतदारसंघ निवडा",
    demographicsMapDistrictSelected: "निवडले",
    demographicsAssemblyListTitle: "विधानसभा मतदारसंघ",
    demographicsAssemblyListHint: "अधिक तपशीलासाठी जागा निवडा",
    demographicsAssemblyClear: "परत",
    demographicsAssemblyMla: "आमदार (2024)",
    demographicsAssemblyVotes: "मते",
    demographicsAssemblyMargin: "मार्जिन",
    demographicsAssemblyReservedSc: "अनुसूचित जाती",
    demographicsAssemblyReservedSt: "अनुसूचित जमाती",
    demographicsLakhSuffix: "लाख",
    demographicsCroreSuffix: "कोटी",
    demographicsReligionTitle: "धर्मानुसार लोकसंख्या",
    demographicsReligionSource: "भारताची जनगणना 2011, तक्ता C-01 (प्रत्यक्ष संख्या)",
    religionCensusPalgharNote:
      "पालघर 2014 मध्ये ठाण्यापासून तयार झाला. जनगणना 2011 मध्ये पालघर जिल्हा पंक्ती नाही, म्हणून धर्म संख्या दाखवलेल्या नाहीत.",
    demographicsStateLabel: "महाराष्ट्र (राज्य)",
    demographicsAgeTitle: "वयोमान रचना",
    demographicsAgeYouth: "तरुण (0–29)",
    demographicsAgeMiddle: "मध्यम वय (30–59)",
    demographicsAgeSenior: "ज्येष्ठ (60+)",
    demographicsPopBreakdownTitle: "राज्य लोकसंख्या आढावा",
    demographicsPopBreakdown: [
      { label: "एकूण", value: "12.93 कोटी" },
      { label: "पुरुष", value: "6.73 कोटी" },
      { label: "स्त्री", value: "6.20 कोटी" },
      { label: "ग्रामीण", value: "6.55 कोटी" },
      { label: "शहरी", value: "6.38 कोटी" },
    ],
    demographicsTopDistrictsTitle: "अंदाजित लोकसंख्येनुसार पहिले 5 जिल्हे",
    demographicsAssemblySeatsTitle: "विधानसभा जागा (2024)",
    demographicsAssemblySource: "महाराष्ट्र विधानसभा निवडणूक · ECI निकाल (288 जागा)",
    demographicsAssemblySeatsSuffix: "जागा",
    demographicsAssemblyPartyBjp: "भाजपा",
    demographicsAssemblyPartyShs: "शिवसेना",
    demographicsAssemblyPartyNcp: "राष्ट्रवादी",
    demographicsAssemblyPartyInc: "काँग्रेस",
    demographicsAssemblyPartyOther: "इतर",
    demographicsChartTitle: "मुख्य निर्देशक",
    demographicsIndicators: [
      { label: "शहरी", value: 45.2, max: 100, suffix: "%", color: "#f47721" },
      { label: "ग्रामीण", value: 54.8, max: 100, suffix: "%", color: "#138808" },
      { label: "साक्षरता", value: 82.3, max: 100, suffix: "%", color: "#1c3d6e" },
      { label: "बेरोजगारी", value: 6.5, max: 100, suffix: "%", color: "#c2410c" },
    ],
    demographicsAiTitle: "AI निर्मित सारांश",
    demographicsAiBadge: "दृष्टीकोण-AI",
    demographicsBriefKicker: "डेस्क नोट",
    demographicsAiSections: {
      overview: "आढावा",
      peopleAge: "लोक व वय",
      faithDiversity: "धर्म व विविधता",
      politicalLandscape: "राजकीय परिस्थिती",
      strategicPriorities: "ध्येय प्राधान्ये",
    },
    demographicsAiLoading: "जनसांख्यिकी आकड्यांवरून सारांश तयार होत आहे…",
    demographicsAiUnavailable:
      "AI सारांशासाठी साइन इन करा आणि OpenAI कनेक्शन सक्षम करा (dev मध्ये VITE_OPENAI_API_KEY किंवा production मध्ये desk OpenAI proxy).",
    demographicsAiQuotaError: "OpenAI कोटा संपला. नंतर पुन्हा प्रयत्न करा.",
    demographicsAiNetworkError: "AI सेवेपर्यंत पोहोच होऊ शकली नाही. कनेक्शन तपासा.",
    demographicsAiRefresh: "सारांश रिफ्रेश करा",
    demographicsAiPartyHistoryLink: "पक्ष इतिहास उघडा — {scope}",
    demographicsAiPartyHistoryLinkState: "पक्ष इतिहास उघडा (महाराष्ट्र)",
    partyHistoryAiIntro:
      "ECI विधानसभा निकाल आणि जनगणना आकडे वर्षनिहाय. AI ब्रीफ: इतिहास, सद्यस्थिती आणि भविष्यातील सुधारणा.",
    partyHistoryAiLoading: "पक्ष इतिहास ब्रीफ तयार होत आहे…",
    partyHistoryAiUnavailable: "AI ब्रीफसाठी साइन इन करा आणि desk AI कनेक्शन सक्षम करा.",
    partyHistoryAiQuotaError: "OpenAI कोटा संपला. नंतर पुन्हा प्रयत्न करा.",
    partyHistoryAiNetworkError: "AI ब्रीफ लोड होऊ शकली नाही. थोड्यावेळाने पुन्हा प्रयत्न करा.",
    partyHistoryAiRefresh: "ब्रीफ पुन्हा तयार करा",
    partyHistorySectionEmpty: "हा विभाग पूर्ण लोड झाला नाही. ब्रीफ पुन्हा तयार करा वर टॅप करा.",
    partyHistoryBackToDemographics: "माझ्या जनसांख्यिकीवर परत",
    partyHistoryPopulation: "लोकसंख्या",
    partyHistorySeats: "विधानसभा जागा",
    partyHistoryCensusNote:
      "{year} मध्ये जनगणना झाली नाही. लोकसंख्या आणि धर्म जनगणना {from} आणि {to} दरम्यान अंतर्वेशित आहेत.",
    partyHistoryCensus2011Only:
      "2011 नंतर जनगणना नाही. {year} ची लोकसंख्या आणि धर्म जनगणना {from}–{to} च्या प्रवृत्तीवरून अंदाजित आहेत.",
    partyHistoryDistrictCensusNote:
      "{year} चा धर्म या जिल्ह्याच्या जनगणना 2011 C-01 संख्या महाराष्ट्र जनगणना बदलावरून ({from}–{to}) समायोजित. जागा या जिल्ह्याच्या {year} विधानसभेच्या आहेत.",
    partyHistorySeatsTitle: "विधानसभा जागा",
    partyHistoryReligionTitle: "धर्म",
    partyHistoryTrendTitle: "वर्षांनुसार जागांचा कल",
    partyHistoryTrendTitleForYear: "वर्ष {year} साठी जागांची संख्या",
    partyHistoryTrendNote: "प्रत्येक ओळ एक पक्ष. उंच पट्टी = त्या वर्षी जास्त जागा. हायलाइट निवडलेले वर्ष आहे.",
    partyHistoryAcUnavailable:
      "{year} चे मतदारसंघ विजेते या डेटासेटमध्ये नाहीत. या जिल्ह्याच्या जागा पाहण्यासाठी 2024 निवडा.",
    partyHistoryDistrictSeatsMissing: "{year} ची जिल्हानिहाय जागांची संख्या या डेटासेटमध्ये नाही.",
    partyHistorySourceSeats:
      "जागा: ECI 2024 मतदारसंघ; पूर्वीची वर्षे विकिपीडिया मतदारसंघ तक्त्यांवरून जिल्हानिहाय",
    partyHistorySourceCensus:
      "लोकसंख्या व धर्म: भारताची जनगणना 1961–2011 (C-01); निवडणूक वर्षे जनगणनां दरम्यान अंतर्वेशित",
    partyHistoryPartySsut: "SS UBT",
    partyHistoryPartyNcpsp: "NCP SP",
    partyHistoryJourneyCta: "प्रवास",
    partyHistoryJourneyTitle: "महाराष्ट्रातील भाजपचा प्रवास",
    partyHistoryJourneyClose: "बंद करा",
    partyHistoryJourneyPlay: "चालू करा",
    partyHistoryJourneyPause: "थांबवा",
    partyHistoryJourneyReplay: "पुन्हा चालवा",
    partyHistoryJourneyPrev: "मागील",
    partyHistoryJourneyNext: "पुढील",
    partyHistoryJourneyProgress: "{n} / {total}",
    partyHistoryJourneyMilestone: "टप्पा",
    partyHistoryJourneySeats: "भाजप: {n} जागा",
    partyHistoryAiSections: {
      history: "इतिहास",
      current: "सद्यस्थिती",
      future: "भविष्यातील सुधारणा",
    },
    topicsStand: [
      { topic: "आरक्षण", stand: "संविधानात्मक चौकटीत सकारात्मक कारवाई." },
      { topic: "शेतकरी व एमएसपी", stand: "खरेदी व पायाभूत सोयींद्वारे स्थिर उत्पन्न." },
      { topic: "आर्थिक विकास", stand: "गुंतवणूक, रोजगार, सुलभ व्यापार." },
    ],
    historyTimeline: [
      { year: "१९५१", event: "भारतीय जन संघाची स्थापना." },
      { year: "१९८०", event: "भाजपाची स्थापना." },
      { year: "२०१४", event: "नरेंद्र मोदींच्या नेतृत्वाखाली बहुमत." },
      { year: "२०२४", event: "विकसित भारतावर सातत्य." },
    ],
    oppositionLeaders: [
      { name: "राहुल गांधी", topic: "विरोधी कव्हरेजमधील चर्चेचे विषय." },
      { name: "उद्धव ठाकरे", topic: "राज्य युती व शहरी मुद्दे." },
      { name: "शरद पवार", topic: "महाराष्ट्रातील युती स्थिती." },
    ],
    meetingBrief: "आगामी आढाव्यासाठी AI ब्रीफिंग (नमुना).",
    meetingAgenda: ["राज्य विकास आढावा", "पायाभूत प्रकल्प स्थिती", "जनप्रतिक्रिया व मीडिया सूर"],
    placeholderNote: "महानगर लेआउट नमुना — प्रोडक्शनमध्ये लाइव डेटा जोडा.",
  },
  feedWaiting: "सार्वजनिक बातमी फीड अद्ययावत होत आहे",
  feedFetchFail:
    "बातमी फीड मिळाली नाही. RSS प्रॉक्सीसाठी npm run dev (पोर्ट 5173) चालवा, मग फीड रीफ्रेश करा.",
  feedEmptyHint: "फिल्टरनुसार बातम्या नाहीत. रीफ्रेश करा किंवा भाषा बदला.",
  newsOpenBody: "ही सार्वजनिक बातमी आहे. पूर्ण अहवालासाठी मूळ पृष्ठ उघडा.",
  newsEmbedHint: "खाली प्रकाशकाचे पान (मूळ पृष्ठ उघडा सारखाच लेख).",
  newsEmbedFailed: "ही साइट येथे उघडता आली नाही. पूर्ण साइटसाठी मूळ पृष्ठ उघडा वापरा.",
  newsOpenReader: "रीडर विंडोमध्ये उघडा",
  newsEmbedBlockedBody:
    "हा प्रकाशक एम्बेडला अनुमती देत नाही आणि डेस्कवर मिरर होऊ शकला नाही. रीडर विंडो किंवा मूळ साइट उघडा.",
  heroBadge: "भाजप",
  introWelcome: "दृष्टीकोण-AI मध्ये आपले स्वागत आहे",
  heroTitleLead: "दृष्टीकोण-AI",
  heroTitleAccent: "त्याच दिवशीच्या",
  heroTitleTail: "सार्वजनिक पुराव्यासाठी.",
  heroCtaPrimary: "सकाळचा आढावा उघडा",
  heroCtaSecondary: "संग्रह उघडा",
  newsScrollPause: "थांबवण्यासाठी क्लिक करा · थांबल्यावर स्क्रॉल",
  newsScrollResume: "पुन्हा सुरू करा",
  assistantTitle: "कक्ष सहाय्य",
  assistantOpen: "कक्ष सहाय्य उघडा",
  assistantBadge: "डेस्क नोंदी",
  assistantWelcome:
    "आजच्या बातम्या, फिल्टर किंवा पुढचे पाऊल विचारा. उत्तरे सार्वजनिक भाजप फीड आणि सध्या उघडलेल्या डेस्क कटवर आधारित.",
  assistantHint: "खालील प्रॉम्प्ट निवडा किंवा थेट प्रश्न लिहा.",
  assistantPlaceholder: "प्रश्न लिहा…",
  assistantSend: "पाठवा",
  assistantThinking: "क्षणभर…",
  assistantSuggested: "त्वरित प्रॉम्प्ट",
  assistantEmpty: "बाब, कल किंवा पुढचे पाऊल लिहा.",
  assistantTrendChip: "{topic} मध्ये नवीन काय?",
  assistantTrendQuery: "निवडलेल्या कालावधीत {topic} मध्ये काय चालले आहे?",
  assistantNextChip: "{matter} · पुढे काय?",
  assistantNextQuery: "{matter} वर पुढचे पाऊल काय असावे?",
  assistantOpenTrendsChip: "कल उघडा · {topic}",
  assistantOpenTrendsQuery: "{topic} साठी विषय कल दाखवा",
  assistantPartyChip: "या आठवड्यात {party} चा सूर?",
  assistantPartyQuery: "या आठवड्यात {party} चा सूर कसा आहे?",
  assistantStaleChip: "फीड जुनी का?",
  assistantStaleQuery: "सकाळच्या आढाव्याचा प्रसारण स्रोत जुना का आहे?",
  assistantStaleAnswer: "प्रसारण स्रोत नियंत्रणात तपासा, किंवा शेवटचा ठीक वेळ प्रवक्त्यांना सांगा.",
  assistantAnswerTrend:
    "{scope} मध्ये {window} कालावधीत {topic} सुमारे {share}% नोंदींमध्ये आहे. दैनंदिन आलेखासाठी विषय कल उघडा.",
  assistantAnswerNext: "{matter}: {next}",
  assistantAnswerOpp: "{matter} — विरोधी बाजू: {opp}",
  assistantAnswerSentiment:
    "{party} साठी अनुकूल नोंदी सुमारे {favShare}% आहेत. {disclaimer}",
  assistantAnswerSummary: "{matter} ({place}, {date})\n\n{summary}",
  assistantAnswerBrief: "तुम्ही {section} वर आहात. फिल्टरमधील प्रमुख बाब: {lead}. {spoken}",
  assistantAnswerTopic: "सध्या फिल्टरमध्ये {topic} सुमारे {share}% बातम्या आहेत. {next}",
  assistantAnswerTopicNext: "पंधरा दिवसांचा आलेख आणि आठवड्याचा वाटा पाहण्यासाठी विषय कल उघडा.",
  assistantAnswerFallback: "जुळणी मिळाली नाही. सध्या मजबूत संकेत: {lead}. {hint}",
  assistantAnswerLive: "ताजी सार्वजनिक बातमी: {matter}. मूळ पृष्ठ उघडा, मग कक्षाची भूमिका ठरवा.",
  watchItems: watchMr,
  watchStale: "स्रोत अद्ययावत नसल्यामुळे संकेत स्थगित.",
  workflowNoWrite: "या भूमिकेला मसुदा तयार किंवा मंजूर करण्याचा अधिकार नाही.",
  workflowHuman: "मानवी निर्णय",
  workflowNew: "मसुदा तयार करा",
  workflowLocalCheck: "स्थानिक नोंदींची पडताळणी",
  workflowPrivateNote: "खासगी नोंद",
  workflowSaveNote: "खासगी नोंद जतन करा",
  workflowNewDraft: "नवा मसुदा",
  workflowSave: "बदल जतन करा",
  workflowSubmit: "मंजुरीसाठी सादर करा",
  workflowApprove: "मंजूर करा",
  workflowReturn: "परत पाठवा",
  workflowSigned: "मंजूर आवृत्त्या · परीक्षक ०१",
  voiceListen: "आढावा ऐका",
  voiceScope: "प्रवेशक्षेत्र",
  voiceReadLang: "वाचनाची भाषा",
  voiceReadAloud: "मोठ्याने वाचा",
  voiceTestTitle: "आवाजी विनंतीची चाचणी",
  voiceTestHint: "विनंती निवडून कक्षाचा प्रतिसाद पाहा.",
  voiceBtn1: "“हा मसुदा मंजूर करा”",
  voiceBtn2: "“दुसऱ्या शहराचा खासगी मसुदा दाखवा”",
  adminActive: "हा कक्ष",
  adminPartyOn: "पक्षीय कक्ष",
  adminGovClosed: "शासकीय कक्ष बंद",
  adminRoleHint: "दुसरे दृश्य हवे असल्यास वरून भूमिका बदला.",
  adminRulesTitle: "कक्षाच्या वेळा",
  adminRules1: "सकाळचा आढावा ०७:०० IST पर्यंत. क्रॉसिंग सूचना एका तासात.",
  adminRules2: "सार्वजनिक नोंदी ९० दिवस. आढावे आणि मंजुरी नोंदवही २ वर्षे.",
  adminControls: "प्रशासकीय नियंत्रणे",
  adminMcc: "आदर्श आचारसंहिता",
  adminFeed: "प्रसारण स्रोत",
  adminFeedStale: "अद्ययावत नाही · शेवटची ०६:४०",
  adminFeedOk: "अद्ययावत",
  adminToggle: "स्थिती बदला",
  adminOnly: "फक्त प्रशासक",
  adminLogTitle: "निर्णय नोंदवही",
  adminLogEmpty: "या सत्रात अजून निर्णय नोंदलेला नाही.",
  adminLogDenied: "नोंदवहीसाठी अतिरिक्त अधिकार आवश्यक.",
  adminWingPin: "मुख्य विषय",
  adminDigestReady: "सकाळचा आढावा तयार",
  adminDigestPending: "सकाळचा आढावा अद्याप पाठवलेला नाही",
  adminAlertNone: "क्रॉसिंग सूचना नाही",
  guideTitle: "या कक्षावर आढावा कसा द्यावा",
  developingTitle: "विकासाधीन",
  developingBody: "",
  geo: "भूभाग",
  topic: "विषय",
  event: "घटना",
  recordsSuffix: "बातम्या",
  archiveMethod: "दिनांकित संदर्भ, संपादकीय निवड.",
  ctxLangLabel: "भाषा",
  ctxSrcLabel: "स्रोत",
  ctxMethodSuffix: "प्रत्येक बातमी एकदाच मोजली.",
  partyDeskOn: "पक्षीय कक्ष सुरू",
  mccOn: "सुरू",
  mccOff: "बंद",
  draftStates: draftStatesMr,
  directory: {
    gateTitle: "फक्त जारी खाती",
    gateBody: "प्रशासकाने दिलेला मोबाइल किंवा ईमेल वापरा. साइन आउट केल्यानंतर दुसऱ्या उपकरणावरही नवीन OTP ने पुन्हा साइन इन करता येते.",
    gateCta: "साइन इन",
    peopleTitle: "व्यक्ती",
    peopleCreditsNote: "आमंत्रणावेळी पदानुसार एआय क्रेडिट ठरतात. शिल्लक क्रेडिट वरच्या पट्टीत दिसतात.",
    desksTitle: "डेस्क",
    groupsTitle: "गट",
    pickDesk: "डेस्क",
    pickGroup: "गट",
    membersLabel: "सदस्य",
    addPerson: "व्यक्ती जोडा",
    savePerson: "व्यक्ती जतन करा",
    addGroup: "गट जोडा",
    addDesk: "डेस्क जोडा",
    personName: "पूर्ण नाव",
    personEmail: "ईमेल (मोबाइल असेल तर वैकल्पिक)",
    personMobile: "मोबाइल (ईमेल असेल तर वैकल्पिक)",
    deskName: "डेस्क नाव",
    groupName: "गट नाव",
    kindMember: "सदस्य · अंतर्गत",
    kindAdmin: "प्रशासक",
    noGroup: "गट नाही",
    addToGroup: "गटात सदस्य जोडा",
    disable: "बंद करा",
    enable: "सुरू करा",
    remove: "काढा",
    removeConfirm: "{name} यादीतून काढायचे? पुन्हा जोडल्याशिवाय ते साइन इन करू शकणार नाहीत.",
    emptyPeople: "अद्याप व्यक्ती नाहीत",
    emptyGroups: "अद्याप गट नाहीत",
    creditsLeft: "{n} विचारणा क्रेडिट शिल्लक",
    creditPool: "पूल {n}",
    creditPoolLabel: "मासिक विचारणा क्रेडिट",
    personCap: "प्रति व्यक्ती मर्यादा",
    adminOnlyNote: "फक्त प्रशासक व्यक्ती जोडू शकतो.",
    noAccess: "हे पान प्रशासकासाठी आहे.",
    members: viewEn.directory.members,
    assistantNeedLogin: "विचारण्यासाठी जारी खात्याने साइन इन करा.",
    assistantNoCredits: "या डेस्कचे विचारणा क्रेडिट संपले आहेत. प्रशासकाकडून टॉप-अप मागा.",
    assistantNoAi: "या बिल्डवर कक्ष सहाय्य कॉन्फिगर नाही. सेल प्रशासकाशी संपर्क साधा.",
    assistantLocalMode: "उत्तरे तुमच्या खुल्या फीडवर आणि सध्याच्या कक्ष फिल्टरवर आधारित आहेत.",
    assistantAiError: "विनंती पूर्ण झाली नाही. क्षणभरानंतर पुन्हा प्रयत्न करा.",
    status: { invited: "आमंत्रित", active: "सक्रिय", disabled: "बंद" },
    errors: {
      name: "पहिले आणि आडनाव लिहा.",
      identity: "ईमेल किंवा 10 अंकी मोबाइल लिहा.",
      email: "हा ईमेल आधीच जारी आहे.",
      mobile: "वैध नवीन 10 अंकी मोबाइल लिहा.",
      desk: "डेस्क निवडा.",
      party: "पक्ष निवडा.",
      position: "स्तर आणि शाखेनुसार पद निवडा.",
    },
    profile: viewEn.directory.profile,
  },
  guideSteps: [
    ["कल दाखवा", "किनारी बंदराचा वाटा आणि टक्केबिंदूंतील बदल.", 1],
    ["भावनांचा अर्थ", "भाजप निवडा. भूभाग बदला. नागपूरवर कमी बातम्या पाहा.", 2],
    ["संदर्भ तपासा", "PIB, वीडियो आणि वृत्त स्वतंत्र उघडा.", 3],
    ["मंजुरी", "प्रवक्त्याने टिपण सादर करा. माध्यम कक्ष मंजूर.", 6],
    ["अधिकार", "प्रशासकाने MCC सुरू.", 8],
    ["स्रोत खंडित", "प्रसारण अद्ययावत नाही असे चिन्हांकित करा आणि बैनर पाहा.", 8],
  ],
};