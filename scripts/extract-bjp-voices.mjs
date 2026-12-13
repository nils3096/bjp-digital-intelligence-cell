import fs from "node:fs";

const path = new URL("../src/desk/data/partyVoices.ts", import.meta.url);
const c = fs.readFileSync(path, "utf8");
const m = c.match(/export const PARTY_VOICES[^=]*= (\[[\s\S]*\]);/);
if (!m) throw new Error("PARTY_VOICES array not found");

const out = new URL("../src/desk/data/parties/bjpNational.ts", import.meta.url);
const header = `import type { PartyVoicePack } from "./types";

/** BJP national leadership — Top Voices. Add another party file and register in \`index.ts\`. */
export const BJP_NATIONAL_VOICE_PACK: PartyVoicePack = {
  id: "bjp-national",
  label: { en: "BJP", hi: "भाजपा", mr: "भाजपा" },
  asOf: "2026-12-12",
  voices: ${m[1]},
};
`;
fs.writeFileSync(out, header, "utf8");
console.log("wrote", out.pathname);