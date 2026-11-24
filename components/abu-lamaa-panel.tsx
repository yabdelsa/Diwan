import { Sparkles, CornerUpLeft, Loader2 } from "lucide-react";

function parseVersions(text: string): { general: string; smooth: string } | null {
  const generalMatch = text.match(/الترجمة العامة[:\s]*\n?([\s\S]*?)(?=صياغة أكثر سلاسة|$)/);
  const smoothMatch = text.match(/صياغة أكثر سلاسة[:\s]*\n?([\s\S]*?)$/);
  if (generalMatch && smoothMatch) {
    return {
      general: generalMatch[1].trim(),
      smooth: smoothMatch[1].trim(),
    };
  }
  return null;
}

export function AbuLamaaPanel({
  loading,
  suggestion,
  onRequest,
  onApply,
}: {
  loading: boolean;
  suggestion: string | null;
  onRequest: () => void;
  onApply: (text: string) => void;
}) {
  const versions = suggestion ? parseVersions(suggestion) : null;

  return (
    <div className="border-b border-paper-line bg-teal-soft/60 px-5 py-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-teal-deep">
          <Sparkles size={13} />
          أبو لمعة الترجمان
        </div>
        <button
          onClick={onRequest}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-teal px-3 py-1.5 text-xs font-medium text-paper transition hover:bg-teal-deep disabled:opacity-60"
        >
          {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
          {loading ? "يترجم…" : suggestion ? "حاول مرة أخرى" : "اقترح ترجمة"}
        </button>
      </div>

      {!suggestion && !loading && (
        <p className="mt-2 text-xs text-muted">
          يستخدم أبو لمعة نص الجزء هذا مع نتائج ذاكرة الترجمة والمصطلحات لإنتاج مسودة ترجمة.
        </p>
      )}

      {loading && (
        <div className="mt-3 flex items-center gap-2 text-sm text-teal-deep">
          <Loader2 size={14} className="animate-spin" />
          <span className="font-arabic">يعمل أبو لمعة على الترجمة…</span>
        </div>
      )}

      {versions && !loading && (
        <div className="mt-3 space-y-3">
          {/* General version */}
          <div className="rounded-lg border border-teal/20 bg-white">
            <div className="flex items-center justify-between border-b border-paper-line px-3 py-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                الترجمة العامة
              </span>
              <button
                onClick={() => onApply(versions.general)}
                title="استخدام هذه الترجمة"
                className="rounded-md border border-paper-line p-1 text-muted transition hover:border-teal/40 hover:text-teal"
              >
                <CornerUpLeft size={13} />
              </button>
            </div>
            <p dir="rtl" className="px-3 py-2.5 font-arabic text-sm leading-relaxed text-ink">
              {versions.general}
            </p>
          </div>

          {/* Smooth version */}
          <div className="rounded-lg border border-teal/30 bg-white">
            <div className="flex items-center justify-between border-b border-paper-line px-3 py-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                صياغة أكثر سلاسة
              </span>
              <button
                onClick={() => onApply(versions.smooth)}
                title="استخدام هذه الصياغة"
                className="rounded-md border border-paper-line p-1 text-muted transition hover:border-teal/40 hover:text-teal"
              >
                <CornerUpLeft size={13} />
              </button>
            </div>
            <p dir="rtl" className="px-3 py-2.5 font-arabic text-sm leading-relaxed text-ink">
              {versions.smooth}
            </p>
          </div>
        </div>
      )}

      {/* Fallback: raw text if versions can't be parsed */}
      {suggestion && !versions && !loading && (
        <div className="mt-3 flex items-start justify-between gap-3 rounded-lg border border-teal/30 bg-white px-4 py-3">
          <p dir="rtl" className="font-arabic text-sm leading-relaxed text-ink">
            {suggestion}
          </p>
          <button
            onClick={() => onApply(suggestion)}
            title="استخدام هذه الترجمة"
            className="shrink-0 rounded-md border border-paper-line p-1.5 text-muted transition hover:border-teal/40 hover:text-teal"
          >
            <CornerUpLeft size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
