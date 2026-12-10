
export type DeskContext = "party" | "government";
export type Clearance = "brief" | "raw" | "internal" | "approve" | "admin";

export type GrantProfile = {
  roleId: number;
  label: string;
  geography: string;
  cityGrant: string | null;
  wingIndex: number | null;
  clearances: Clearance[];
  canApprovePublic: boolean;
  observerReadOnly: boolean;
  briefOnly: boolean;
  supportsDualHat: boolean;
  handleAssigned: boolean;
};

export const GRANT_PROFILES: GrantProfile[] = [
  {
    roleId: 0,
    label: "राष्ट्रीय माध्यम कक्ष",
    geography: "महाराष्ट्र",
    cityGrant: null,
    wingIndex: null,
    clearances: ["brief", "raw", "approve", "admin"],
    canApprovePublic: true,
    observerReadOnly: false,
    briefOnly: false,
    supportsDualHat: false,
    handleAssigned: false,
  },
  {
    roleId: 1,
    label: "राज्य प्रवक्ते",
    geography: "महाराष्ट्र",
    cityGrant: null,
    wingIndex: null,
    clearances: ["brief", "raw"],
    canApprovePublic: false,
    observerReadOnly: false,
    briefOnly: false,
    supportsDualHat: false,
    handleAssigned: true,
  },
  {
    roleId: 2,
    label: "राज्य नेतृत्व",
    geography: "महाराष्ट्र",
    cityGrant: null,
    wingIndex: null,
    clearances: ["brief"],
    canApprovePublic: false,
    observerReadOnly: false,
    briefOnly: false,
    supportsDualHat: false,
    handleAssigned: false,
  },
  {
    roleId: 3,
    label: "राष्ट्रीय निरीक्षक",
    geography: "महाराष्ट्र",
    cityGrant: null,
    wingIndex: null,
    clearances: ["brief"],
    canApprovePublic: false,
    observerReadOnly: true,
    briefOnly: false,
    supportsDualHat: false,
    handleAssigned: false,
  },
  {
    roleId: 4,
    label: "विदर्भ प्रादेशिक प्रमुख",
    geography: "विदर्भ",
    cityGrant: null,
    wingIndex: null,
    clearances: ["brief"],
    canApprovePublic: false,
    observerReadOnly: false,
    briefOnly: false,
    supportsDualHat: false,
    handleAssigned: false,
  },
  {
    roleId: 5,
    label: "नागपूर शहर प्रमुख",
    geography: "नागपूर",
    cityGrant: "नागपूर",
    wingIndex: null,
    clearances: ["brief"],
    canApprovePublic: false,
    observerReadOnly: false,
    briefOnly: false,
    supportsDualHat: false,
    handleAssigned: false,
  },
  {
    roleId: 6,
    label: "पक्षीय पद व आमदारपद",
    geography: "पुणे",
    cityGrant: "पुणे",
    wingIndex: null,
    clearances: ["brief"],
    canApprovePublic: false,
    observerReadOnly: false,
    briefOnly: false,
    supportsDualHat: true,
    handleAssigned: true,
  },
  {
    roleId: 7,
    label: "महिला मोर्चा प्रमुख",
    geography: "महाराष्ट्र",
    cityGrant: "पुणे",
    wingIndex: 0,
    clearances: ["brief"],
    canApprovePublic: false,
    observerReadOnly: false,
    briefOnly: false,
    supportsDualHat: false,
    handleAssigned: false,
  },
  {
    roleId: 8,
    label: "युवा मोर्चा प्रमुख",
    geography: "महाराष्ट्र",
    cityGrant: null,
    wingIndex: 2,
    clearances: ["brief"],
    canApprovePublic: false,
    observerReadOnly: false,
    briefOnly: false,
    supportsDualHat: false,
    handleAssigned: false,
  },
  {
    roleId: 9,
    label: "प्रशासक",
    geography: "महाराष्ट्र",
    cityGrant: null,
    wingIndex: null,
    clearances: ["brief", "raw", "admin"],
    canApprovePublic: false,
    observerReadOnly: false,
    briefOnly: false,
    supportsDualHat: false,
    handleAssigned: false,
  },
];

export type AccessOp =
  | "read_brief"
  | "read_raw"
  | "read_internal"
  | "approve"
  | "read_peer_draft"
  | "read_government_desk"
  | "ingest"
  | "voice_approve";

export type AccessRequest = {
  roleId: number;
  desk: DeskContext;
  op: AccessOp;
  resourceGeo?: string;
  draftOwnerRole?: number;
  mccOn?: boolean;
  secondFactorOk?: boolean;
};

export function profileForRole(roleId: number): GrantProfile {
  return GRANT_PROFILES.find((p) => p.roleId === roleId) ?? GRANT_PROFILES[0]!;
}

export function assertAccess(req: AccessRequest): { allow: boolean; reason: string } {
  const p = profileForRole(req.roleId);

  if (req.desk === "government") {
    if (p.supportsDualHat) {
      return { allow: false, reason: "सरकारी डेस्क बंद आहे — पक्ष डेस्क वापरा." };
    }
    return { allow: false, reason: "सरकारी डेस्क या खात्यासाठी उपलब्ध नाही." };
  }

  if (req.op === "voice_approve" || (req.op === "approve" && !req.secondFactorOk)) {
    return { allow: false, reason: "द्वितीय घटकाशिवाय मंजुरी नाकारली." };
  }

  if (req.op === "approve" && (!p.canApprovePublic || p.observerReadOnly)) {
    return { allow: false, reason: "या खात्याला सार्वजनिक मंजुरी अधिकार नाही." };
  }

  if (req.op === "read_peer_draft" && req.draftOwnerRole != null && req.draftOwnerRole !== req.roleId) {
    if (p.cityGrant && req.resourceGeo && req.resourceGeo !== p.cityGrant && req.roleId >= 5) {
      return { allow: false, reason: "इतर शहराचा मसुदा दर्शविला जात नाही." };
    }
  }

  if (req.op === "read_raw" && !p.clearances.includes("raw")) {
    return { allow: false, reason: "मूळ स्रोतासाठी परवानगी नाही." };
  }

  if (req.op === "read_internal" && !p.clearances.includes("internal")) {
    return { allow: false, reason: "अंतर्गत नोंद — स्वतंत्र परवानगी आवश्यक." };
  }

  if (req.mccOn && req.roleId === 6 && req.op === "read_peer_draft") {
    return { allow: false, reason: "आदर्श आचार संहिता — मोहिमेचे मसुदे लपवले." };
  }

  return { allow: true, reason: "allowed" };
}