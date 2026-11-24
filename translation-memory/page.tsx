import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export default async function TranslationMemoryPage() {
  const supabase = getSupabase();
  const { data: entries } = await supabase
    .from("tm_entries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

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
                Translation Memory
              </span>
            </div>
          </div>
          <nav className="flex items-center gap-6 font-sans text-sm text-paper/70">
            <Link href="/" className="transition hover:text-paper">Jobs</Link>
            <Link href="/terminology" className="transition hover:text-paper">Terminology</Link>
            <Link href="/translation-memory" className="text-paper">Translation memory</Link>
            <UserButton afterSignOutUrl="/sign-in" />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div>
          <h1 className="font-display text-4xl text-ink">Translation memory</h1>
          <p className="mt-2 text-sm text-muted">
            Every segment you confirm gets saved here and reused as a suggestion
            when similar text appears in future documents.
          </p>
        </div>

        <div className="mt-8 space-y-3">
          {(entries ?? []).length === 0 && (
            <div className="rounded-xl border border-paper-line bg-white px-5 py-12 text-center text-sm text-muted shadow-panel">
              No entries yet. Confirm translated segments to start building your translation memory.
            </div>
          )}

          {(entries ?? []).map((entry) => (
            <div
              key={entry.id}
              className="overflow-hidden rounded-xl border border-paper-line bg-white shadow-panel"
            >
              <div className="grid grid-cols-2 divide-x divide-paper-line">
                <div className="px-4 py-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted mb-1">English</p>
                  <p className="font-document text-sm leading-relaxed text-ink">{entry.source_text}</p>
                </div>
                <div className="px-4 py-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted mb-1 text-right">العربية</p>
                  <p dir="rtl" className="font-arabic text-sm leading-relaxed text-ink">{entry.target_text}</p>
                </div>
              </div>
              <div className="border-t border-paper-line bg-paper-dim px-4 py-2 font-mono text-[10px] text-muted">
                {entry.source_document ?? "Manual entry"} · {entry.source_reference ?? ""} · {new Date(entry.created_at).toLocaleDateString("en-GB")}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}