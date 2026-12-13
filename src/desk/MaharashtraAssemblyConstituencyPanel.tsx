import { useState } from "react";
import { AssemblyPartySymbol } from "./AssemblyPartySymbol";
import {
  maharashtraAssembliesForDistrict,
  type AssemblyConstituency,
} from "./data/demographics";

type Copy = {
  listTitle: string;
  listHint: string;
  clear: string;
  mlaLabel: string;
  votesLabel: string;
  marginLabel: string;
  reservedSc: string;
  reservedSt: string;
};

type Props = {
  districtName: string;
  selectedAcNo: number | null;
  onSelect: (acNo: number | null) => void;
  copy: Copy;
  formatCount: (n: number) => string;
  defaultOpen?: boolean;
};

function displayName(raw: string): string {
  return raw.toLowerCase().replace(/(^|[\s.'(-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

function reservedLabel(row: AssemblyConstituency, copy: Copy): string | null {
  if (row.reserved === "SC") return copy.reservedSc;
  if (row.reserved === "ST") return copy.reservedSt;
  return null;
}

export function MaharashtraAssemblyConstituencyPanel({
  districtName,
  selectedAcNo,
  onSelect,
  copy,
  formatCount,
  defaultOpen = false,
}: Props) {
  const seats = maharashtraAssembliesForDistrict(districtName);
  const selected = seats.find((row) => row.acNo === selectedAcNo) ?? null;
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className={`desk-mh-ac-panel${open ? " is-open" : ""}`} aria-labelledby="desk-mh-ac-title">
      <div className="desk-mh-ac-head">
        <button
          type="button"
          className="desk-mh-ac-toggle"
          aria-expanded={open}
          aria-controls="desk-mh-ac-body"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="desk-mh-ac-arrow" aria-hidden />
          <h3 id="desk-mh-ac-title" className="desk-maha-demo-chart-title">
            {copy.listTitle}
          </h3>
        </button>
        {open ? <p className="desk-mh-ac-hint">{copy.listHint}</p> : null}
      </div>
      {open ? (
      <ul id="desk-mh-ac-body" className="desk-mh-ac-list">
        {seats.map((row) => {
          const on = row.acNo === selectedAcNo;
          const reserved = reservedLabel(row, copy);
          return (
            <li key={row.acNo}>
              <button
                type="button"
                className={`desk-mh-ac-chip desk-mh-ac-chip--${row.winnerPartyId}${on ? " is-on" : ""}`}
                aria-pressed={on}
                aria-label={`${row.name}, ${row.winnerParty}`}
                onClick={() => onSelect(on ? null : row.acNo)}
              >
                <AssemblyPartySymbol partyId={row.winnerPartyId} partyName={row.winnerParty} />
                <span className="desk-mh-ac-name">
                  {row.name}
                  {reserved ? <em>{reserved}</em> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      ) : null}

      {open && selected ? (
        <article className="desk-mh-ac-result">
          {reservedLabel(selected, copy) ? (
            <p className="desk-mh-ac-result-kicker">{reservedLabel(selected, copy)}</p>
          ) : null}
          <h4 className="desk-mh-ac-result-title">{selected.name}</h4>
          <dl className="desk-mh-ac-result-grid">
            <div>
              <dt>{copy.mlaLabel}</dt>
              <dd>
                {displayName(selected.winnerName)}
                <span className="desk-mh-ac-result-party">{selected.winnerParty}</span>
              </dd>
            </div>
            <div>
              <dt>{copy.votesLabel}</dt>
              <dd>{formatCount(selected.winnerVotes)}</dd>
            </div>
            {selected.margin != null ? (
              <div>
                <dt>{copy.marginLabel}</dt>
                <dd>
                  {formatCount(selected.margin)}
                  {selected.runnerName ? (
                    <span className="desk-mh-ac-result-party">
                      {displayName(selected.runnerName)} · {selected.runnerParty}
                    </span>
                  ) : null}
                </dd>
              </div>
            ) : null}
          </dl>
          <button type="button" className="desk-mh-ac-clear" onClick={() => onSelect(null)}>
            {copy.clear}
          </button>
        </article>
      ) : null}
    </section>
  );
}
