export type RecordRow = {
  d: number;
  t: number;
  city: string;
  reg: string;
  p: number;
  s: number;
  l: string;
  k: string;
};

export type CaseBundle = {
  date: string;
  window: string;
  place: string;
  head: string;
  summary: string;
  next: string;
  opp: string;
  people: [string, string, string, number][];
  sources: [string, string, string, string][];
};

export type DeskDraft = {
  id: number;
  owner: number;
  kind: string;
  base: string;
  text: string;
  state: string;
  rev: number;
  signed: number[];
  i: number;
};