import { ADMIN_PERSON_ID, digitsOf, loadDirectory, loginBlockReason, personById, type PersonRecord } from "./directory";

export type AuthMethod = "otp";

export type DeskSession = {
  personId: string;
  name: string;
  handle: string;
  method: AuthMethod;
  deskIds: string[];
  activeDeskId: string;
};

export const ISSUED_OTP = "123456";
const SESSION_KEY = "desk-session-v2";

export function sessionFromPerson(person: PersonRecord, activeDeskId?: string): DeskSession {
  const deskId = activeDeskId && person.deskIds.includes(activeDeskId) ? activeDeskId : person.deskIds[0]!;
  return {
    personId: person.id,
    name: person.name,
    handle: person.email ?? (person.mobile ? `+91 ${person.mobile}` : person.id),
    method: "otp",
    deskIds: person.deskIds,
    activeDeskId: deskId,
  };
}

export function loadSession(): DeskSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DeskSession;
    if (!parsed?.personId || !parsed?.name || !parsed?.handle) return null;
    const dir = loadDirectory();
    const person =
      personById(dir, parsed.personId) ??
      (parsed.personId === "person-demo-admin" ? personById(dir, ADMIN_PERSON_ID) : null);
    if (loginBlockReason(person) || !person) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return sessionFromPerson(person, parsed.activeDeskId);
  } catch {
    return null;
  }
}

export function persistSession(session: DeskSession | null) {
  try {
    if (!session) sessionStorage.removeItem(SESSION_KEY);
    else sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* private mode */
  }
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return "D";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isIndianMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(digitsOf(value));
}
