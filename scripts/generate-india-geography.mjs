/**
 * Regenerate src/desk/config/geography/india-states-districts.json from upstream data.
 * Run: node scripts/generate-india-geography.mjs
 */
import fs from "node:fs";
import https from "node:https";

const OUT = new URL("../src/desk/config/geography/india-states-districts.json", import.meta.url);
const SOURCE =
  "https://raw.githubusercontent.com/CodingMation/indian-states-districts/master/data/india_states_districts.json";

const STATE_ID = {
  AN: "in-an",
  AP: "in-ap",
  AR: "in-ar",
  AS: "in-as",
  BR: "in-br",
  CH: "in-ch",
  CT: "in-cg",
  DH: "in-dn",
  DL: "in-dl",
  GA: "in-ga",
  GJ: "in-gj",
  HR: "in-hr",
  HP: "in-hp",
  JK: "in-jk",
  JH: "in-jh",
  KA: "in-ka",
  KL: "in-kl",
  LA: "in-la",
  LD: "in-ld",
  MP: "in-mp",
  MH: "in-mh",
  MN: "in-mn",
  ML: "in-ml",
  MZ: "in-mz",
  NL: "in-nl",
  OR: "in-or",
  PY: "in-py",
  PB: "in-pb",
  RJ: "in-rj",
  SK: "in-sk",
  TN: "in-tn",
  TS: "in-tg",
  TR: "in-tr",
  UP: "in-up",
  UK: "in-uk",
  WB: "in-wb",
};

function prefix(stateId) {
  return stateId.slice(3);
}

function districtId(stateId, code) {
  return `${prefix(stateId)}-${code.toLowerCase().replace(/_/g, "-")}`;
}

function get(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => resolve(data));
      })
      .on("error", reject);
  });
}

const raw = await get(SOURCE);
const src = JSON.parse(raw);
const states = src
  .map((s) => {
    const id = STATE_ID[s.code];
    if (!id) throw new Error(`Unmapped state code: ${s.code}`);
    return {
      id,
      name: s.name,
      districts: s.districts.map((d) => ({ id: districtId(id, d.code), name: d.name })),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const today = new Date().toISOString().slice(0, 10);
const out = {
  version: 1,
  updated: today,
  source: "CodingMation/indian-states-districts",
  states,
};

fs.writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
const districtCount = states.reduce((n, s) => n + s.districts.length, 0);
console.log(`Wrote ${states.length} states, ${districtCount} districts → ${OUT.pathname}`);