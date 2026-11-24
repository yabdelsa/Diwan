import { SegmentStatus } from "@/lib/types";

const STATUS_STYLES: Record<SegmentStatus, { label: string; dot: string; text: string }> = {
  empty: { label: "Untranslated", dot: "bg-muted/50", text: "text-muted" },
  draft: { label: "Draft", dot: "bg-amber", text: "text-amber" },
  tentative: { label: "Tentative", dot: "bg-teal", text: "text-teal" },
  confirmed: { label: "Confirmed", dot: "bg-sage", text: "text-sage" },
  flagged: { label: "Flagged", dot: "bg-clay", text: "text-clay" },
};

export function StatusDot({ status }: { status: SegmentStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-block h-2 w-2 rounded-full ${style.dot}`}
      title={style.label}
      aria-label={style.label}
    />
  );
}

export function StatusPill({ status }: { status: SegmentStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide ${style.text}`}>
      <StatusDot status={status} />
      {style.label}
    </span>
  );
}
