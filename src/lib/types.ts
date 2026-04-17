export type Party = "R" | "D" | "I";
export type Chamber = "senate" | "house" | "executive";
export type Section = "congress" | "candidates" | "admin";

export interface DimensionScores {
  composite: number;
  donorCapture: number;
  scandal: number;
  constituent: number;
  wealthGrowth: number;
  stockTrading: number;
  transparency: number;
}

export interface Politician {
  id: string;
  slug: string;
  name: string;
  party: Party;
  state: string;
  chamber: Chamber;
  section: Section;
  title: string;
  yearsInOffice: number;
  scores: DimensionScores;
  weeksOnChart: number;
  peakPosition: number;
  delta: number; // +N = rose in corruption rank (worse), -N = fell
  isNew: boolean;
  topDonor: string;
  topDonorIndustry: string;
  netWorthStart: number;
  netWorthCurrent: number;
  netWorthGrowthPct: number;
  ethicsFlags: number;
}

export type View = "leaderboard" | "vote";
