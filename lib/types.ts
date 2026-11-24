export type SegmentStatus = "empty" | "draft" | "tentative" | "confirmed" | "flagged";

export interface GlossaryHit {
  term: string;
  translation: string;
  kind: "term" | "synonym" | "short form";
  preferred?: boolean;
}

export interface TmMatch {
  sourceDoc: string;
  reference: string;
  score: number; // 0-100
  sourceText: string;
  targetText: string;
  diffSource?: string; // html with <ins>/<del> markup
  origin: "draft" | "index";
}

export interface Segment {
  id: string;
  number: number;
  source: string;
  target: string;
  status: SegmentStatus;
  speaker?: string;
  comment?: string;
  tmMatches?: TmMatch[];
  glossary?: GlossaryHit[];
  lastEditedBy?: string;
  lastEditedAt?: string;
}

export interface DocumentJob {
  id: string;
  jobNumber: string;
  symbol: string;
  from: string;
  to: string;
  fileName: string;
  createdAt: string;
  expiresAt: string;
  progress: number; // 0-100
  segmentCount: number;
}
