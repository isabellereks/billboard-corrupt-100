// Transform corruption-map politicians.json → typed mock seed for the app.
// Outputs src/data/politicians.ts
//
// Run: node scripts/seed-mock.mjs

import fs from "node:fs";
import path from "node:path";

const SRC = path.resolve(
  "/Users/isabellereksopuro/projects/corruption-map/data/politicians.json",
);
const OUT = path.resolve("src/data/politicians.ts");

// deterministic hash → [0,1) for stable mock values
function rand01(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h = (h ^ (h >>> 16)) >>> 0;
  return (h % 10000) / 10000;
}

const pick = (seed, arr) => arr[Math.floor(rand01(seed) * arr.length)];
const r = (seed, lo, hi) => Math.floor(lo + rand01(seed) * (hi - lo + 1));

// Hand-seeded Trump administration (admin filter). Scores synthesized.
const TRUMP_ADMIN = [
  { name: "Donald Trump", title: "President", state: "US", party: "R" },
  { name: "JD Vance", title: "Vice President", state: "OH", party: "R" },
  { name: "Marco Rubio", title: "Secretary of State", state: "FL", party: "R" },
  { name: "Pete Hegseth", title: "Secretary of Defense", state: "TN", party: "R" },
  { name: "Scott Bessent", title: "Secretary of the Treasury", state: "SC", party: "R" },
  { name: "Pam Bondi", title: "Attorney General", state: "FL", party: "R" },
  { name: "Robert F. Kennedy Jr.", title: "Secretary of Health and Human Services", state: "CA", party: "I" },
  { name: "Kristi Noem", title: "Secretary of Homeland Security", state: "SD", party: "R" },
  { name: "Doug Burgum", title: "Secretary of the Interior", state: "ND", party: "R" },
  { name: "Howard Lutnick", title: "Secretary of Commerce", state: "NY", party: "R" },
  { name: "Linda McMahon", title: "Secretary of Education", state: "CT", party: "R" },
  { name: "Lee Zeldin", title: "EPA Administrator", state: "NY", party: "R" },
  { name: "Tulsi Gabbard", title: "Director of National Intelligence", state: "HI", party: "I" },
  { name: "Kash Patel", title: "FBI Director", state: "NV", party: "R" },
  { name: "Russell Vought", title: "OMB Director", state: "VA", party: "R" },
];

