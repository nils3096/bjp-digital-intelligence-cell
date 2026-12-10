import { useMemo, useState } from "react";
import type { DeskBundle } from "./i18n";
import type { DirectoryState, PersonKind } from "./directory";
import {
  DEFAULT_PARTY_ID,
  POLITICAL_PROFILE_CONFIG,
  categoryNeedsLocalBody,
  categoryNeedsWing,
  creditCapForLevel,
  filterPositions,
  geographiesByParent,
} from "./politicalProfileConfig";
import { inferDeskIdsForInvite, type NewPersonInput } from "./directory";

export type PoliticalProfileDraft = NewPersonInput & {
  firstName: string;
  middleName: string;
  lastName: string;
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

const emptyDraft = (defaultDeskId: string): PoliticalProfileDraft => ({
  firstName: "",
  middleName: "",
  lastName: "",
  email: "",
  mobile: "",
  kind: "member",
  deskIds: defaultDeskId ? [defaultDeskId] : [],
  groupIds: [],
  partyId: DEFAULT_PARTY_ID,
  categoryId: "",
  levelId: "",
  wingId: "",
  positionId: "",
  stateGeoId: "",
  districtGeoId: "",
  assemblyGeoId: "",
  localBodyTypeId: "",
  municipalityGeoId: "",
  wardGeoId: "",
});

type Props = {
  bundle: DeskBundle;
  directory: DirectoryState;
  defaultDeskId: string;
  onSave: (draft: PoliticalProfileDraft) => { ok: true } | { ok: false; error: string };
};

export function DeskPoliticalProfileForm({ bundle, directory, defaultDeskId, onSave }: Props) {
  const p = bundle.view.directory.profile;
  const [draft, setDraft] = useState(() => emptyDraft(defaultDeskId));
  const [error, setError] = useState("");

  const positions = useMemo(
    () =>
      filterPositions({
        partyId: draft.partyId,
        categoryId: draft.categoryId,
        levelId: draft.levelId,
        wingId: draft.wingId,
        localBodyTypeId: draft.localBodyTypeId,
      }),
    [draft],
  );

  const districts = useMemo(
    () => (draft.stateGeoId ? geographiesByParent(draft.stateGeoId, "district") : []),
    [draft.stateGeoId],
  );
  const assemblies = useMemo(
    () => (draft.districtGeoId ? geographiesByParent(draft.districtGeoId, "assembly") : []),
    [draft.districtGeoId],
  );
  const municipalities = useMemo(
    () => (draft.districtGeoId ? geographiesByParent(draft.districtGeoId, "municipality") : []),
    [draft.districtGeoId],
  );
  const wards = useMemo(
    () => (draft.municipalityGeoId ? geographiesByParent(draft.municipalityGeoId, "ward") : []),
    [draft.municipalityGeoId],
  );

  const creditHint = draft.levelId ? creditCapForLevel(draft.levelId) : null;
  const showWing = categoryNeedsWing(draft.categoryId);
  const showLocalBody = categoryNeedsLocalBody(draft.categoryId);

  const set = <K extends keyof PoliticalProfileDraft>(key: K, value: PoliticalProfileDraft[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "categoryId" || key === "levelId" || key === "wingId" || key === "localBodyTypeId") {
        next.positionId = "";
      }
      if (key === "stateGeoId") {
        next.districtGeoId = "";
        next.assemblyGeoId = "";
        next.municipalityGeoId = "";
        next.wardGeoId = "";
      }
      if (key === "districtGeoId") {
        next.assemblyGeoId = "";
        next.municipalityGeoId = "";
        next.wardGeoId = "";
      }
      if (key === "categoryId") {
        next.wingId = "";
        next.localBodyTypeId = "";
      }
      return next;
    });
  };

  const submit = () => {
    const result = onSave({
      ...draft,
      partyId: DEFAULT_PARTY_ID,
      deskIds: inferDeskIdsForInvite(draft, directory),
      groupIds: [],
    });
    if (!result.ok) {
      const d = bundle.view.directory;
      setError(d.errors[result.error as keyof typeof d.errors] ?? d.errors.name);
      return;
    }
    setError("");
    setDraft(emptyDraft(defaultDeskId));
  };

  return (
    <div className="desk-profile-form">
      <fieldset className="desk-profile-section">
        <legend>{p.sectionPersonal}</legend>
        <div className="desk-directory-form desk-directory-form--wide">
          <input value={draft.firstName} onChange={(e) => set("firstName", e.target.value)} placeholder={p.firstName} required />
          <input value={draft.middleName} onChange={(e) => set("middleName", e.target.value)} placeholder={p.middleName} />
          <input value={draft.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder={p.lastName} required />
          <input value={draft.mobile} onChange={(e) => set("mobile", e.target.value)} placeholder={bundle.view.directory.personMobile} />
          <input value={draft.email} onChange={(e) => set("email", e.target.value)} placeholder={bundle.view.directory.personEmail} />
          <label className="desk-directory-field">
            {p.accountRole}
            <select value={draft.kind} onChange={(e) => set("kind", e.target.value as PersonKind)}>
              <option value="member">{bundle.view.directory.kindMember}</option>
              <option value="admin">{bundle.view.directory.kindAdmin}</option>
            </select>
          </label>
        </div>
      </fieldset>

      <fieldset className="desk-profile-section">
        <legend>{p.sectionPolitical}</legend>
        <p className="desk-profile-party-fixed">{p.partyBjpOnly}</p>
        <div className="desk-directory-form desk-directory-form--wide">
          <label className="desk-directory-field">
            {p.positionCategory}
            <select value={draft.categoryId} onChange={(e) => set("categoryId", e.target.value)} required>
              <option value="">{p.select}</option>
              {POLITICAL_PROFILE_CONFIG.positionCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="desk-directory-field">
            {p.leadershipLevel}
            <select value={draft.levelId} onChange={(e) => set("levelId", e.target.value)} required>
              <option value="">{p.select}</option>
              {POLITICAL_PROFILE_CONFIG.leadershipLevels.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  {lvl.name}
                </option>
              ))}
            </select>
          </label>
          {showWing && (
            <label className="desk-directory-field">
              {p.wingCell}
              <select value={draft.wingId} onChange={(e) => set("wingId", e.target.value)} required>
                <option value="">{p.select}</option>
                {POLITICAL_PROFILE_CONFIG.wingsCells.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </fieldset>

      <fieldset className="desk-profile-section">
        <legend>{p.sectionPosition}</legend>
        <div className="desk-directory-form desk-directory-form--wide">
          <label className="desk-directory-field desk-profile-field-wide">
            {p.position}
            <select value={draft.positionId} onChange={(e) => set("positionId", e.target.value)} required disabled={!positions.length}>
              <option value="">{positions.length ? p.select : p.noPositions}</option>
              {positions.map((pos) => (
                <option key={pos.id} value={pos.id}>
                  {pos.name}
                </option>
              ))}
            </select>
          </label>
          {creditHint != null && <p className="desk-profile-credit-hint">{p.creditCapHint.replace("{n}", String(creditHint))}</p>}
        </div>
      </fieldset>

      <fieldset className="desk-profile-section">
        <legend>{p.sectionGeography}</legend>
        <div className="desk-directory-form desk-directory-form--wide">
          <label className="desk-directory-field">
            {p.state}
            <select value={draft.stateGeoId} onChange={(e) => set("stateGeoId", e.target.value)}>
              <option value="">{p.select}</option>
              {geographiesByParent(null, "state").map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <label className="desk-directory-field">
            {p.district}
            <select value={draft.districtGeoId} onChange={(e) => set("districtGeoId", e.target.value)} disabled={!districts.length}>
              <option value="">{p.select}</option>
              {districts.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <label className="desk-directory-field">
            {p.assemblyConstituency}
            <select value={draft.assemblyGeoId} onChange={(e) => set("assemblyGeoId", e.target.value)} disabled={!assemblies.length}>
              <option value="">{p.optional}</option>
              {assemblies.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          {showLocalBody && (
            <>
              <label className="desk-directory-field">
                {p.localBodyType}
                <select value={draft.localBodyTypeId} onChange={(e) => set("localBodyTypeId", e.target.value)}>
                  <option value="">{p.select}</option>
                  {POLITICAL_PROFILE_CONFIG.localBodyTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="desk-directory-field">
                {p.municipality}
                <select
                  value={draft.municipalityGeoId}
                  onChange={(e) => set("municipalityGeoId", e.target.value)}
                  disabled={!municipalities.length}
                >
                  <option value="">{p.optional}</option>
                  {municipalities.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="desk-directory-field">
                {p.ward}
                <select value={draft.wardGeoId} onChange={(e) => set("wardGeoId", e.target.value)} disabled={!wards.length}>
                  <option value="">{p.optional}</option>
                  {wards.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>
      </fieldset>

      <div className="desk-profile-actions">
        <button type="button" className="primary" onClick={submit}>
          {bundle.view.directory.savePerson}
        </button>
      </div>
      {error && <p className="desk-auth-error">{error}</p>}
    </div>
  );
}