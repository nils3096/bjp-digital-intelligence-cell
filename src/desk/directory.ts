import { creditCapForLevel, DEFAULT_CREDIT_CAP, DEFAULT_PARTY_ID } from "./politicalProfileConfig";

export type PersonKind = "admin" | "member";
export type PersonStatus = "invited" | "active" | "disabled";
export type Clearance = "brief" | "raw" | "internal" | "approve" | "admin";

export type DeskRecord = {
  id: string;
  name: string;
  creditPool: number;
  creditsUsed: number;
  personCap: number;
};

export type GroupRecord = {
  id: string;
  deskId: string;
  name: string;
  memberIds: string[];
};

export type PersonAssignment = {
  id: string;
  partyId: string;
  categoryId: string;
  levelId: string;
  wingId: string | null;
  positionId: string;
  stateGeoId: string;
  districtGeoId: string;
  assemblyGeoId: string;
  localBodyTypeId: string;
  municipalityGeoId: string;
  wardGeoId: string;
  startDate: string;
  endDate: string | null;
  status: "active" | "ended";
};

export type PersonRecord = {
  id: string;
  name: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string | null;
  mobile: string | null;
  kind: PersonKind;
  status: PersonStatus;
  deskIds: string[];
  groupIds: string[];
  clearances: Clearance[];
  creditsUsed: number;
  creditCap: number;
  assignments: PersonAssignment[];
};

export type DirectoryState = {
  desks: DeskRecord[];
  groups: GroupRecord[];
  people: PersonRecord[];
};

export const DIRECTORY_KEY = "desk-directory-v1";
export const NATIONAL_DESK_ID = "desk-national";
export const MAHARASHTRA_DESK_ID = "desk-maharashtra";
export const ADMIN_PERSON_ID = "person-cell-admin";

const TEAM_GROUPS = ["Media monitoring", "Social media", "Research", "Rapid response"] as const;

function teamGroupsForDesk(deskId: string, key: string): GroupRecord[] {
  return TEAM_GROUPS.map((name) => {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    return {
      id: deskId === NATIONAL_DESK_ID ? `group-${slug}` : `group-${key}-${slug}`,
      deskId,
      name,
      memberIds: [],
    };
  });
}

const SEED_GROUPS: GroupRecord[] = [
  ...teamGroupsForDesk(NATIONAL_DESK_ID, "national"),
  ...teamGroupsForDesk(MAHARASHTRA_DESK_ID, "maharashtra"),
];

export const MEMBER_CLEARANCES: Clearance[] = ["brief", "internal"];
export const ADMIN_CLEARANCES: Clearance[] = ["brief", "raw", "internal", "approve", "admin"];

function nid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function digitsOf(value: string): string {
  return value.replace(/\D/g, "").slice(-10);
}

/** Display mobile with first six digits masked (10-digit Indian numbers). */
export function maskMobileDisplay(mobile: string | null | undefined): string | null {
  const d = digitsOf(mobile ?? "");
  if (d.length !== 10) return null;
  return `+91 ******${d.slice(6)}`;
}

/** Demo / cell admin profile when no invite form was used (legacy accounts). */
export function defaultCellAdminAssignment(): PersonAssignment {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: "asn-cell-admin",
    partyId: DEFAULT_PARTY_ID,
    categoryId: "party_org",
    levelId: "national",
    wingId: "main",
    positionId: "nat_gs",
    stateGeoId: "in-mh",
    districtGeoId: "mh-mumbai-city",
    assemblyGeoId: "",
    localBodyTypeId: "",
    municipalityGeoId: "",
    wardGeoId: "",
    startDate: today,
    endDate: null,
    status: "active",
  };
}

function ensureActiveAssignment(person: PersonRecord): PersonRecord {
  if (person.assignments?.some((a) => a.status === "active")) return person;
  if (person.id !== ADMIN_PERSON_ID && person.kind !== "admin") return person;
  return {
    ...person,
    assignments: [...(person.assignments ?? []), defaultCellAdminAssignment()],
  };
}