function transformOffice(p) {
  const id = p.id;
  const score = p.combinedCaptureScore ?? 50;
  const topDonor = p.topDonors?.[0];
  const netStart = p.netWorthStart ?? 0;
  const netCur = p.netWorthCurrent ?? netStart;
  const netGrowth = netStart > 0 ? ((netCur - netStart) / netStart) * 100 : 0;

  return {
    id,
    slug: (p.name ?? "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: p.name,
    party: p.party,
    state: p.state,
    chamber: p.chamber?.toLowerCase() ?? "house",
    section: "congress",
    title: p.chamber === "Senate" ? "Senator" : "Representative",
    yearsInOffice: p.yearsInOffice ?? r(id + "y", 2, 30),
    // dimension scores (mix real + synthesized)
    scores: {
      composite: round(score),
      donorCapture: round(p.combinedCaptureScore ?? 50),
      scandal: round(40 + rand01(id + "sc") * 55),
      constituent: round(100 - (p.voteAlignmentScore ?? 50)),
      wealthGrowth: round(clamp01(netGrowth / 200) * 100),
      stockTrading: round(30 + rand01(id + "st") * 65),
      transparency: round(rand01(id + "tr") * 50),
    },
    // elo + chart meta
    communityElo: Math.round(1500 + (score - 50) * 8 + (rand01(id + "e") - 0.5) * 120),
    weeksOnChart: r(id + "w", 1, 78),
    peakPosition: r(id + "p", 1, 20),
    delta: r(id + "d", -8, 8), // weekly position change
    isNew: rand01(id + "n") > 0.93,
    // headline stats
    topDonor: topDonor?.name ?? "—",
    topDonorIndustry: topDonor?.industry ?? "—",
    netWorthStart: netStart,
    netWorthCurrent: netCur,
    netWorthGrowthPct: round(netGrowth),
    ethicsFlags: p.suspiciousVotes?.length
      ? Math.min(p.suspiciousVotes.length, 12)
      : r(id + "f", 0, 8),
  };
}

function transformCandidate(p) {
  const t = transformOffice(p);
  return { ...t, section: "candidates", title: "Candidate", yearsInOffice: 0 };
}

const ADMIN_INDUSTRIES = [
  "Oil & Gas",
  "Wall Street",
  "Defense",
  "Real Estate",
  "Crypto",
  "Pharma",
  "Tech",
  "Telecom",
  "Private Equity",
  "Hedge Funds",
];

function buildAdmin() {
  return TRUMP_ADMIN.map((a, i) => {
    const id = "admin-" + i;
    const score = 60 + rand01(id) * 35;
    const netStart = 500_000 + Math.floor(rand01(id + "ns") * 50_000_000);
    const netCur = Math.floor(netStart * (1 + rand01(id + "nc") * 2.5));
    const netGrowth = ((netCur - netStart) / netStart) * 100;
    return {
      id,
      slug: a.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: a.name,
      party: a.party,
      state: a.state,
      chamber: "executive",
      section: "admin",
      title: a.title,
      yearsInOffice: r(id + "y", 1, 3),
      scores: {
        composite: round(score),
        donorCapture: round(40 + rand01(id + "rd") * 55), // revolving door
        scandal: round(40 + rand01(id + "sc") * 55),
        constituent: round(40 + rand01(id + "rc") * 55), // regulatory capture
        wealthGrowth: round(20 + rand01(id + "wg") * 70),
        stockTrading: round(20 + rand01(id + "st") * 70),
        transparency: round(10 + rand01(id + "tr") * 60),
      },
      communityElo: Math.round(1500 + (score - 50) * 8 + (rand01(id + "e") - 0.5) * 100),
      weeksOnChart: r(id + "w", 1, 52),
      peakPosition: r(id + "p", 1, 10),
      delta: r(id + "d", -8, 8),
      isNew: rand01(id + "n") > 0.8,
      topDonor: `Prior role · ${pick(id + "pi", ADMIN_INDUSTRIES)}`,
      topDonorIndustry: pick(id + "pi2", ADMIN_INDUSTRIES),
      netWorthStart: netStart,
      netWorthCurrent: netCur,
      netWorthGrowthPct: round(netGrowth),
      ethicsFlags: r(id + "f", 1, 10),
    };
  });
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}
function round(n) {
  return Math.round(n * 10) / 10;
}

function main() {
  const all = JSON.parse(fs.readFileSync(SRC, "utf8"));

  const inOffice = all
    .filter((p) => p.status === "office")
    .sort((a, b) => (b.combinedCaptureScore ?? 0) - (a.combinedCaptureScore ?? 0));
  const candidates = all
    .filter((p) => p.status === "candidate")
    .sort((a, b) => (b.combinedCaptureScore ?? 0) - (a.combinedCaptureScore ?? 0));

  const congress = inOffice.slice(0, 40).map(transformOffice);
  const cand = candidates.slice(0, 20).map(transformCandidate);
  const admin = buildAdmin();

  const out = [...congress, ...cand, ...admin];

  const banner = `// AUTO-GENERATED by scripts/seed-mock.mjs — do not edit by hand.\n// Source: corruption-map/data/politicians.json + hand-seeded Trump admin.\n`;

  const body =
    banner +
    `import type { Politician } from "@/lib/types";\n\n` +
    `export const POLITICIANS: Politician[] = ${JSON.stringify(out, null, 2)};\n`;

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, body);

  console.log(
    `wrote ${out.length} politicians → ${OUT}  (${congress.length} congress, ${cand.length} candidates, ${admin.length} admin)`,
  );
}

main();
