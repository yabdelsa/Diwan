import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { ArrowLeft, Download, HelpCircle, Search, Settings } from "lucide-react";
import { DocumentJob } from "@/lib/types";

export function WorkspaceTopBar({
  job,
  confirmedCount,
  totalCount,
}: {
  job: DocumentJob;
  confirmedCount: number;
  totalCount: number;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-ink-line bg-ink text-paper">
      <div className="flex items-center gap-4 px-4 py-2.5 sm:px-6">
        <Link href="/" className="rounded-md p-1.5 text-paper/70 transition hover:bg-white/5 hover:text-paper" title="Back to jobs">
          <ArrowLeft size={18} />
        </Link>

        <div className="flex items-baseline gap-3">
          <span className="font-display text-lg italic">Diwan</span>
          <span className="hidden h-4 w-px bg-paper/15 sm:block" />
          <span className="hidden font-document text-sm font-medium sm:inline">{job.symbol}</span>
          <span className="font-mono text-[11px] text-paper/50">JOB {job.jobNumber}</span>
        </div>

        <span className="rounded-full bg-teal/20 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-teal">
          {job.from} → {job.to}
        </span>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden items-center gap-2 md:flex">
            <div className="h-1.5 w-32 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-sage" style={{ width: `${Math.round((confirmedCount / totalCount) * 100)}%` }} />
            </div>
            <span className="font-mono text-[11px] text-paper/60">{confirmedCount}/{totalCount}</span>
          </div>

          <div className="relative hidden sm:block">
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-paper/40" />
            <input type="text" placeholder="Find in document" className="w-48 rounded-md border border-white/10 bg-white/5 py-1.5 pl-8 pr-3 text-xs text-paper placeholder:text-paper/40 focus:border-teal/50 focus:outline-none" />
          </div>



          <div className="flex items-center gap-1">
            <a href={`/api/export?documentId=${job.id}&mode=target`} className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-paper/70 transition hover:bg-white/5 hover:text-paper" title="Download Arabic translation">
              <Download size={14} className="mr-1 inline" />AR
            </a>
            <a href={`/api/export?documentId=${job.id}&mode=bilingual`} className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-paper/70 transition hover:bg-white/5 hover:text-paper" title="Download bilingual document">
              <Download size={14} className="mr-1 inline" />EN/AR
            </a>
          </div>

          <UserButton afterSignOutUrl="/sign-in" />
        </div>
      </div>
    </header>
  );
}