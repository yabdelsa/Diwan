"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function NewTermPage() {
  const router = useRouter();
  const [term, setTerm] = useState("");
  const [translation, setTranslation] = useState("");
  const [kind, setKind] = useState("term");
  const [preferred, setPreferred] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!term || !translation) {
      setError("Both English term and Arabic translation are required.");
      return;
    }
    setLoading(true);
    setError(null);

    const res = await fetch("/api/glossary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ term, translation, kind, preferred }),
    });

    if (!res.ok) {
      setError("Failed to save term. Please try again.");
      setLoading(false);
      return;
    }

    router.push("/terminology");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-paper-dim">
      <header className="border-b border-paper-line bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-4">
          <Link href="/terminology" className="rounded-md p-1.5 text-paper/70 transition hover:bg-white/5 hover:text-paper">
            <ArrowLeft size={18} />
          </Link>
          <div className="flex items-baseline gap-3">
            <span className="font-display text-2xl italic tracking-tight">Diwan</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50">
              New term
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-6 py-10">
        <h1 className="font-display text-3xl text-ink">Add a term</h1>
        <p className="mt-2 text-sm text-muted">
          Terms you add here appear in the Terminology panel when translating matching segments.
        </p>

        <div className="mt-8 space-y-5 rounded-xl border border-paper-line bg-white px-6 py-6 shadow-panel">
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted">
              English term
            </label>
            <input
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="e.g. Special Rapporteur"
              className="w-full rounded-lg border border-paper-line bg-paper-dim px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/30"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted">
              Arabic translation
            </label>
            <input
              dir="rtl"
              type="text"
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              placeholder="مثال: المقرر الخاص"
              className="w-full rounded-lg border border-paper-line bg-paper-dim px-3 py-2.5 font-arabic text-sm text-ink placeholder:text-muted focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/30"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted">
              Type
            </label>
            <div className="flex gap-2">
              {["term", "synonym", "short form"].map((k) => (
                <button
                  key={k}
                  onClick={() => setKind(k)}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${kind === k
                      ? "border-teal bg-teal-soft text-teal-deep"
                      : "border-paper-line bg-paper-dim text-muted hover:border-teal/40"
                    }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setPreferred(!preferred)}
              className={`h-5 w-5 rounded border transition ${preferred
                  ? "border-teal bg-teal text-paper"
                  : "border-paper-line bg-paper-dim"
                }`}
            >
              {preferred && <span className="flex items-center justify-center text-xs text-paper">✓</span>}
            </button>
            <span className="text-sm text-ink">Mark as preferred translation</span>
          </div>

          {error && (
            <p className="rounded-lg border border-clay/30 bg-clay-soft px-4 py-3 text-sm text-clay">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Link
              href="/terminology"
              className="rounded-lg border border-paper-line px-4 py-2 text-sm font-medium text-muted transition hover:text-ink"
            >
              Cancel
            </Link>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-teal px-5 py-2 text-sm font-medium text-paper transition hover:bg-teal-deep disabled:opacity-50"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : null}
              Save term
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}