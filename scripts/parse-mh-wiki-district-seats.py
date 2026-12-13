"""Parse saved Wikipedia markdown dumps into district-year seat totals."""
from __future__ import annotations

import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/desk/data/states/maharashtra/assembly-history-by-district.json"
AC_2024 = ROOT / "src/desk/data/states/maharashtra/assembly-constituencies.json"
HISTORY = ROOT / "src/desk/data/states/maharashtra/assembly-history.json"
DUMPS = Path(r"C:\Users\niles\.cursor\projects\e-ws\agent-tools")

FILES = {
    1962: "3ceb7489-f6c3-4959-8403-e80983910aad.txt",
    1967: "6b194d34-3234-45e6-973c-d80c773600b6.txt",
    1972: "28ac7367-1ceb-436f-b7fa-3c98692d902a.txt",
    1978: "15789f63-f763-4538-ab41-b15ce71a856f.txt",
    1980: "3370b64d-757f-4c46-88d6-928bcc52a946.txt",
    1985: "91cbf9db-1645-4913-baa7-a450b233b923.txt",
    1990: "0d0de302-c246-409e-93bb-4f94aa5da021.txt",
    1995: "c86918c0-20d0-4fee-8c99-03149167418c.txt",
    1999: "bec55ad4-04bf-41ec-bd7c-08d4c4b0b0f1.txt",
    2009: "06cdff05-5200-40e1-96be-4ccc9ebf4784.txt",
    2014: "0a7e6cda-3705-4633-a387-a56abd6da7ed.txt",
    2019: "961fe083-3d64-43a3-83b2-9583341cccc2.txt",
}

DISTRICT_ALIAS = {
    "poona": "pune",
    "pune": "pune",
    "sholapur": "solapur",
    "solapur": "solapur",
    "ahmadnagar": "ahmednagar",
    "ahmednagar": "ahmednagar",
    "thana": "thane",
    "thane": "thane",
    "kolaba": "raigad",
    "raigarh": "raigad",
    "raigad": "raigad",
    "greater bombay": "mumbai",
    "bombay": "mumbai",
    "mumbai": "mumbai",
    "mumbai city": "mumbai",
    "mumbai suburban": "mumbai suburban",
    "suburban mumbai": "mumbai suburban",
    "buldana": "buldhana",
    "buldhana": "buldhana",
    "amravathi": "amravati",
    "amravati": "amravati",
    "yeotmal": "yavatmal",
    "yavatmal": "yavatmal",
    "bhir": "beed",
    "beed": "beed",
    "bid": "beed",
    "nasik": "nashik",
    "nashik": "nashik",
    "chanda": "chandrapur",
    "chandrapur": "chandrapur",
    "gondiya": "gondia",
    "gondia": "gondia",
    "osmanabad": "osmanabad",
    "dharashiv": "osmanabad",
    "aurangabad": "aurangabad",
    "chhatrapati sambhajinagar": "aurangabad",
    "dhulia": "dhule",
    "dhule": "dhule",
    "jalgoan": "jalgaon",
    "jalgaon": "jalgaon",
    "sangli": "sangli",
    "satara": "satara",
    "kolhapur": "kolhapur",
    "ratnagiri": "ratnagiri",
    "sindhudurg": "sindhudurg",
    "nandurbar": "nandurbar",
    "nanded": "nanded",
    "parbhani": "parbhani",
    "hingoli": "hingoli",
    "jalna": "jalna",
    "latur": "latur",
    "akola": "akola",
    "washim": "washim",
    "wardha": "wardha",
    "nagpur": "nagpur",
    "bhandara": "bhandara",
    "gadchiroli": "gadchiroli",
    "palghar": "palghar",
    "dhulia-nandurbar": "dhule",
}

COMBINED = {
    "dhulia-nandurbar": ["dhule", "nandurbar"],
}

KNOWN_PARTIES = {
    "inc": "inc",
    "inc(i)": "inc",
    "inc(u)": "inc",
    "indian national congress": "inc",
    "congress": "inc",
    "bjp": "bjp",
    "bharatiya janata party": "bjp",
    "shs": "shs",
    "ss": "shs",
    "shiv sena": "shs",
    "shivsena": "shs",
    "ss(ubt)": "ssut",
    "ss ubt": "ssut",
    "shiv sena (ubt)": "ssut",
    "ncp": "ncp",
    "nationalist congress party": "ncp",
    "ncp (sp)": "ncpsp",
    "ncp sp": "ncpsp",
    "ncp(sp)": "ncpsp",
    "ind": "other",
    "independent": "other",
    "pwpi": "other",
    "pwp": "other",
    "psp": "other",
    "cpi": "other",
    "cpi(m)": "other",
    "cpm": "other",
    "rpi": "other",
    "mns": "other",
    "aimim": "other",
    "swa": "other",
    "abjs": "other",
    "bjs": "other",
    "ssp": "other",
    "jd": "other",
    "sp": "other",
    "npp": "other",
}


def empty() -> dict[str, int]:
    return {"total": 0, "bjp": 0, "shs": 0, "ssut": 0, "ncp": 0, "ncpsp": 0, "inc": 0, "other": 0}


def norm_name(name: str) -> str:
    s = name.lower()
    s = re.sub(r"\((sc|st)\)", "", s)
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def norm_district(name: str) -> str | None:
    raw = re.sub(r"\s+", " ", name.lower().replace("district", "").replace("division", "").strip(" -"))
    raw = raw.replace("–", "-").replace("—", "-")
    if raw in COMBINED:
        return raw
    return DISTRICT_ALIAS.get(raw)


