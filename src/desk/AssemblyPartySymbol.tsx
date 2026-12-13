import type { ReactNode } from "react";
import type { AssemblyPartyId } from "./data/demographics";
import { deskAsset } from "./siteUrl";

type Props = {
  partyId: AssemblyPartyId;
  partyName: string;
};

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="desk-mh-ac-symbol">
      {children}
    </svg>
  );
}

export function AssemblyPartySymbol({ partyId, partyName }: Props) {
  return (
    <span className="desk-mh-ac-party" title={partyName} aria-label={partyName}>
      {partyId === "bjp" ? (
        <img
          className="desk-mh-ac-symbol desk-mh-ac-symbol-img"
          src={deskAsset("party-bjp.png")}
          alt=""
          width={22}
          height={22}
          decoding="async"
          draggable={false}
        />
      ) : null}
      {partyId === "shs" ? (
        <img
          className="desk-mh-ac-symbol desk-mh-ac-symbol-img"
          src={deskAsset("party-shivsena.png")}
          alt=""
          width={22}
          height={22}
          decoding="async"
          draggable={false}
        />
      ) : null}
      {partyId === "ssut" ? (
        <img
          className="desk-mh-ac-symbol desk-mh-ac-symbol-img"
          src={deskAsset("party-ss-ubt.png")}
          alt=""
          width={22}
          height={22}
          decoding="async"
          draggable={false}
        />
      ) : null}
      {partyId === "ncp" ? (
        <img
          className="desk-mh-ac-symbol desk-mh-ac-symbol-img"
          src={deskAsset("party-ncp.png")}
          alt=""
          width={22}
          height={22}
          decoding="async"
          draggable={false}
        />
      ) : null}
      {partyId === "ncpsp" ? (
        <img
          className="desk-mh-ac-symbol desk-mh-ac-symbol-img"
          src={deskAsset("party-ncp-sp.png")}
          alt=""
          width={22}
          height={22}
          decoding="async"
          draggable={false}
        />
      ) : null}
      {partyId === "inc" ? (
        <img
          className="desk-mh-ac-symbol desk-mh-ac-symbol-img"
          src={deskAsset("party-inc.png")}
          alt=""
          width={22}
          height={22}
          decoding="async"
          draggable={false}
        />
      ) : null}
      {partyId === "other" ? (
        <Icon>
          <path
            fill="currentColor"
            d="M12 3.2 14.2 9h6.2l-5 3.8 1.9 6-5.3-3.6-5.3 3.6 1.9-6-5-3.8h6.2L12 3.2Z"
          />
        </Icon>
      ) : null}
    </span>
  );
}
