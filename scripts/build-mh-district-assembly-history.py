"""Build district-year Vidhan Sabha seat totals from Wikipedia constituency tables + 2024 ECI JSON."""
from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/desk/data/states/maharashtra/assembly-history-by-district.json"
AC_2024 = ROOT / "src/desk/data/states/maharashtra/assembly-constituencies.json"
HISTORY = ROOT / "src/desk/data/states/maharashtra/assembly-history.json"

YEARS = [1962, 1967, 1972, 1978, 1980, 1985, 1990, 1995, 1999, 2004, 2009, 2014, 2019]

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
    "gondia": "gondia",
    "gadchiroli": "gadchiroli",
    "yavatmal": "yavatmal",
    "palghar": "palghar",
}

COMBINED = {
    "dhulia-nandurbar": ["dhule", "nandurbar"],
    "dhule-nandurbar": ["dhule", "nandurbar"],
}

PARTY_MAP = {
    "inc": "inc",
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
}


def norm_district(name: str) -> str | None:
    raw = re.sub(r"\s+", " ", name.lower().replace("district", "").replace("division", "").strip(" -"))
    raw = raw.replace("–", "-").replace("—", "-")
    if raw in COMBINED:
        return raw
    if raw in DISTRICT_ALIAS:
        return DISTRICT_ALIAS[raw]
    # "Pune district" already stripped
    for key, val in DISTRICT_ALIAS.items():
        if raw == key or raw.startswith(key + " "):
            return val
    return DISTRICT_ALIAS.get(raw)


def map_party(label: str) -> str:
    s = re.sub(r"\s+", " ", label.lower()).strip()
    s = s.replace("[", " ").split("]")[0]
    if s in PARTY_MAP:
        return PARTY_MAP[s]
    if "congress" in s and "nationalist" not in s:
        return "inc"
    if "bharatiya janata" in s or s == "bjp":
        return "bjp"
    if "ubt" in s:
        return "ssut"
    if "ncp" in s and "sp" in s:
        return "ncpsp"
    if s in {"ncp", "nationalist congress party"} or "nationalist congress" in s:
        return "ncp"
    if "shiv sena" in s or s in {"ss", "shs"}:
        return "shs"
    return "other"


class TableParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.tables: list[list[list[str]]] = []
        self._table: list[list[str]] | None = None
        self._row: list[str] | None = None
        self._cell: list[str] | None = None
        self._skip = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        ad = dict(attrs)
        if tag == "table":
            self._table = []
        elif tag == "tr" and self._table is not None:
            self._row = []
        elif tag in {"td", "th"} and self._row is not None:
            self._cell = []
            rs = ad.get("rowspan")
            self._skip = int(rs) if rs and rs.isdigit() else 1
        elif tag == "br" and self._cell is not None:
            self._cell.append(" ")

    def handle_endtag(self, tag: str) -> None:
        if tag in {"td", "th"} and self._cell is not None and self._row is not None:
            self._row.append(re.sub(r"\s+", " ", "".join(self._cell)).strip())
            self._cell = None
        elif tag == "tr" and self._row is not None and self._table is not None:
            if any(self._row):
                self._table.append(self._row)
            self._row = None
        elif tag == "table" and self._table is not None:
            if self._table:
                self.tables.append(self._table)
            self._table = None

    def handle_data(self, data: str) -> None:
        if self._cell is not None:
            self._cell.append(data)


def fetch_html(year: int) -> str:
    title = f"{year}_Maharashtra_Legislative_Assembly_election"
    url = (
        "https://en.wikipedia.org/w/api.php?action=parse&page="
        + urllib.parse.quote(title)
        + "&prop=text&format=json"
    )
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "DrishtikonDesk/1.0 (district assembly history; local research)"},
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    return payload["parse"]["text"]["*"]


def empty_counts() -> dict[str, int]:
    return {"total": 0, "bjp": 0, "shs": 0, "ssut": 0, "ncp": 0, "ncpsp": 0, "inc": 0, "other": 0}


def add_seat(bucket: dict[str, dict[str, int]], district: str, party: str) -> None:
    row = bucket.setdefault(district, empty_counts())
    row["total"] += 1
    row[party] = row.get(party, 0) + 1


