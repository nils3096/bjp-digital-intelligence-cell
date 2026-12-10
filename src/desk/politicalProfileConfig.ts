/**
 * Master data for political profiles (all parties). Edit here or replace with API later.
 * Desk admin uses this for invite/login users — nothing BJP-specific in code paths.
 * States and districts: `config/geography/india-states-districts.json`.
 */

import { GEOGRAPHIES } from "./config/geography/loadGeography";
import type { Geography } from "./config/geography/types";

export type { Geography } from "./config/geography/types";

export type Party = { id: string; name: string; shortName: string };
export type LeadershipLevel = { id: string; name: string; order: number };
export type WingCell = { id: string; name: string; partyIds?: string[] };
export type PositionCategory = { id: string; name: string };
export type LocalBodyType = { id: string; name: string };
export type Position = {
  id: string;
  name: string;
  categoryId: string;
  levelIds: string[];
  wingIds: string[];
  partyIds: string[];
  localBodyTypeId?: string;
};

/** Monthly AI credit cap per person, by leadership level (position). */
export const CREDIT_CAP_BY_LEVEL: Record<string, number> = {
  national: 500,
  state: 200,
  regional: 120,
  district: 80,
  assembly: 60,
  local_body: 50,
};

export const DEFAULT_CREDIT_CAP = 50;

/** This desk issues accounts for BJP only. */
export const DEFAULT_PARTY_ID = "bjp";

export const POLITICAL_PROFILE_CONFIG = {
  parties: [
    { id: "bjp", name: "Bharatiya Janata Party", shortName: "BJP" },
    { id: "inc", name: "Indian National Congress", shortName: "Congress" },
    { id: "ncp", name: "Nationalist Congress Party", shortName: "NCP" },
    { id: "ss", name: "Shiv Sena", shortName: "Shiv Sena" },
  ] satisfies Party[],

  leadershipLevels: [
    { id: "national", name: "National", order: 1 },
    { id: "state", name: "State", order: 2 },
    { id: "regional", name: "Regional", order: 3 },
    { id: "district", name: "District", order: 4 },
    { id: "assembly", name: "Assembly", order: 5 },
    { id: "local_body", name: "Local body / ZP", order: 6 },
  ] satisfies LeadershipLevel[],

  wingsCells: [
    { id: "main", name: "Main Organisation" },
    { id: "youth", name: "Youth Wing" },
    { id: "women", name: "Women Wing" },
    { id: "it", name: "IT Cell" },
    { id: "social", name: "Social Media Cell" },
    { id: "sc", name: "SC Morcha" },
    { id: "st", name: "ST Morcha" },
    { id: "obc", name: "OBC Morcha" },
    { id: "minority", name: "Minority Morcha" },
    { id: "farmers", name: "Farmers Wing" },
    { id: "industry", name: "Industry Cell" },
    { id: "professionals", name: "Professional Cell" },
    { id: "mahila", name: "Mahila Morcha" },
    { id: "kisan", name: "Kisan Morcha" },
    { id: "other", name: "Other Wing / Cell" },
  ] satisfies WingCell[],

  positionCategories: [
    { id: "party_org", name: "Party organisation" },
    { id: "elected", name: "Elected representatives" },
    { id: "govt", name: "Government leadership" },
    { id: "muni_corp", name: "Municipal corporation" },
    { id: "muni_council", name: "Municipal council" },
    { id: "zp", name: "Zilla Parishad" },
    { id: "assembly_org", name: "Assembly organisation" },
    { id: "wing_lead", name: "Wing / cell leadership" },
  ] satisfies PositionCategory[],

  localBodyTypes: [
    { id: "muni_corp", name: "Municipal corporation" },
    { id: "muni_council", name: "Municipal council" },
    { id: "nagar_panchayat", name: "Nagar panchayat" },
    { id: "zp", name: "Zilla Parishad" },
  ] satisfies LocalBodyType[],

  positions: [
    { id: "nat_pres", name: "National President", categoryId: "party_org", levelIds: ["national"], wingIds: ["main"], partyIds: [] },
    { id: "nat_gs", name: "National General Secretary", categoryId: "party_org", levelIds: ["national"], wingIds: ["main"], partyIds: [] },
    { id: "state_pres", name: "State President", categoryId: "party_org", levelIds: ["state"], wingIds: ["main"], partyIds: [] },
    { id: "state_gs", name: "State General Secretary", categoryId: "party_org", levelIds: ["state"], wingIds: ["main"], partyIds: [] },
    { id: "dist_pres", name: "District President", categoryId: "party_org", levelIds: ["district"], wingIds: ["main"], partyIds: [] },
    { id: "dist_vp", name: "District Vice President", categoryId: "party_org", levelIds: ["district"], wingIds: ["main"], partyIds: [] },
    { id: "dist_sec", name: "District Secretary", categoryId: "party_org", levelIds: ["district"], wingIds: ["main"], partyIds: [] },
    { id: "dist_treas", name: "District Treasurer", categoryId: "party_org", levelIds: ["district"], wingIds: ["main"], partyIds: [] },
    { id: "youth_dist_pres", name: "Youth Wing District President", categoryId: "wing_lead", levelIds: ["district"], wingIds: ["youth"], partyIds: [] },
    { id: "youth_dist_gs", name: "Youth Wing District General Secretary", categoryId: "wing_lead", levelIds: ["district"], wingIds: ["youth"], partyIds: [] },
    { id: "women_dist_pres", name: "Women Wing District President", categoryId: "wing_lead", levelIds: ["district"], wingIds: ["women", "mahila"], partyIds: [] },
    { id: "it_conv", name: "IT Cell Convenor", categoryId: "wing_lead", levelIds: ["state", "district"], wingIds: ["it"], partyIds: [] },
    { id: "mp", name: "Member of Parliament (Lok Sabha)", categoryId: "elected", levelIds: ["national", "state"], wingIds: [], partyIds: [] },
    { id: "mla", name: "Member of Legislative Assembly", categoryId: "elected", levelIds: ["assembly", "state"], wingIds: [], partyIds: [] },
    { id: "mlc", name: "Member of Legislative Council", categoryId: "elected", levelIds: ["state"], wingIds: [], partyIds: [] },
    { id: "fm_mp", name: "Former MP", categoryId: "elected", levelIds: ["national", "state"], wingIds: [], partyIds: [] },
    { id: "fm_mla", name: "Former MLA", categoryId: "elected", levelIds: ["assembly", "state"], wingIds: [], partyIds: [] },
    { id: "pm", name: "Prime Minister", categoryId: "govt", levelIds: ["national"], wingIds: [], partyIds: [] },
    { id: "cm", name: "Chief Minister", categoryId: "govt", levelIds: ["state"], wingIds: [], partyIds: [] },
    { id: "dcm", name: "Deputy Chief Minister", categoryId: "govt", levelIds: ["state"], wingIds: [], partyIds: [] },
    { id: "minister", name: "Minister", categoryId: "govt", levelIds: ["state", "national"], wingIds: [], partyIds: [] },
    { id: "mayor", name: "Mayor", categoryId: "muni_corp", levelIds: ["local_body"], wingIds: [], partyIds: [], localBodyTypeId: "muni_corp" },
    { id: "dep_mayor", name: "Deputy Mayor", categoryId: "muni_corp", levelIds: ["local_body"], wingIds: [], partyIds: [], localBodyTypeId: "muni_corp" },
    { id: "corporator", name: "Corporator", categoryId: "muni_corp", levelIds: ["local_body"], wingIds: [], partyIds: [], localBodyTypeId: "muni_corp" },
    { id: "muni_pres", name: "Municipal President", categoryId: "muni_council", levelIds: ["local_body"], wingIds: [], partyIds: [], localBodyTypeId: "muni_council" },
    { id: "councillor", name: "Councillor", categoryId: "muni_council", levelIds: ["local_body"], wingIds: [], partyIds: [], localBodyTypeId: "muni_council" },
    { id: "zp_pres", name: "ZP President", categoryId: "zp", levelIds: ["local_body", "district"], wingIds: ["main"], partyIds: [], localBodyTypeId: "zp" },
    { id: "zp_member", name: "ZP Member", categoryId: "zp", levelIds: ["local_body", "district"], wingIds: ["main"], partyIds: [], localBodyTypeId: "zp" },
    { id: "asm_incharge", name: "Assembly In-charge", categoryId: "assembly_org", levelIds: ["assembly"], wingIds: ["main"], partyIds: [] },
    { id: "asm_coord", name: "Assembly Coordinator", categoryId: "assembly_org", levelIds: ["assembly"], wingIds: ["main"], partyIds: [] },
  ] as Position[],

  geographies: GEOGRAPHIES satisfies Geography[],
};

