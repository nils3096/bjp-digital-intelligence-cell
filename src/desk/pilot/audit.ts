/** Append-only decision log. */

export type AuditEvent = {
  id: string;
  prevHash: string;
  hash: string;
  at: string;
  actorRole: number;
  desk: "party" | "government";
  action: string;
  detail: string;
  revision?: number;
};

async function sha256(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export class AuditLog {
  private events: AuditEvent[] = [];
  private lastHash = "0";

  getAll(): readonly AuditEvent[] {
    return this.events;
  }

  async append(actorRole: number, desk: "party" | "government", action: string, detail: string, revision?: number) {
    const id = `ev-${this.events.length + 1}`;
    const at = new Date().toISOString();
    const body = JSON.stringify({ id, prevHash: this.lastHash, at, actorRole, desk, action, detail, revision });
    const hash = await sha256(body);
    const ev: AuditEvent = { id, prevHash: this.lastHash, hash, at, actorRole, desk, action, detail, revision };
    this.lastHash = hash;
    this.events.push(ev);
    return ev;
  }

  async verify(): Promise<{ ok: boolean; at?: number }> {
    let prev = "0";
    for (let i = 0; i < this.events.length; i++) {
      const ev = this.events[i]!;
      if (ev.prevHash !== prev) return { ok: false, at: i };
      const body = JSON.stringify({
        id: ev.id,
        prevHash: ev.prevHash,
        at: ev.at,
        actorRole: ev.actorRole,
        desk: ev.desk,
        action: ev.action,
        detail: ev.detail,
        revision: ev.revision,
      });
      const hash = await sha256(body);
      if (hash !== ev.hash) return { ok: false, at: i };
      prev = ev.hash;
    }
    return { ok: true };
  }

  /** Attempt tamper — must fail verification. */
  tamperAttempt(index: number): boolean {
    if (!this.events[index]) return false;
    (this.events[index] as { detail: string }).detail += " [tampered]";
    return true;
  }
}

export const globalAudit = new AuditLog();