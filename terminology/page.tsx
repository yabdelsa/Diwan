import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { ArrowLeft, Plus } from "lucide-react";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

const KIND_STYLES: Record<string, string> = {
  term: "bg-teal-soft text-teal-deep",
  synonym: "bg-amber-soft text-amber",
  "short form": "bg-sage-soft text-sage",
};

export default async function TerminologyPage() {
  const supabase = getSupabase();
  const { data: entries } = await supabase
    .from("glossary")
    .select("*")
    .order("term", { ascending: true });

  return (
    <div className="min-h-screen">
      <header className="border-b border-paper-line bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="rounded-md p-1.5 text-paper/70 transition hover:bg-white/5 hover:text-paper">
              <ArrowLeft size={18} />
            </Link>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-2xl italic tracking-tight">Diwan</span>
              <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50 sm:inline">
                Terminology
              </span>
            </div>
          </div>
          <nav className="flex items-center gap-6 font-sans text-sm text-paper/70">
            <Link href="/" className="transition hover:text-paper">Jobs</Link>
            <Link href="/terminology" className="text-paper">Terminology</Link>
            <Link href="/translation-memory" className="transition hover:text-paper">Translation memory</Link>
            <UserButton afterSignOutUrl="/sign-in" />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-4xl text-ink">Terminology</h1>
            <p className="mt-2 text-sm text-muted">
              Your glossary of preferred Arabic translations for key terms.
              These appear in the Terminology panel when translating.
            </p>
          </div>
          <Link
            href="/terminology/new"
            className="inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2.5 text-sm font-medium text-paper shadow-panel transition hover:bg-teal-deep"
          >
            <Plus size={16} />
            Add term
          </Link>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-paper-line bg-white shadow-panel">
          <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-4 border-b border-paper-line bg-paper-dim px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-muted">
            <span>English term</span>
            <span>Arabic translation</span>
            <span>Type</span>
            <span>Preferred</span>
          </div>

          {(entries ?? []).length === 0 && (
            <div className="px-5 py-12 text-center text-sm text-muted">
              No terms yet. Add your first term using the button above.
            </div>
          )}

          {(entries ?? []).map((entry) => (
            <div
              key={entry.id}
              className="grid grid-cols-[1fr_1fr_auto_auto] items-center gap-4 border-b border-paper-line px-5 py-3 last:border-b-0 hover:bg-paper-dim/60"
            >
              <span className="font-document text-sm text-ink">{entry.term}</span>
              <span dir="rtl" className="font-arabic text-sm text-ink">{entry.translation}</span>
              <span className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${KIND_STYLES[entry.kind] ?? "bg-paper-dim text-muted"}`}>
                {entry.kind}
              </span>
              <span className="font-mono text-[11px] text-muted">
                {entry.preferred ? "✓" : "—"}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}