export const PILOT_STATE = "महाराष्ट्र";

export const REGIONS = [
  "कोंकण",
  "मुंबई महानगर",
  "पश्चिम महाराष्ट्र",
  "उत्तर महाराष्ट्र",
  "मराठवाडा",
  "विदर्भ",
] as const;

export type RegionId = (typeof REGIONS)[number];

export const CITIES: {
  name: string;
  region: RegionId;
  cityPostRoleHint: string;
}[] = [
  { name: "मुंबई", region: "मुंबई महानगर", cityPostRoleHint: "मुंबई शहर प्रमुख" },
  { name: "ठाणे", region: "मुंबई महानगर", cityPostRoleHint: "ठाणे शहर प्रमुख" },
  { name: "पुणे", region: "पश्चिम महाराष्ट्र", cityPostRoleHint: "पुणे शहर प्रमुख" },
  { name: "नाशिक", region: "उत्तर महाराष्ट्र", cityPostRoleHint: "नाशिक शहर प्रमुख" },
  { name: "छत्रपती संभाजीनगर", region: "मराठवाडा", cityPostRoleHint: "छत्रपती संभाजीनगर शहर प्रमुख" },
  { name: "नागपूर", region: "विदर्भ", cityPostRoleHint: "नागपूर शहर प्रमुख" },
];

export const LOK_SABHA_SEATS = ["LS-MH-26", "LS-MH-47"] as const;
export const ASSEMBLY_SEATS = ["AC-MH-187", "AC-MH-114", "AC-MH-215", "AC-MH-136"] as const;

export const FIXTURE_THEMES = [
  {
    id: "governance-pst",
    lens: "Governance",
    name: { en: "Public Service Timelines", mr: "सार्वजनिक सेवा वेळापत्रक", hi: "लोक सेवा समयसीमा" },
    wingPin: "yuva",
  },
  {
    id: "economic-lma",
    lens: "Economic",
    name: { en: "Local Market Access", mr: "स्थानिक बाजारपेठ प्रवेश", hi: "स्थानीय बाज़ार पहुँच" },
    wingPin: null,
  },
  {
    id: "social-cf",
    lens: "Social",
    name: { en: "Community Facilities", mr: "सामुदायिक सुविधा", hi: "सामुदायिक सुविधाएँ" },
    wingPin: "mahila",
  },
] as const;

export const WING_LENSES = [
  "महिला मोर्चा",
  "ओबीसी मोर्चा",
  "युवा मोर्चा",
  "शेतकरी मोर्चा",
  "उद्योग मोर्चा",
  "आयटी मोर्चा",
  "अनुसूचित जाती मोर्चा",
  "अनुसूचित जमाती मोर्चा",
  "अल्पसंख्याक मोर्चा",
] as const;

export const WING_TOPIC_PINS: Record<number, number> = {
  0: 2, // Mahila → Community Facilities
  2: 0, // Yuva → Public Service Timelines
};

export const RECORDED_STAND_ID = "ST1";
export const PAST_POSITION_ID = "PA1";
export const OPPOSITION_POSITION_ID = "OP1";

export const SAMPLE_LABEL = "BJP Digital Intelligence Cell";

export const DIGEST_DEADLINE_HOUR = 7;
export const ALERT_LATENCY_MINUTES = 60;
export const RAW_RETENTION_DAYS = 90;
export const BRIEF_RETENTION_DAYS = 730;
export const THIN_EVIDENCE_THRESHOLD = 30;
export const BURNING_CROSSING_ISO = "06:10 IST";