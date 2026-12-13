/**
 * Build compact Maharashtra district SVG paths from GeoJSON (run once when updating boundaries).
 * Input: scripts/_mh.geojson (BharatViz LGD gist)
 * Output: src/desk/data/states/maharashtra/map.json
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const inPath = path.join(__dirname, "_mh.geojson");
const outPath = path.join(root, "src/desk/data/states/maharashtra/map.json");

const VIEW_W = 720;
const VIEW_H = 880;
const SAMPLE_STEP = 12;

function ringArea(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[j];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

function centroid(ring) {
  let x = 0;
  let y = 0;
  let n = ring.length;
  for (const pt of ring) {
    x += pt[0];
    y += pt[1];
  }
  return [x / n, y / n];
}

function simplifyRing(ring, step) {
  if (ring.length <= 3) return ring;
  const out = [];
  for (let i = 0; i < ring.length; i += step) out.push(ring[i]);
  const last = ring[ring.length - 1];
  const tail = out[out.length - 1];
  if (!tail || tail[0] !== last[0] || tail[1] !== last[1]) out.push(last);
  return out;
}

function collectPolygons(geom) {
  if (!geom) return [];
  if (geom.type === "Polygon") return [geom.coordinates];
  if (geom.type === "MultiPolygon") return geom.coordinates;
  return [];
}

function districtName(props) {
  return (
    props?.district_name ??
    props?.DISTRICT ??
    props?.district ??
    props?.NAME_2 ??
    props?.name ??
    "District"
  );
}

function districtId(props, name) {
  const raw =
    props?.reg_code ??
    props?.district_code ??
    props?.DISTRICT_C ??
    name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return String(raw);
}

const raw = JSON.parse(fs.readFileSync(inPath, "utf8"));
let minLon = Infinity;
let minLat = Infinity;
let maxLon = -Infinity;
let maxLat = -Infinity;

for (const f of raw.features) {
  for (const poly of collectPolygons(f.geometry)) {
    for (const ring of poly) {
      for (const [lon, lat] of ring) {
        minLon = Math.min(minLon, lon);
        maxLon = Math.max(maxLon, lon);
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
      }
    }
  }
}

const padLon = (maxLon - minLon) * 0.02;
const padLat = (maxLat - minLat) * 0.02;
minLon -= padLon;
maxLon += padLon;
minLat -= padLat;
maxLat += padLat;

function project(lon, lat) {
  const x = ((lon - minLon) / (maxLon - minLon)) * VIEW_W;
  const y = VIEW_H - ((lat - minLat) / (maxLat - minLat)) * VIEW_H;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

const districts = [];
let minX = Infinity;
let minY = Infinity;
let maxX = -Infinity;
let maxY = -Infinity;

function trackBounds(pts) {
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
}

for (const f of raw.features) {
  const name = String(districtName(f.properties)).trim();
  const id = districtId(f.properties, name);
  let bestRing = null;
  let bestArea = 0;
  const dParts = [];

  for (const poly of collectPolygons(f.geometry)) {
    const outer = poly[0];
    if (!outer) continue;
    const simple = simplifyRing(outer, SAMPLE_STEP);
    const pts = simple.map(([lon, lat]) => project(lon, lat));
    trackBounds(pts);
    dParts.push(
      pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ") + " Z",
    );
    const area = Math.abs(ringArea(outer));
    if (area > bestArea) {
      bestArea = area;
      bestRing = outer;
    }
  }
  if (!bestRing || !dParts.length) continue;

  const c = project(...centroid(bestRing));
  districts.push({ id, name, d: dParts.join(" "), cx: c[0], cy: c[1] });
}

districts.sort((a, b) => a.name.localeCompare(b.name));

const pad = 28;
const vbX = Math.floor(minX - pad);
const vbY = Math.floor(minY - pad);
const vbW = Math.ceil(maxX - minX + pad * 2);
const vbH = Math.ceil(maxY - minY + pad * 2);

const payload = {
  viewBox: `${vbX} ${vbY} ${vbW} ${vbH}`,
  source: "BharatViz LGD district boundaries (gist/saketkc); simplified for web display",
  districts,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(payload));
console.log(`Wrote ${districts.length} districts → ${outPath}`);
console.log(`Size ${(fs.statSync(outPath).size / 1024).toFixed(1)} KB`);