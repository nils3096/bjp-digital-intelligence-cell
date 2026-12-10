import { decodeGoogleNewsUrl } from "../gnewsDecode.ts";

const u = process.argv[2];
console.log(await decodeGoogleNewsUrl(u));