export function seedDirectory(): DirectoryState {
  return {
    desks: [
      {
        id: NATIONAL_DESK_ID,
        name: "National desk",
        creditPool: 2000,
        creditsUsed: 0,
        personCap: 2000,
      },
      {
        id: MAHARASHTRA_DESK_ID,
        name: "Maharashtra desk",
        creditPool: 1000,
        creditsUsed: 0,
        personCap: 1000,
      },
    ],
    groups: SEED_GROUPS.map((g) => ({ ...g, memberIds: [] })),
    people: [
      {
        id: ADMIN_PERSON_ID,
        name: "Demo.Account",
        email: "demo.account@gmail.com",
        mobile: "9876543210",
        kind: "admin",
        status: "active",
        deskIds: [NATIONAL_DESK_ID, MAHARASHTRA_DESK_ID],
        groupIds: [],
        clearances: [...ADMIN_CLEARANCES],
        creditsUsed: 0,
        firstName: "Demo",
        middleName: null,
        lastName: "Account",
        creditCap: 500,
        assignments: [defaultCellAdminAssignment()],
      },
    ],
  };
}

function mergeSeed(stored: DirectoryState): DirectoryState {
  const seed = seedDirectory();
  const desks = [...stored.desks];
  for (const d of seed.desks) {
    if (!desks.some((x) => x.id === d.id)) desks.push(d);
  }
  const seedNational = seed.desks.find((d) => d.id === NATIONAL_DESK_ID);
  const national = desks.find((d) => d.id === NATIONAL_DESK_ID);
  if (national && seedNational && national.personCap < seedNational.personCap) {
    national.personCap = seedNational.personCap;
  }
  const groupIdMap = new Map<string, string>();
  const groups = [...(stored.groups ?? [])];
  for (const g of seed.groups) {
    const byId = groups.find((x) => x.id === g.id);
    if (byId) continue;
    const byName = groups.find((x) => x.deskId === g.deskId && x.name === g.name);
    if (byName) {
      groupIdMap.set(byName.id, g.id);
      byName.id = g.id;
      continue;
    }
    groups.push({ ...g, memberIds: [] });
  }
  const seenTeams = new Set<string>();
  const cleanedGroups: GroupRecord[] = [];
  for (const g of groups) {
    const seedTeam = seed.groups.find((s) => s.deskId === g.deskId && s.name === g.name);
    if (!seedTeam) {
      cleanedGroups.push(g);
      continue;
    }
    const key = `${g.deskId}::${g.name}`;
    if (seenTeams.has(key)) {
      const keep = cleanedGroups.find((x) => x.deskId === g.deskId && x.name === g.name)!;
      for (const id of g.memberIds) {
        if (!keep.memberIds.includes(id)) keep.memberIds.push(id);
      }
      groupIdMap.set(g.id, keep.id);
      continue;
    }
    seenTeams.add(key);
    if (g.id !== seedTeam.id) {
      groupIdMap.set(g.id, seedTeam.id);
      g.id = seedTeam.id;
    }
    cleanedGroups.push(g);
  }
  const people = stored.people.map((p) => (p.id === "person-demo-admin" ? { ...p, id: ADMIN_PERSON_ID } : { ...p }));
  const collapsed: PersonRecord[] = [];
  for (const p of people) {
    if (p.id === ADMIN_PERSON_ID && collapsed.some((x) => x.id === ADMIN_PERSON_ID)) continue;
    collapsed.push(p);
  }
  const admin = collapsed.find((p) => p.id === ADMIN_PERSON_ID);
  if (!admin) collapsed.unshift(seed.people[0]!);
  else {
    admin.name = "Demo.Account";
    admin.email = admin.email ?? "demo.account@gmail.com";
    admin.mobile = admin.mobile ?? "9876543210";
    admin.kind = "admin";
    admin.clearances = [...ADMIN_CLEARANCES];
    if (!admin.deskIds.includes(NATIONAL_DESK_ID)) admin.deskIds = [NATIONAL_DESK_ID, ...admin.deskIds];
    if (!admin.deskIds.includes(MAHARASHTRA_DESK_ID)) admin.deskIds = [...admin.deskIds, MAHARASHTRA_DESK_ID];
    if (admin.status === "disabled") admin.status = "active";
    const fixed = ensureActiveAssignment(admin);
    Object.assign(admin, fixed);
  }
  if (groupIdMap.size) {
    for (const person of collapsed) {
      person.groupIds = [...new Set(person.groupIds.map((id) => groupIdMap.get(id) ?? id))];
    }
  }
  for (let i = 0; i < collapsed.length; i++) {
    let person = collapsed[i]!;
    if (!person.assignments) person.assignments = [];
    person = ensureActiveAssignment(person);
    if (person.creditCap == null || person.creditCap <= 0) {
      const active = person.assignments.find((a) => a.status === "active");
      person.creditCap = active?.levelId ? creditCapForLevel(active.levelId) : DEFAULT_CREDIT_CAP;
    }
    if (!person.firstName) {
      const parts = person.name.trim().split(/\s+/);
      person.firstName = parts[0] ?? person.name;
      person.lastName = parts.length > 1 ? parts[parts.length - 1]! : "";
      person.middleName = parts.length > 2 ? parts.slice(1, -1).join(" ") : null;
    }
    if (person.middleName === undefined) person.middleName = null;
    if (!person.lastName) person.lastName = "";
    collapsed[i] = person;
  }
  return { desks, groups: cleanedGroups, people: collapsed };
}

