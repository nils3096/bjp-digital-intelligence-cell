"""Build Maharashtra 288-AC JSON from ECI 2024 candidate CSV + AC/district list."""

from __future__ import annotations

import csv
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LIST_TXT = Path(
    r"C:\Users\niles\.cursor\projects\e-ws\agent-tools\4d8f810e-9693-482f-acfc-58c70f6fe208.txt"
)
RESULTS_CSV = Path(
    r"C:\Users\niles\.cursor\projects\e-ws\agent-tools\bf2433d7-3a26-4bfa-ab1e-30895eacc4d0.txt"
)
OUT = ROOT / "src" / "desk" / "data" / "states" / "maharashtra" / "assembly-constituencies.json"

DISTRICT_ALIASES = {
    "nandurabar": "nandurbar",
    "amaravati": "amravati",
    "gondiya": "gondia",
    "mumbai city": "mumbai",
    "mumbai suburban": "mumbai suburban",
}

GEO_ID = {
    "mumbai": "mh-mumbai-city",
    "mumbai suburban": "mh-mumbai-suburban",
}


def district_key(raw: str) -> str:
    key = re.sub(r"\s+", " ", raw.strip().lower())
    return DISTRICT_ALIASES.get(key, key)


def district_geo_id(key: str) -> str:
    if key in GEO_ID:
        return GEO_ID[key]
    return "mh-" + key.replace(" ", "-")


def parse_reserved(name: str) -> tuple[str, str | None]:
    reserved = None
    if re.search(r"\(ST\)", name, re.I):
        reserved = "ST"
    elif re.search(r"\(SC\)", name, re.I):
        reserved = "SC"
    clean = re.sub(r"\s*\((ST|SC)\)\s*", " ", name, flags=re.I)
    clean = re.sub(r"\s+", " ", clean).strip(" -")
    return clean, reserved


def party_id(party: str) -> str:
    p = party.lower()
    if "none of the above" in p:
        return "nota"
    if "bharatiya janata" in p:
        return "bjp"
    if "uddhav" in p:
        return "ssut"
    if "shiv sena" in p:
        return "shs"
    if "sharad" in p:
        return "ncpsp"
    if "nationalist congress" in p:
        return "ncp"
    if "indian national congress" in p:
        return "inc"
    return "other"


def parse_list() -> dict[int, dict]:
    rows: dict[int, dict] = {}
    for line in LIST_TXT.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*Map", line)
        if not m:
            continue
        ac_no = int(m.group(1))
        if ac_no < 1 or ac_no > 288:
            continue
        district_raw = m.group(2).strip()
        name_raw = m.group(3).strip()
        name, reserved = parse_reserved(name_raw)
        key = district_key(district_raw)
        rows[ac_no] = {
            "acNo": ac_no,
            "name": name,
            "reserved": reserved,
            "districtKey": key,
            "districtName": key.title() if key != "mumbai suburban" else "Mumbai Suburban",
            "districtGeoId": district_geo_id(key),
        }
    if key := rows.get(1):
        rows[1]["districtName"] = "Nandurbar"
    display = {
        "nandurbar": "Nandurbar",
        "amravati": "Amravati",
        "gondia": "Gondia",
        "mumbai": "Mumbai City",
        "mumbai suburban": "Mumbai Suburban",
        "ahmednagar": "Ahmednagar",
        "buldhana": "Buldhana",
        "osmanabad": "Osmanabad",
        "palghar": "Palghar",
        "raigad": "Raigad",
        "aurangabad": "Aurangabad",
    }
    for row in rows.values():
        row["districtName"] = display.get(row["districtKey"], row["districtKey"].title())
    return rows


def parse_results() -> dict[int, dict]:
    by_ac: dict[int, list[dict]] = defaultdict(list)
    with RESULTS_CSV.open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for raw in reader:
            try:
                ac_no = int(raw["constituency_no"])
            except (KeyError, TypeError, ValueError):
                continue
            party = (raw.get("party") or "").strip()
            if party.lower() == "none of the above":
                continue
            evm = int(raw.get("evm_votes") or 0)
            postal = int(raw.get("postal_votes") or 0)
            by_ac[ac_no].append(
                {
                    "name": (raw.get("candidate") or "").strip(),
                    "party": party,
                    "votes": evm + postal,
                }
            )
    out: dict[int, dict] = {}
    for ac_no, cands in by_ac.items():
        cands.sort(key=lambda c: c["votes"], reverse=True)
        win = cands[0]
        run = cands[1] if len(cands) > 1 else None
        out[ac_no] = {
            "winnerName": win["name"],
            "winnerParty": win["party"],
            "winnerPartyId": party_id(win["party"]),
            "winnerVotes": win["votes"],
            "runnerName": run["name"] if run else None,
            "runnerParty": run["party"] if run else None,
            "runnerVotes": run["votes"] if run else None,
            "margin": (win["votes"] - run["votes"]) if run else None,
        }
    return out


def main() -> None:
    seats = parse_list()
    results = parse_results()
    missing_list = [n for n in range(1, 289) if n not in seats]
    missing_res = [n for n in range(1, 289) if n not in results]
    if missing_list:
        raise SystemExit(f"missing AC numbers in list: {missing_list[:20]} ({len(missing_list)})")
    if missing_res:
        raise SystemExit(f"missing AC numbers in results: {missing_res[:20]} ({len(missing_res)})")

    constituencies = []
    for n in range(1, 289):
        row = {**seats[n], **results[n]}
        constituencies.append(row)

    payload = {
        "source": {
            "seats": "CEO Maharashtra / ECI delimitation — 288 Vidhan Sabha constituencies",
            "results": "ECI Maharashtra Legislative Assembly 2024 candidate-level counts",
            "resultsDataset": "https://github.com/thecont1/india-votes-data/blob/main/data/csv/2024Assembly-MH.csv",
        },
        "electionYear": 2024,
        "totalSeats": 288,
        "constituencies": constituencies,
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {len(constituencies)} seats → {OUT}")
    print("districts", len({c["districtKey"] for c in constituencies}))


if __name__ == "__main__":
    main()
