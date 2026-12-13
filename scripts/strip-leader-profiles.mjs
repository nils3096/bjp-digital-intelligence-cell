import fs from "node:fs";

const src = fs.readFileSync(new URL("../src/desk/data/parties/bjpNational.ts", import.meta.url), "utf8");
const voiceBlocks = [...src.matchAll(/\{\s*id:\s*"([^"]+)"([\s\S]*?)\n  \},/g)];
const leaders = voiceBlocks.map((m) => {
  const id = m[1];
  const block = m[0];
  const pick = (field) => {
    const re = new RegExp(`${field}:\\s*([\\s\\S]*?)(?=\\n    [a-zA-Z]+:|\\n  \\},)`);
    const hit = block.match(re);
    return hit ? hit[1].trim().replace(/,\s*$/, "") : "";
  };
  const nameEn = block.match(/name:\s*\{\s*en:\s*"([^"]+)"/)?.[1] ?? id;
  const enQ = `"${nameEn}" when:14d`;
  return `  {
    id: "${id}",
    photo: ${pick("photo")},
    photoPos: ${pick("photoPos") || undefined},
    name: ${pick("name")},
    role: ${pick("role")},
    wikiHref: ${pick("wikiHref")},
    rssQuery: { en: ${JSON.stringify(enQ)}, hi: ${JSON.stringify(`${nameEn} when:14d`)}, mr: ${JSON.stringify(`${nameEn} when:14d`)} },
  }`;
});

const out = `import type { PartyVoicePack } from "./types";

export const BJP_NATIONAL_VOICE_PACK: PartyVoicePack = {
  id: "bjp-national",
  label: { en: "BJP", hi: "भाजपा", mr: "भाजपा" },
  leaders: [
${leaders.join(",\n")}
  ],
};
`;
fs.writeFileSync(new URL("../src/desk/data/parties/bjpNational.ts", import.meta.url), out, "utf8");
console.log("leaders", leaders.length);