export function loadDirectory(): DirectoryState {
  try {
    const raw = localStorage.getItem(DIRECTORY_KEY);
    if (!raw) {
      const seeded = seedDirectory();
      localStorage.setItem(DIRECTORY_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as DirectoryState;
    if (!parsed?.desks || !parsed?.people) return seedDirectory();
    const merged = mergeSeed(parsed);
    localStorage.setItem(DIRECTORY_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return seedDirectory();
  }
}

export function saveDirectory(state: DirectoryState) {
  try {
    localStorage.setItem(DIRECTORY_KEY, JSON.stringify(state));
  } catch {
    /* private mode */
  }
}

export function findPersonByIdentity(dir: DirectoryState, raw: string): PersonRecord | null {
  const value = raw.trim().toLowerCase();
  if (!value) return null;
  if (value.includes("@")) {
    return dir.people.find((p) => p.email?.toLowerCase() === value) ?? null;
  }
  const mobile = digitsOf(value);
  if (mobile.length === 10) {
    return dir.people.find((p) => p.mobile === mobile) ?? null;
  }
  return null;
}

export function loginBlockReason(person: PersonRecord | null): "unknown" | "disabled" | "no-desk" | null {
  if (!person) return "unknown";
  if (person.status === "disabled") return "disabled";
  if (!person.deskIds.length) return "no-desk";
  return null;
}

export function activatePerson(dir: DirectoryState, personId: string): DirectoryState {
  return {
    ...dir,
    people: dir.people.map((p) => (p.id === personId && p.status === "invited" ? { ...p, status: "active" } : p)),
  };
}

export function deskById(dir: DirectoryState, id: string | null | undefined) {
  return dir.desks.find((d) => d.id === id) ?? dir.desks[0] ?? null;
}

export function personById(dir: DirectoryState, id: string | null | undefined) {
  return dir.people.find((p) => p.id === id) ?? null;
}

/** Desk login scope inferred from profile geography (no manual desk picker). */
export function inferDeskIdsForInvite(
  input: Pick<NewPersonInput, "stateGeoId" | "districtGeoId" | "assemblyGeoId" | "municipalityGeoId">,
  dir: DirectoryState,
): string[] {
  const ids = new Set<string>([NATIONAL_DESK_ID]);
  const geoBlob = [input.stateGeoId, input.districtGeoId, input.assemblyGeoId, input.municipalityGeoId].filter(Boolean).join(" ");
  if (input.stateGeoId === "in-mh" || /\bin-mh\b|mh-|mun-mumbai|mun-pune|mun-nagpur|reg-mmr|reg-vid/.test(geoBlob)) {
    ids.add(MAHARASHTRA_DESK_ID);
  }
  return [...ids].filter((id) => dir.desks.some((d) => d.id === id));
}

export function effectiveCreditCap(person: PersonRecord): number {
  if (person.creditCap > 0) return person.creditCap;
  const active = person.assignments?.find((a) => a.status === "active");
  if (active?.levelId) return creditCapForLevel(active.levelId);
  return DEFAULT_CREDIT_CAP;
}

/** Position-level monthly cap only (desk pools are not enforced). */
export function creditsLeft(_desk: DeskRecord | null, person: PersonRecord) {
  return Math.max(0, effectiveCreditCap(person) - person.creditsUsed);
}

export function consumeCredit(dir: DirectoryState, personId: string, _deskId?: string): { dir: DirectoryState; ok: boolean; left: number } {
  const person = personById(dir, personId);
  if (!person) return { dir, ok: false, left: 0 };
  const left = creditsLeft(null, person);
  if (left <= 0) return { dir, ok: false, left: 0 };
  return {
    ok: true,
    left: left - 1,
    dir: {
      ...dir,
      people: dir.people.map((p) => (p.id === person.id ? { ...p, creditsUsed: p.creditsUsed + 1 } : p)),
    },
  };
}

/** Undo one assistant credit when an OpenAI call fails after consume. */
export function refundCredit(dir: DirectoryState, personId: string): DirectoryState {
  return {
    ...dir,
    people: dir.people.map((p) =>
      p.id === personId && p.creditsUsed > 0 ? { ...p, creditsUsed: p.creditsUsed - 1 } : p,
    ),
  };
}

export function addDesk(dir: DirectoryState, name: string, creditPool: number, personCap: number): { dir: DirectoryState; error?: string } {
  const label = name.trim();
  if (!label) return { dir, error: "name" };
  const desk: DeskRecord = {
    id: nid("desk"),
    name: label,
    creditPool: Math.max(0, Math.floor(creditPool) || 0),
    creditsUsed: 0,
    personCap: Math.max(1, Math.floor(personCap) || 1),
  };
  return { dir: { ...dir, desks: [...dir.desks, desk] } };
}

export function addGroup(dir: DirectoryState, deskId: string, name: string): { dir: DirectoryState; error?: string } {
  const label = name.trim();
  if (!label) return { dir, error: "name" };
  if (!dir.desks.some((d) => d.id === deskId)) return { dir, error: "desk" };
  const group: GroupRecord = { id: nid("group"), deskId, name: label, memberIds: [] };
  return { dir: { ...dir, groups: [...dir.groups, group] } };
}

export type NewPersonInput = {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  mobile: string;
  kind: PersonKind;
  deskIds: string[];
  groupIds: string[];
  partyId: string;
  categoryId: string;
  levelId: string;
  wingId: string;
  positionId: string;
  stateGeoId: string;
  districtGeoId: string;
  assemblyGeoId: string;
  localBodyTypeId: string;
  municipalityGeoId: string;
  wardGeoId: string;
};

function displayName(first: string, middle: string, last: string) {
  return [first, middle, last].map((s) => s.trim()).filter(Boolean).join(" ");
}

export function addPerson(dir: DirectoryState, input: NewPersonInput): { dir: DirectoryState; error?: string } {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const middleName = input.middleName.trim() || null;
  const name = displayName(firstName, middleName ?? "", lastName);
  const email = input.email.trim().toLowerCase() || null;
  const mobile = digitsOf(input.mobile) || null;
  if (!firstName || !lastName) return { dir, error: "name" };
  const partyId = input.partyId?.trim() || DEFAULT_PARTY_ID;
  if (!input.positionId) return { dir, error: "position" };
  if (!email && !mobile) return { dir, error: "identity" };
  if (email && dir.people.some((p) => p.email?.toLowerCase() === email)) return { dir, error: "email" };
  if (mobile && mobile.length !== 10) return { dir, error: "mobile" };
  if (mobile && dir.people.some((p) => p.mobile === mobile)) return { dir, error: "mobile" };
  const groupDesks = input.groupIds
    .map((id) => dir.groups.find((g) => g.id === id)?.deskId)
    .filter((id): id is string => Boolean(id));
  const deskIds = [...new Set([...input.deskIds, ...groupDesks])].filter((id) => dir.desks.some((d) => d.id === id));
  if (!deskIds.length) return { dir, error: "desk" };
  const creditCap = creditCapForLevel(input.levelId);
  const assignment: PersonAssignment = {
    id: nid("asn"),
    partyId,
    categoryId: input.categoryId,
    levelId: input.levelId,
    wingId: input.wingId || null,
    positionId: input.positionId,
    stateGeoId: input.stateGeoId,
    districtGeoId: input.districtGeoId,
    assemblyGeoId: input.assemblyGeoId,
    localBodyTypeId: input.localBodyTypeId,
    municipalityGeoId: input.municipalityGeoId,
    wardGeoId: input.wardGeoId,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: null,
    status: "active",
  };
  const person: PersonRecord = {
    id: nid("person"),
    name,
    firstName,
    middleName,
    lastName,
    email,
    mobile,
    kind: input.kind,
    status: "invited",
    deskIds,
    groupIds: input.groupIds.filter((id) => dir.groups.some((g) => g.id === id)),
    clearances: input.kind === "admin" ? [...ADMIN_CLEARANCES] : [...MEMBER_CLEARANCES],
    creditsUsed: 0,
    creditCap,
    assignments: [assignment],
  };
  const groups = dir.groups.map((g) =>
    person.groupIds.includes(g.id) && !g.memberIds.includes(person.id)
      ? { ...g, memberIds: [...g.memberIds, person.id] }
      : g,
  );
  return { dir: { ...dir, people: [...dir.people, person], groups } };
}

export function setPersonStatus(dir: DirectoryState, personId: string, status: PersonStatus): DirectoryState {
  if (personId === ADMIN_PERSON_ID && status === "disabled") return dir;
  return {
    ...dir,
    people: dir.people.map((p) => (p.id === personId ? { ...p, status } : p)),
  };
}

export function removePerson(dir: DirectoryState, personId: string): DirectoryState {
  if (personId === ADMIN_PERSON_ID) return dir;
  const person = dir.people.find((p) => p.id === personId);
  if (!person) return dir;
  if (person.kind === "admin") {
    const otherAdmins = dir.people.filter((p) => p.id !== personId && p.kind === "admin" && p.status !== "disabled");
    if (!otherAdmins.length) return dir;
  }
  return {
    ...dir,
    people: dir.people.filter((p) => p.id !== personId),
    groups: dir.groups.map((g) => ({ ...g, memberIds: g.memberIds.filter((id) => id !== personId) })),
  };
}

export function updatePersonContact(
  dir: DirectoryState,
  personId: string,
  patch: { email?: string; mobile?: string },
): { dir: DirectoryState; error?: string } {
  const person = dir.people.find((p) => p.id === personId);
  if (!person) return { dir, error: "identity" };
  const email = patch.email !== undefined ? patch.email.trim().toLowerCase() || null : person.email;
  const mobile = patch.mobile !== undefined ? digitsOf(patch.mobile) || null : person.mobile;
  if (patch.email !== undefined && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { dir, error: "email" };
  }
  if (patch.mobile !== undefined && mobile && mobile.length !== 10) {
    return { dir, error: "mobile" };
  }
  if (!email && !mobile) return { dir, error: "identity" };
  if (email && dir.people.some((p) => p.id !== personId && p.email?.toLowerCase() === email)) {
    return { dir, error: "email" };
  }
  if (mobile && dir.people.some((p) => p.id !== personId && p.mobile === mobile)) {
    return { dir, error: "mobile" };
  }
  return {
    dir: {
      ...dir,
      people: dir.people.map((p) => (p.id === personId ? { ...p, email, mobile } : p)),
    },
  };
}

export function addMemberToGroup(dir: DirectoryState, groupId: string, personId: string): DirectoryState {
  const group = dir.groups.find((g) => g.id === groupId);
  const person = dir.people.find((p) => p.id === personId);
  if (!group || !person) return dir;
  return {
    ...dir,
    groups: dir.groups.map((g) =>
      g.id === groupId && !g.memberIds.includes(personId) ? { ...g, memberIds: [...g.memberIds, personId] } : g,
    ),
    people: dir.people.map((p) => {
      if (p.id !== personId) return p;
      const deskIds = p.deskIds.includes(group.deskId) ? p.deskIds : [...p.deskIds, group.deskId];
      const groupIds = p.groupIds.includes(groupId) ? p.groupIds : [...p.groupIds, groupId];
      return { ...p, deskIds, groupIds };
    }),
  };
}
