"use client";

import { useState } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { ArrowRight, Search, Sparkles, Trash2 } from "lucide-react";
import { DashboardActions } from "@/components/dashboard-actions";
import { DocumentJob } from "@/lib/types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function DashboardClient({ initialJobs }: { initialJobs: DocumentJob[] }) {
  const [search, setSearch] = useState("");
  const [documentJobs, setDocumentJobs] = useState<DocumentJob[]>(initialJobs);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = documentJobs.filter((job) => {
    const q = search.toLowerCase();
    return (
      job.symbol.toLowerCase().includes(q) ||
      job.jobNumber.toLowerCase().includes(q) ||
      job.fileName.toLowerCase().includes(q)
    );
  });

  async function handleDelete(id: string) {
    if (!confirm("Delete this job and all its segments? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await fetch("/api/document", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setDocumentJobs((prev) => prev.filter((j) => j.id !== id));
    } catch (err) {
      console.error("Delete failed", err);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-paper-line bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-2xl italic tracking-tight">Diwan</span>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50 sm:inline">
              Translation Workspace
            </span>
          </div>
          <nav className="flex items-center gap-6 font-sans text-sm text-paper/70">
            <Link href="/" className="text-paper">Jobs</Link>
            <Link href="/terminology" className="transition hover:text-paper">Terminology</Link>
            <Link href="/translation-memory" className="transition hover:text-paper">Translation memory</Link>
            <UserButton afterSignOutUrl="/sign-in" />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
              New York · Arabic translation unit
            </p>
            <h1 className="mt-2 font-display text-4xl text-ink">Translation jobs</h1>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Open a job to translate segment by segment, with translation memory,
              terminology and Abu Lamaa suggestions alongside the text.
            </p>
          </div>
          <DashboardActions />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by job number, symbol or file name"
              className="w-full rounded-lg border border-paper-line bg-white py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/30"
            />
          </div>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted">
            <span className="rounded-md border border-paper-line bg-white px-2.5 py-1.5">EN → AR</span>
            <span className="rounded-md border border-paper-line bg-white px-2.5 py-1.5">2026</span>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-paper-line bg-white shadow-panel">
          <div className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 border-b border-paper-line bg-paper-dim px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-muted">
            <span>Document</span>
            <span className="hidden text-right sm:block">Created</span>
            <span className="hidden w-32 text-right sm:block">Progress</span>
            <span className="w-20 text-right">Open</span>
            <span className="w-8 text-right">Del</span>
          </div>

          {filtered.length === 0 && (
            <div className="px-5 py-12 text-center text-sm text-muted">
              {search ? "No jobs match your search." : "No jobs yet. Upload a document to get started."}
            </div>
          )}

          {filtered.map((job) => (
            <div
              key={job.id}
              className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 border-b border-paper-line px-5 py-4 transition last:border-b-0 hover:bg-paper-dim/60"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-document text-base font-medium text-ink">{job.symbol}</span>
                  <span className="rounded-full bg-teal-soft px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-teal-deep">
                    {job.from} → {job.to}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 font-mono text-[12px] text-muted">
                  <span>{job.jobNumber}</span>
                  <span className="text-paper-line">·</span>
                  <span className="truncate">{job.fileName}</span>
                </div>
              </div>

              <div className="hidden text-right font-mono text-xs text-muted sm:block">
                {formatDate(job.createdAt)}
              </div>

              <div className="hidden w-32 sm:block">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-dim">
                  <div
                    className={`h-full rounded-full ${job.progress === 100 ? "bg-sage" : "bg-teal"}`}
                    style={{ width: `${job.progress}%` }}
                  />
                </div>
                <div className="mt-1 text-right font-mono text-[11px] text-muted">
                  {job.progress}% · {job.segmentCount} segments
                </div>
              </div>

              <div className="flex w-20 justify-end">
                <Link
                  href={`/workspace/${job.id}`}
                  className="inline-flex items-center gap-1 rounded-md border border-paper-line px-3 py-1.5 text-xs font-medium text-ink transition hover:border-teal/40 hover:bg-teal-soft hover:text-teal-deep"
                >
                  Open
                  <ArrowRight size={13} />
                </Link>
              </div>

              <div className="flex w-8 justify-end">
                <button
                  onClick={() => handleDelete(job.id)}
                  disabled={deletingId === job.id}
                  className="rounded-md p-1.5 text-muted transition hover:bg-clay-soft hover:text-clay disabled:opacity-40"
                  title="Delete job"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-start gap-4 rounded-xl border border-teal/20 bg-teal-soft px-5 py-4">
          <div className="mt-0.5 rounded-lg bg-teal p-2 text-paper">
            <Sparkles size={18} />
          </div>
          <div>
            <p className="font-document text-sm font-semibold text-ink">Abu Lamaa is ready in this workspace</p>
            <p className="mt-1 text-sm text-muted">
              Every segment can be sent to Abu Lamaa for a draft translation, informed by
              the matching translation memory and terminology shown alongside it.
              Abu Lamaa suggests — you decide what to keep.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}