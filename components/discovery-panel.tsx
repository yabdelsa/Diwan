import { Database, CornerUpLeft } from "lucide-react";
import { TmMatch } from "@/lib/types";

function scoreStyles(score: number) {
  if (score >= 100) return "bg-sage text-paper";
  if (score >= 80) return "bg-amber text-ink";
  return "bg-clay text-paper";
}

export function DiscoveryPanel({
  matches,
  onApply,
}: {
  matches: TmMatch[];
  onApply: (text: string) => void;
}) {
  if (!matches || matches.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-6 py-10 text-center text-sm text-muted">
        No matching segments found in translation memory yet.
      </div>
    );
  }

  return (
    <div className="divide-y divide-paper-line">
      {matches.map((match, i) => (
        <div key={i} className="grid grid-cols-[auto_1fr_1fr_auto] items-start gap-4 px-5 py-4">
          <span
            className={`mt-0.5 inline-flex h-7 min-w-[3rem] items-center justify-center rounded-full px-2 font-mono text-xs font-semibold ${scoreStyles(
              match.score
            )}`}
          >
            {match.score}%
          </span>
          <p className="font-document text-sm leading-relaxed text-ink">{match.sourceText}</p>
          <p dir="rtl" className="font-arabic text-sm leading-relaxed text-ink">
            {match.targetText}
          </p>
          <div className="flex flex-col items-end gap-1 text-right">
            <button
              onClick={() => onApply(match.targetText)}
              title="Use this translation"
              className="rounded-md border border-paper-line p-1.5 text-muted transition hover:border-teal/40 hover:text-teal"
            >
              <CornerUpLeft size={14} />
            </button>
            <span className="font-mono text-[10px] text-muted">{match.reference}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DiscoveryPanelHeader({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-2 border-b border-paper-line bg-paper-dim px-5 py-2.5 font-mono text-[11px] uppercase tracking-wider text-muted">
      <Database size={13} />
      Discovery results
      <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-[10px]">{count}</span>
    </div>
  );
}
