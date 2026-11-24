"use client";

import { useState, useRef, useCallback } from "react";
import { ChevronUp, ChevronDown, MessageSquare } from "lucide-react";
import { DocumentJob, Segment, SegmentStatus } from "@/lib/types";
import { updateSegment as persistSegmentUpdate } from "@/lib/queries";
import { WorkspaceTopBar } from "./workspace-topbar";
import { StatusDot } from "./status-badge";
import { SegmentToolbar } from "./segment-toolbar";
import { AbuLamaaPanel } from "./abu-lamaa-panel";
import { DiscoveryPanel, DiscoveryPanelHeader } from "./discovery-panel";
import { TerminologyPanel, TerminologyPanelHeader } from "./terminology-panel";

export function SegmentEditor({ job, initialSegments }: { job: DocumentJob; initialSegments: Segment[] }) {
  const [segments, setSegments] = useState<Segment[]>(initialSegments);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [commentOpenId, setCommentOpenId] = useState<string | null>(null);
  const [loadingAbuLamaa, setLoadingAbuLamaa] = useState<string | null>(null);
  const [abuLamaaSuggestions, setAbuLamaaSuggestions] = useState<Record<string, string>>({});
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [micActiveId, setMicActiveId] = useState<string | null>(null);

  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const recognitionRef = useRef<any>(null);

  const confirmedCount = segments.filter((s) => s.status === "confirmed").length;

  function patchSegment(id: string, patch: Partial<Segment>) {
    setSegments((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  async function setStatus(id: string, status: SegmentStatus) {
    patchSegment(id, { status });
    try {
      await persistSegmentUpdate(id, { status });
    } catch (err) {
      console.error("Failed to save status", err);
    }
  }

  const debouncedSaveTarget = useCallback((id: string, target: string, status: SegmentStatus) => {
    if (debounceTimers.current[id]) clearTimeout(debounceTimers.current[id]);
    setSavedIds((prev) => { const next = new Set(prev); next.delete(id); return next; });
    debounceTimers.current[id] = setTimeout(async () => {
      try {
        await persistSegmentUpdate(id, { target_text: target, status });
        setSavedIds((prev) => new Set(prev).add(id));
      } catch (err) {
        console.error("Failed to save translation", err);
      }
    }, 800);
  }, []);

  function setTarget(id: string, target: string) {
    const newStatus: SegmentStatus = target
      ? segments.find((s) => s.id === id)?.status === "empty" ? "draft" : segments.find((s) => s.id === id)?.status ?? "draft"
      : "empty";
    setSegments((prev) => prev.map((s) => (s.id === id ? { ...s, target, status: newStatus } : s)));
    debouncedSaveTarget(id, target, newStatus);
  }

  async function persistTarget(segment: Segment) {
    if (debounceTimers.current[segment.id]) clearTimeout(debounceTimers.current[segment.id]);
    const status: SegmentStatus = segment.target
      ? segment.status === "empty" ? "draft" : segment.status
      : "empty";
    try {
      await persistSegmentUpdate(segment.id, { target_text: segment.target, status });
      setSavedIds((prev) => new Set(prev).add(segment.id));
    } catch (err) {
      console.error("Failed to save translation", err);
    }
  }

  async function setComment(id: string, comment: string) {
    patchSegment(id, { comment });
    try {
      await persistSegmentUpdate(id, { comment });
    } catch (err) {
      console.error("Failed to save comment", err);
    }
  }

  function applyFormatting(id: string, format: "bold" | "italic") {
    const el = document.getElementById(`target-${id}`);
    if (!el) return;
    el.focus();
    document.execCommand(format === "bold" ? "bold" : "italic");
  }

  function handleBold(id: string) { applyFormatting(id, "bold"); }
  function handleItalic(id: string) { applyFormatting(id, "italic"); }

  function handleMic(id: string) {
    if (micActiveId === id) {
      recognitionRef.current?.stop();
      setMicActiveId(null);
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Try Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "ar-SA";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      const el = document.getElementById(`target-${id}`);
      if (el) {
        el.innerText = (el.innerText ? el.innerText + " " : "") + transcript;
        setTarget(id, el.innerText);
      }
    };
    recognition.onend = () => setMicActiveId(null);
    recognitionRef.current = recognition;
    recognition.start();
    setMicActiveId(id);
  }

  function goToSegment(direction: 1 | -1) {
    if (activeId === null) return;
    const index = segments.findIndex((s) => s.id === activeId);
    const next = segments[index + direction];
    if (next) {
      setActiveId(next.id);
      loadSegmentContext(next);
      document.getElementById(`segment-${next.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  async function loadSegmentContext(segment: Segment) {
    if (
      (segment.tmMatches && segment.tmMatches.length > 0) ||
      (segment.glossary && segment.glossary.length > 0)
    ) return;

    try {
      const res = await fetch("/api/segment-context", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceText: segment.source }),
      });
      const data = await res.json();
      patchSegment(segment.id, {
        tmMatches: data.tmMatches,
        glossary: data.glossary,
      });
    } catch (err) {
      console.error("Failed to load segment context", err);
    }
  }

  async function requestAbuLamaa(segment: Segment) {
    setLoadingAbuLamaa(segment.id);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceText: segment.speaker ? `${segment.speaker} ${segment.source}` : segment.source,
          tmMatches: segment.tmMatches ?? [],
          glossary: segment.glossary ?? [],
        }),
      });
      const data = await res.json();
      setAbuLamaaSuggestions((prev) => ({
        ...prev,
        [segment.id]: data.translation ?? "لم يتمكن أبو لمعة من إنتاج اقتراح.",
      }));
    } catch (err) {
      console.error("Abu Lamaa error:", err);
      setAbuLamaaSuggestions((prev) => ({
        ...prev,
        [segment.id]: "حدث خطأ أثناء الاتصال بأبو لمعة. يرجى المحاولة مرة أخرى.",
      }));
    } finally {
      setLoadingAbuLamaa(null);
    }
  }

  return (
    <div className="flex h-screen flex-col bg-paper-dim">
      <WorkspaceTopBar job={job} confirmedCount={confirmedCount} totalCount={segments.length} />

      <div className="flex-1 overflow-y-auto pane-scroll">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">

          <div className="sticky top-0 z-10 grid grid-cols-[1fr_48px_1fr] gap-0 border-b border-paper-line bg-paper-dim/95 py-2 backdrop-blur">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Source · English</span>
            <span />
            <span dir="rtl" className="text-right font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              الهدف · العربية
            </span>
          </div>

          {segments.map((segment) => {
            const isActive = activeId === segment.id;
            const isCommentOpen = commentOpenId === segment.id;

            return (
              <div key={segment.id} id={`segment-${segment.id}`}>
                <div
                  onClick={() => {
                    setActiveId(segment.id);
                    loadSegmentContext(segment);
                  }}
                  className={`grid grid-cols-[1fr_48px_1fr] gap-0 border-b border-paper-line transition ${isActive ? "bg-white" : "bg-paper hover:bg-white/60"
                    }`}
                >
                  {/* Source */}
                  <div className={`px-4 py-4 sm:px-5 ${isActive ? "border-l-2 border-teal" : "border-l-2 border-transparent"}`}>
                    <p className="font-document text-[15px] leading-relaxed text-ink">
                      {segment.speaker && <span className="font-semibold">{segment.speaker} </span>}
                      {segment.source}
                    </p>
                    {segment.comment && (
                      <p className="mt-2 flex items-start gap-1.5 rounded-md bg-clay-soft px-2.5 py-1.5 text-xs text-clay">
                        <MessageSquare size={12} className="mt-0.5 shrink-0" />
                        {segment.comment}
                      </p>
                    )}
                  </div>

                  {/* Ledger */}
                  <div className="flex flex-col items-center justify-between py-3">
                    <div className="flex flex-col items-center gap-1">
                      <span className="font-mono text-xs text-muted">{segment.number}</span>
                      <StatusDot status={segment.status} />
                    </div>
                    {isActive && (
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); goToSegment(-1); }}
                          className="rounded-md border border-paper-line p-1 text-muted transition hover:border-teal/40 hover:text-teal"
                          title="Previous segment"
                        >
                          <ChevronUp size={14} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); goToSegment(1); }}
                          className="rounded-md border border-paper-line p-1 text-muted transition hover:border-teal/40 hover:text-teal"
                          title="Next segment"
                        >
                          <ChevronDown size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Target */}
                  <div className={`px-4 py-4 sm:px-5 ${isActive ? "border-r-2 border-teal" : "border-r-2 border-transparent"}`}>
                    <div
                      dir="rtl"
                      contentEditable
                      suppressContentEditableWarning
                      id={`target-${segment.id}`}
                      onFocus={() => {
                        setActiveId(segment.id);
                        loadSegmentContext(segment);
                      }}
                      onBlur={(e) => {
                        const text = e.currentTarget.innerText;
                        setTarget(segment.id, text);
                        persistTarget({ ...segment, target: text });
                      }}
                      onInput={(e) => {
                        const text = (e.currentTarget as HTMLDivElement).innerText;
                        setTarget(segment.id, text);
                      }}
                      className="min-h-[3rem] w-full font-arabic text-[15px] leading-relaxed text-ink focus:outline-none empty:before:text-muted/60 empty:before:content-['اكتب_الترجمة_هنا…']"
                    >
                      {segment.target || undefined}
                    </div>
                  </div>
                </div>

                {/* Expand panel */}
                {isActive && (
                  <div className="border-b border-paper-line bg-white shadow-panel">
                    <SegmentToolbar
                      status={segment.status}
                      onSetStatus={(status) => setStatus(segment.id, status)}
                      onToggleComment={() => setCommentOpenId(isCommentOpen ? null : segment.id)}
                      commentOpen={isCommentOpen}
                      onBold={() => handleBold(segment.id)}
                      onItalic={() => handleItalic(segment.id)}
                      onMic={() => handleMic(segment.id)}
                      micActive={micActiveId === segment.id}
                    />

                    {isCommentOpen && (
                      <div className="border-b border-paper-line px-5 py-3">
                        <textarea
                          defaultValue={segment.comment}
                          onBlur={(e) => setComment(segment.id, e.target.value)}
                          placeholder="Add a note for the reviser or yourself…"
                          rows={2}
                          className="w-full resize-none rounded-md border border-paper-line bg-paper-dim px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-teal focus:outline-none"
                        />
                      </div>
                    )}

                    <AbuLamaaPanel
                      loading={loadingAbuLamaa === segment.id}
                      suggestion={abuLamaaSuggestions[segment.id] ?? null}
                      onRequest={() => requestAbuLamaa(segment)}
                      onApply={(text) => setTarget(segment.id, text)}
                    />

                    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr]">
                      <div className="border-b border-paper-line lg:border-b-0 lg:border-r">
                        <DiscoveryPanelHeader count={segment.tmMatches?.length ?? 0} />
                        <DiscoveryPanel
                          matches={segment.tmMatches ?? []}
                          onApply={(text) => setTarget(segment.id, text)}
                        />
                      </div>
                      <div>
                        <TerminologyPanelHeader count={segment.glossary?.length ?? 0} />
                        <TerminologyPanel entries={segment.glossary ?? []} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div className="py-10 text-center font-mono text-xs uppercase tracking-[0.2em] text-muted">
            End of document
          </div>
        </div>
      </div>
    </div>
  );
}