export function creditCapForLevel(levelId: string): number {
  return CREDIT_CAP_BY_LEVEL[levelId] ?? DEFAULT_CREDIT_CAP;
}

export type PositionFilter = {
  partyId: string;
  categoryId: string;
  levelId: string;
  wingId: string;
  localBodyTypeId: string;
};

export function filterPositions(f: PositionFilter): Position[] {
  const { partyId, categoryId, levelId, wingId, localBodyTypeId } = f;
  if (!partyId || !categoryId || !levelId) return [];
  return POLITICAL_PROFILE_CONFIG.positions.filter((p) => {
    if (p.categoryId !== categoryId) return false;
    if (!p.levelIds.includes(levelId)) return false;
    if (p.partyIds.length && !p.partyIds.includes(partyId)) return false;
    if (p.wingIds.length && wingId && !p.wingIds.includes(wingId)) return false;
    if (p.wingIds.length && !wingId) return false;
    if (p.localBodyTypeId && localBodyTypeId && p.localBodyTypeId !== localBodyTypeId) return false;
    if (p.localBodyTypeId && !localBodyTypeId) return false;
    return true;
  });
}

export function geographiesByParent(parentId: string | null, type?: Geography["type"]): Geography[] {
  const rows = POLITICAL_PROFILE_CONFIG.geographies.filter((g) => {
    if (g.parentId !== parentId) return false;
    if (type && g.type !== type) return false;
    return true;
  });
  if (type === "state" && parentId === null) {
    return [...rows].sort((a, b) => a.name.localeCompare(b.name));
  }
  if (type === "district" && parentId) {
    return [...rows].sort((a, b) => a.name.localeCompare(b.name));
  }
  return rows;
}

export function categoryNeedsWing(categoryId: string): boolean {
  return categoryId === "party_org" || categoryId === "wing_lead" || categoryId === "assembly_org" || categoryId === "zp";
}

export function categoryNeedsLocalBody(categoryId: string): boolean {
  return categoryId === "muni_corp" || categoryId === "muni_council" || categoryId === "zp";
}