import { supabase } from "./supabase";
import { DocumentJob, GlossaryHit, Segment, SegmentStatus, TmMatch } from "./types";

interface DbDocument {
  id: string;
  job_number: string;
  symbol: string;
  file_name: string;
  source_lang: string;
  target_lang: string;
  created_at: string;
  expires_at: string | null;
}

interface DbSegment {
  id: string;
  document_id: string;
  number: number;
  speaker: string | null;
  source_text: string;
  target_text: string;
  status: SegmentStatus;
  comment: string | null;
  last_edited_by: string | null;
  last_edited_at: string | null;
}

/** All jobs for the dashboard, with simple progress stats. */
export async function getDocumentJobs(userId: string): Promise<DocumentJob[]> {
  const { data: docs, error } = await supabase
    .from("documents")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw error;
  if (!docs) return [];

  const { data: counts } = await supabase
    .from("segments")
    .select("document_id, status")
    .in("document_id", (docs as DbDocument[]).map((d) => d.id));

  const countMap: Record<string, { total: number; confirmed: number }> = {};
  for (const row of counts ?? []) {
    if (!countMap[row.document_id]) {
      countMap[row.document_id] = { total: 0, confirmed: 0 };
    }
    countMap[row.document_id].total++;
    if (row.status === "confirmed") countMap[row.document_id].confirmed++;
  }

  return (docs as DbDocument[]).map((doc) => {
    const stats = countMap[doc.id] ?? { total: 0, confirmed: 0 };
    return {
      id: doc.id,
      jobNumber: doc.job_number,
      symbol: doc.symbol,
      from: doc.source_lang,
      to: doc.target_lang,
      fileName: doc.file_name,
      createdAt: doc.created_at,
      expiresAt: doc.expires_at ?? "",
      progress: stats.total > 0 ? Math.round((stats.confirmed / stats.total) * 100) : 0,
      segmentCount: stats.total,
    };
  });
}

/** A single document plus its segments — TM and glossary loaded lazily on click. */
export async function getDocumentWithSegments(
  documentId: string
): Promise<{ job: DocumentJob; segments: Segment[] } | null> {
  const { data: doc, error: docError } = await supabase
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .single();

  if (docError || !doc) return null;

  const { data: segRows, error: segError } = await supabase
    .from("segments")
    .select("*")
    .eq("document_id", documentId)
    .order("number", { ascending: true });

  if (segError) throw segError;

  const segments: Segment[] = ((segRows ?? []) as DbSegment[]).map((row) => ({
    id: row.id,
    number: row.number,
    speaker: row.speaker ?? undefined,
    source: row.source_text,
    target: row.target_text,
    status: row.status,
    comment: row.comment ?? undefined,
    lastEditedBy: row.last_edited_by ?? undefined,
    lastEditedAt: row.last_edited_at ?? undefined,
    tmMatches: [],
    glossary: [],
  }));

  const job: DocumentJob = {
    id: (doc as DbDocument).id,
    jobNumber: (doc as DbDocument).job_number,
    symbol: (doc as DbDocument).symbol,
    from: (doc as DbDocument).source_lang,
    to: (doc as DbDocument).target_lang,
    fileName: (doc as DbDocument).file_name,
    createdAt: (doc as DbDocument).created_at,
    expiresAt: (doc as DbDocument).expires_at ?? "",
    progress: 0,
    segmentCount: segments.length,
  };

  return { job, segments };
}

/** Persist edits to a single segment (target text, status, or comment). */
export async function updateSegment(
  id: string,
  patch: Partial<{ target_text: string; status: SegmentStatus; comment: string }>
) {
  const res = await fetch("/api/segment", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, ...patch }),
  });
  if (!res.ok) throw new Error(await res.text());
}