// Fictional UI sample data only; no real translation jobs or private documents.
import { DocumentJob, Segment } from "./types";

export const documentJobs: DocumentJob[] = [
  {
    id: "demo-job-001",
    jobNumber: "DEMO-001",
    symbol: "DEMO/REPORT/1",
    from: "EN",
    to: "AR",
    fileName: "fictional-sample-report.docx",
    createdAt: "2026-01-15T10:00:00Z",
    expiresAt: "",
    progress: 50,
    segmentCount: 4,
  },
  {
    id: "demo-job-002",
    jobNumber: "DEMO-002",
    symbol: "DEMO/NOTICE/2",
    from: "EN",
    to: "AR",
    fileName: "fictional-sample-notice.docx",
    createdAt: "2026-02-02T09:00:00Z",
    expiresAt: "",
    progress: 0,
    segmentCount: 2,
  },
];

export const segments: Segment[] = [
  {
    id: "demo-segment-001",
    number: 1,
    source: "The committee reviewed the project timeline and discussed the next steps.",
    target: "استعرضت اللجنة الجدول الزمني للمشروع وناقشت الخطوات التالية.",
    status: "confirmed",
    lastEditedBy: "Demo Translator",
    lastEditedAt: "2026-01-15T10:10:00Z",
    tmMatches: [
      {
        sourceDoc: "fictional-prior-report.docx",
        reference: "Demo translation memory",
        score: 93,
        origin: "index",
        sourceText: "The committee reviewed the project timeline.",
        targetText: "استعرضت اللجنة الجدول الزمني للمشروع.",
      },
    ],
    glossary: [
      { term: "committee", translation: "اللجنة", kind: "term", preferred: true },
      { term: "project", translation: "مشروع", kind: "term" },
    ],
  },
  {
    id: "demo-segment-002",
    number: 2,
    source: "Participants will submit feedback by the end of the month.",
    target: "سيقدم المشاركون ملاحظاتهم بحلول نهاية الشهر.",
    status: "draft",
    glossary: [{ term: "participants", translation: "المشاركون", kind: "term" }],
  },
  {
    id: "demo-segment-003",
    number: 3,
    source: "A revised schedule will be shared after the meeting.",
    target: "",
    status: "empty",
  },
  {
    id: "demo-segment-004",
    number: 4,
    source: "The working group requested clarification of the proposed measures.",
    target: "",
    status: "flagged",
    comment: "Check the preferred rendering of working group.",
    glossary: [{ term: "working group", translation: "الفريق العامل", kind: "term", preferred: true }],
  },
];
