import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ADMIN_PERSON_ID, effectiveCreditCap, maskMobileDisplay, type PersonRecord } from "./directory";
import { useDesk } from "./deskStore";
import { assignmentLabels } from "./profileLabels";
import { geographiesByParent, POLITICAL_PROFILE_CONFIG } from "./politicalProfileConfig";

type Filters = {
  q: string;
  categoryId: string;
  levelId: string;
  positionId: string;
  stateGeoId: string;
  status: string;
};

const emptyFilters = (): Filters => ({
  q: "",
  categoryId: "",
  levelId: "",
  positionId: "",
  stateGeoId: "",
  status: "",
});

function matchesFilters(person: PersonRecord, f: Filters): boolean {
  const asn = person.assignments?.find((a) => a.status === "active");
  const labels = assignmentLabels(asn);
  const q = f.q.trim().toLowerCase();
  if (q) {
    const blob = [
      person.name,
      person.email,
      person.mobile,
      labels.party,
      labels.category,
      labels.level,
      labels.position,
      labels.state,
      labels.assembly,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    for (const tok of tokens) {
      if (!blob.includes(tok)) return false;
    }
  }
  if (f.categoryId && asn?.categoryId !== f.categoryId) return false;
  if (f.levelId && asn?.levelId !== f.levelId) return false;
  if (f.positionId && asn?.positionId !== f.positionId) return false;
  if (f.stateGeoId && asn?.stateGeoId !== f.stateGeoId) return false;
  if (f.status && person.status !== f.status) return false;
  return true;
}

export function DeskMembersDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    directory,
    bundle,
    setIssuedStatus,
    removeIssuedPerson,
    updatePersonContact,
    adminSendLoginOtp,
    digit,
    session,
  } = useDesk();
  const m = bundle.view.directory.members;
  const d = bundle.view.directory;
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [filters, setFilters] = useState(emptyFilters);
  const [flash, setFlash] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      setFilters(emptyFilters());
      setFlash("");
    }
  }, [open]);

  const people = useMemo(() => {
    const filtered = directory.people.filter((p) => matchesFilters(p, filters));
    if (!session?.personId) return filtered;
    return [...filtered].sort((a, b) => {
      if (a.id === session.personId) return -1;
      if (b.id === session.personId) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [directory.people, filters, session?.personId]);

  const positionsForFilter = useMemo(() => {
    if (!filters.categoryId || !filters.levelId) return POLITICAL_PROFILE_CONFIG.positions;
    return POLITICAL_PROFILE_CONFIG.positions.filter(
      (p) => p.categoryId === filters.categoryId && p.levelIds.includes(filters.levelId),
    );
  }, [filters.categoryId, filters.levelId]);

  const setF = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "categoryId" || key === "levelId") next.positionId = "";
      return next;
    });
  };

  const onSendOtp = (person: PersonRecord) => {
    const result = adminSendLoginOtp(person.id);
    setFlash(result.ok ? m.otpSent.replace("{name}", person.name) : d.errors.identity);
  };

  const onChangeEmail = (person: PersonRecord) => {
    const next = window.prompt(m.changeEmailPrompt, person.email ?? "");
    if (next === null) return;
    const result = updatePersonContact(person.id, { email: next });
    if (!result.ok) {
      setFlash(d.errors[result.error as keyof typeof d.errors] ?? m.contactError);
      return;
    }
    setFlash(m.contactUpdated.replace("{name}", person.name));
  };

  const onChangeMobile = (person: PersonRecord) => {
    const next = window.prompt(m.changeMobilePrompt, person.mobile ?? "");
    if (next === null) return;
    const result = updatePersonContact(person.id, { mobile: next });
    if (!result.ok) {
      setFlash(d.errors[result.error as keyof typeof d.errors] ?? m.contactError);
      return;
    }
    setFlash(m.contactUpdated.replace("{name}", person.name));
  };

  const formatContact = (person: PersonRecord) => {
    const parts: string[] = [];
    if (person.email) parts.push(person.email);
    const mobile = maskMobileDisplay(person.mobile);
    if (mobile) parts.push(mobile);
    return parts.length ? parts.join(" · ") : "—";
  };

  if (!open) return null;

  return (
    <dialog ref={ref} className="desk-dialog desk-members-dialog" aria-labelledby={titleId} onClose={onClose}>
      <header className="desk-members-head">
        <div>
          <h2 id={titleId}>{m.title}</h2>
          <p className="desk-muted">{m.subtitle}</p>
        </div>
        <button type="button" className="desk-dialog-close" onClick={onClose}>
          {m.close}
        </button>
      </header>

      <div className="desk-members-filters">
        <input
          type="search"
          value={filters.q}
          onChange={(e) => setF("q", e.target.value)}
          placeholder={m.searchPlaceholder}
          aria-label={m.searchPlaceholder}
        />
        <select value={filters.categoryId} onChange={(e) => setF("categoryId", e.target.value)} aria-label={m.filterCategory}>
          <option value="">{m.filterAll.replace("{label}", m.filterCategory)}</option>
          {POLITICAL_PROFILE_CONFIG.positionCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={filters.levelId} onChange={(e) => setF("levelId", e.target.value)} aria-label={m.filterLevel}>
          <option value="">{m.filterAll.replace("{label}", m.filterLevel)}</option>
          {POLITICAL_PROFILE_CONFIG.leadershipLevels.map((lvl) => (
            <option key={lvl.id} value={lvl.id}>
              {lvl.name}
            </option>
          ))}
        </select>
        <select value={filters.positionId} onChange={(e) => setF("positionId", e.target.value)} aria-label={m.filterPosition}>
          <option value="">{m.filterAll.replace("{label}", m.filterPosition)}</option>
          {positionsForFilter.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select value={filters.stateGeoId} onChange={(e) => setF("stateGeoId", e.target.value)} aria-label={m.filterState}>
          <option value="">{m.filterAll.replace("{label}", m.filterState)}</option>
          {geographiesByParent(null, "state").map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <select value={filters.status} onChange={(e) => setF("status", e.target.value)} aria-label={m.filterStatus}>
          <option value="">{m.filterAll.replace("{label}", m.filterStatus)}</option>
          <option value="active">{d.status.active}</option>
          <option value="invited">{d.status.invited}</option>
          <option value="disabled">{d.status.disabled}</option>
        </select>
      </div>

      {flash ? <p className="desk-members-flash">{flash}</p> : null}

      <div className="desk-members-list">
        {people.length === 0 ? (
          <p className="desk-muted">{m.noResults}</p>
        ) : (
          people.map((person) => {
            const asn = person.assignments?.find((a) => a.status === "active");
            const L = assignmentLabels(asn);
            const cap = effectiveCreditCap(person);
            const left = Math.max(0, cap - person.creditsUsed);
            const isYou = session?.personId === person.id;
            return (
              <article key={person.id} className={`desk-member-card${isYou ? " is-you" : ""}`}>
                <header className="desk-member-card-head">
                  <div>
                    <strong>
                      {person.name}
                      {isYou ? <span className="desk-member-you">{m.youLabel}</span> : null}
                    </strong>
                    <small>
                      {formatContact(person)} · {person.kind === "admin" ? d.kindAdmin : d.kindMember} · {d.status[person.status]}
                    </small>
                  </div>
                  <span className="desk-member-credits">
                    {d.creditsLeft.replace("{n}", digit(left))} / {digit(cap)}
                  </span>
                </header>
                <dl className="desk-member-meta">
                  <div>
                    <dt>{m.fieldLevel}</dt>
                    <dd>{L.level}</dd>
                  </div>
                  <div>
                    <dt>{m.fieldCategory}</dt>
                    <dd>{L.category}</dd>
                  </div>
                  <div>
                    <dt>{m.fieldPosition}</dt>
                    <dd>{L.position}</dd>
                  </div>
                  <div>
                    <dt>{m.fieldParty}</dt>
                    <dd>{L.party}</dd>
                  </div>
                  <div>
                    <dt>{m.fieldState}</dt>
                    <dd>{L.state}</dd>
                  </div>
                  <div>
                    <dt>{m.fieldAssembly}</dt>
                    <dd>{L.assembly}</dd>
                  </div>
                </dl>
                {person.id !== ADMIN_PERSON_ID && (
                  <footer className="desk-member-actions">
                    <button type="button" onClick={() => onSendOtp(person)}>
                      {m.sendOtp}
                    </button>
                    <button type="button" onClick={() => onChangeEmail(person)}>
                      {m.changeEmail}
                    </button>
                    <button type="button" onClick={() => onChangeMobile(person)}>
                      {m.changeMobile}
                    </button>
                    {!isYou ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setIssuedStatus(person.id, person.status === "disabled" ? "invited" : "disabled")
                          }
                        >
                          {person.status === "disabled" ? d.enable : d.disable}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(d.removeConfirm.replace("{name}", person.name))) {
                              removeIssuedPerson(person.id);
                            }
                          }}
                        >
                          {d.remove}
                        </button>
                      </>
                    ) : null}
                  </footer>
                )}
              </article>
            );
          })
        )}
      </div>
    </dialog>
  );
}