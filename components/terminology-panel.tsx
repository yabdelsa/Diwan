import { BookOpen, Star } from "lucide-react";
import { GlossaryHit } from "@/lib/types";

const KIND_LABEL: Record<GlossaryHit["kind"], string> = {
  term: "Term",
  synonym: "Synonym",
  "short form": "Short form",
};

export function TerminologyPanel({ entries }: { entries: GlossaryHit[] }) {
  if (!entries || entries.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-6 py-10 text-center text-sm text-muted">
        No terms from the glossary appear in this segment.
      </div>
    );
  }

  return (
    <div className="divide-y divide-paper-line">
      {entries.map((entry, i) => (
        <div key={i} className="flex items-start justify-between gap-3 px-5 py-3">
          <div>
            <p className="font-document text-sm text-ink">{entry.term}</p>
            <p dir="rtl" className="mt-0.5 font-arabic text-sm text-teal-deep">
              {entry.translation}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {entry.preferred && <Star size={12} className="fill-amber text-amber" />}
            <span className="rounded-full bg-paper-dim px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted">
              {KIND_LABEL[entry.kind]}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TerminologyPanelHeader({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-2 border-b border-paper-line bg-paper-dim px-5 py-2.5 font-mono text-[11px] uppercase tracking-wider text-muted">
      <BookOpen size={13} />
      Terminology
      <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-[10px]">{count}</span>
    </div>
  );
}