def parse_year_tables(tables: list[list[list[str]]]) -> dict[str, dict[str, int]]:
    bucket: dict[str, dict[str, int]] = {}
    for table in tables:
        if len(table) < 8:
            continue
        header = " ".join(table[0] + (table[1] if len(table) > 1 else [])).lower()
        if "winner" not in header and "constituency" not in header and "candidate" not in header:
            continue
        current_district: str | None = None
        for row in table[1:]:
            cells = [c.strip() for c in row if c.strip() != ""]
            if not cells:
                continue
            joined = " ".join(row)
            # District-only header rows: "Poona District"
            if len(cells) <= 2 and re.search(r"district", joined, re.I):
                key = norm_district(re.sub(r"(?i)district", "", cells[0]))
                current_district = key
                continue
            # First cell is district name on some 2009+ tables
            maybe_dist = norm_district(cells[0]) if not re.match(r"^\d+$", cells[0]) else None
            if maybe_dist:
                current_district = maybe_dist
            if current_district is None:
                continue
            # Winner party: first 2–6 letter ALLCAPS-ish party token after the candidate
            party_label = None
            for cell in cells[2:]:
                token = cell.strip()
                if re.fullmatch(r"[A-Za-z(). \-]{2,40}", token) and not re.search(r"\d", token):
                    if token.lower() in {
                        "sc",
                        "st",
                        "none",
                    }:
                        continue
                    # skip names that look like people (3+ words)
                    if token.count(" ") >= 2 and token[0].isupper() and map_party(token) == "other":
                        continue
                    mapped = map_party(token)
                    if mapped != "other" or token.upper() in {
                        "IND",
                        "INC",
                        "BJP",
                        "NCP",
                        "SS",
                        "SHS",
                        "CPI",
                        "PSP",
                        "PWP",
                        "PWPI",
                        "RPI",
                        "MNS",
                        "AIMIM",
                        "SWA",
                        "ABJS",
                        "BJS",
                        "SSP",
                        "CPI(M)",
                        "CPM",
                    }:
                        party_label = token
                        break
            if not party_label:
                # fallback: cell that is a known abbreviation
                for cell in cells:
                    if cell.upper() in PARTY_MAP or cell.lower() in PARTY_MAP:
                        party_label = cell
                        break
            if not party_label:
                continue
            party = map_party(party_label)
            dest = COMBINED.get(current_district, [current_district])
            for d in dest:
                add_seat(bucket, d, party)
    return bucket


def parse_year(year: int) -> dict[str, dict[str, int]]:
    html = fetch_html(year)
    parser = TableParser()
    parser.feed(html)
    return parse_year_tables(parser.tables)


def from_2024() -> dict[str, dict[str, int]]:
    rows = json.loads(AC_2024.read_text(encoding="utf-8"))["constituencies"]
    bucket: dict[str, dict[str, int]] = {}
    for row in rows:
        add_seat(bucket, row["districtKey"], row["winnerPartyId"])
    return bucket


def main() -> None:
    census_by_election = {
        row["year"]: row["censusYear"] for row in json.loads(HISTORY.read_text(encoding="utf-8"))["elections"]
    }
    by_district: dict[str, list[dict]] = defaultdict(list)
    year_ok: dict[int, int] = {}

    for year in YEARS:
        print(f"fetch {year}...", flush=True)
        try:
            bucket = parse_year(year)
        except Exception as exc:
            print(f"  FAIL {year}: {exc}")
            bucket = {}
        total = sum(v["total"] for v in bucket.values())
        # combined districts are duplicated
        unique_total = total
        year_ok[year] = unique_total
        print(f"  seats tagged {unique_total} districts {len(bucket)}")
        for dist, counts in bucket.items():
            by_district[dist].append({"year": year, "censusYear": census_by_election[year], **counts})
        time.sleep(0.4)

    bucket_2024 = from_2024()
    print(f"2024 from ECI JSON: {sum(v['total'] for v in bucket_2024.values())} seats")
    for dist, counts in bucket_2024.items():
        by_district[dist].append({"year": 2024, "censusYear": 2011, **counts})

    out = {
        "source": {
            "pre2024": "Wikipedia constituency result tables for Maharashtra Vidhan Sabha elections, rolled up by district of the day",
            "y2024": "ECI 2024 candidate-level winners grouped by current district",
        },
        "byDistrict": {k: sorted(v, key=lambda r: r["year"]) for k, v in sorted(by_district.items())},
    }
    OUT.write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
    print("wrote", OUT)
    if "pune" in by_district:
        print("pune", by_district["pune"])


if __name__ == "__main__":
    main()