def map_party(label: str) -> str | None:
    s = re.sub(r"\s+", " ", label.lower()).strip()
    s = s.replace("[", "").split("]")[0].strip()
    if s in KNOWN_PARTIES:
        return KNOWN_PARTIES[s]
    if "ubt" in s:
        return "ssut"
    if "ncp" in s and "sp" in s:
        return "ncpsp"
    if "nationalist congress" in s or s == "ncp":
        return "ncp"
    if "congress" in s:
        return "inc"
    if "bharatiya janata" in s:
        return "bjp"
    if "shiv sena" in s:
        return "shs"
    if s in KNOWN_PARTIES:
        return KNOWN_PARTIES[s]
    # short all-caps party codes
    if re.fullmatch(r"[A-Za-z()]{2,12}", label.strip()):
        return "other"
    return None


def cells(line: str) -> list[str]:
    if not line.startswith("|"):
        return []
    return [c.strip() for c in line.strip().strip("|").split("|")]


def add_seat(bucket: dict[str, dict[str, int]], district: str, party: str) -> None:
    dests = COMBINED.get(district, [district])
    for d in dests:
        row = bucket.setdefault(d, empty())
        row["total"] += 1
        row[party] += 1


def parse_file(
    path: Path, name_map: dict[str, str], sticky: bool
) -> tuple[dict[str, dict[str, int]], dict[str, str]]:
    bucket: dict[str, dict[str, int]] = {}
    learned: dict[str, str] = {}
    current: str | None = None
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        cols = cells(line)
        if len(cols) < 2:
            continue
        if re.search(r"division", cols[0], re.I):
            continue
        if sticky and re.search(r"district", cols[0], re.I) and not re.match(r"^\d+$", cols[0]):
            current = norm_district(cols[0])
            continue
        dist_from_col = None
        if sticky and cols[0] and not re.match(r"^\d+$", cols[0]) and not re.search(r"%", cols[0]):
            dist_from_col = norm_district(cols[0])
        if dist_from_col:
            current = dist_from_col
        ac_name = None
        party = None
        if dist_from_col and len(cols) >= 6 and re.match(r"^\d+$", cols[1]):
            ac_name = cols[2]
            for col in cols[3:]:
                p = map_party(col)
                if p and col.lower() not in {"sc", "st"}:
                    party = p
                    break
        elif re.match(r"^\d+$", cols[0]) and len(cols) >= 5:
            ac_name = cols[1]
            for col in cols[2:]:
                p = map_party(col)
                if p and col.lower() not in {"sc", "st"}:
                    party = p
                    break
        elif sticky and cols[0] == "" and len(cols) >= 6 and re.match(r"^\d+$", cols[1]):
            ac_name = cols[2]
            for col in cols[3:]:
                p = map_party(col)
                if p and col.lower() not in {"sc", "st"}:
                    party = p
                    break
        if not ac_name or not party or not re.search(r"[A-Za-z]", ac_name):
            continue
        key = norm_name(ac_name)
        if not key:
            continue
        district = current if sticky else name_map.get(key)
        if district is None:
            continue
        if sticky and current:
            learned[key] = current
        add_seat(bucket, district, party)
    return bucket, learned


def from_2024() -> tuple[dict[str, dict[str, int]], dict[str, str]]:
    rows = json.loads(AC_2024.read_text(encoding="utf-8"))["constituencies"]
    bucket: dict[str, dict[str, int]] = {}
    names: dict[str, str] = {}
    for row in rows:
        add_seat(bucket, row["districtKey"], row["winnerPartyId"])
        names[norm_name(row["name"])] = row["districtKey"]
    return bucket, names


def main() -> None:
    census_by_election = {
        row["year"]: row["censusYear"] for row in json.loads(HISTORY.read_text(encoding="utf-8"))["elections"]
    }
    existing = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"byDistrict": {}}
    by_district: dict[str, dict[int, dict]] = defaultdict(dict)
    # keep 2004 from the HTML scrape (district column present)
    for dist, rows in existing.get("byDistrict", {}).items():
        for row in rows:
            if row["year"] == 2004:
                by_district[dist][2004] = row

    name_map: dict[str, str] = {}
    # Learn names from district-tagged years first
    for year in (1962, 2009, 2014, 2019):
        path = DUMPS / FILES[year]
        bucket, learned = parse_file(path, name_map, sticky=True)
        name_map.update(learned)
        print(f"{year} district-tagged seats {sum(v['total'] for v in bucket.values())} learned {len(learned)}")
        for dist, counts in bucket.items():
            by_district[dist][year] = {"year": year, "censusYear": census_by_election[year], **counts}

    ac2024, names2024 = from_2024()
    name_map.update(names2024)
    print(f"2024 ECI seats {sum(v['total'] for v in ac2024.values())}")
    for dist, counts in ac2024.items():
        by_district[dist][2024] = {"year": 2024, "censusYear": 2011, **counts}

    for year in (1967, 1972, 1978, 1980, 1985, 1990, 1995, 1999):
        path = DUMPS / FILES[year]
        bucket, _ = parse_file(path, name_map, sticky=False)
        print(f"{year} name-matched seats {sum(v['total'] for v in bucket.values())} districts {len(bucket)}")
        for dist, counts in bucket.items():
            by_district[dist][year] = {"year": year, "censusYear": census_by_election[year], **counts}

    out = {
        "source": {
            "wikipedia": "Wikipedia constituency tables for Maharashtra Vidhan Sabha elections, rolled up by district",
            "y2024": "ECI 2024 candidate-level winners grouped by current district",
        },
        "byDistrict": {
            dist: [by_district[dist][y] for y in sorted(by_district[dist])]
            for dist in sorted(by_district)
        },
    }
    OUT.write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
    print("wrote", OUT)
    print("pune", out["byDistrict"].get("pune"))


if __name__ == "__main__":
    main()
