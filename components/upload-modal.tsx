"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, X, FileText, Loader2, AlertCircle } from "lucide-react";

interface UploadModalProps {
  onClose: () => void;
}

export function UploadModal({ onClose }: UploadModalProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [jobNumber, setJobNumber] = useState("");
  const [symbol, setSymbol] = useState("");
  const [sourceLang] = useState("EN");
  const [targetLang] = useState("AR");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFile(f: File) {
    if (!f.name.endsWith(".docx") && !f.name.endsWith(".txt")) {
      setError("Only .docx and .txt files are supported.");
      return;
    }
    setError(null);
    setFile(f);
    // Auto-fill job number from filename if empty
    if (!jobNumber) {
      const name = f.name.replace(".docx", "").replace(/[_-]/g, " ");
      setJobNumber(name.slice(0, 30));
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  async function handleUpload() {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("jobNumber", jobNumber);
    formData.append("symbol", symbol);
    formData.append("sourceLang", sourceLang);
    formData.append("targetLang", targetLang);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Upload failed.");
        return;
      }

      // Navigate to the new workspace
      router.push(`/workspace/${data.documentId}`);
      router.refresh();
      onClose();
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-paper-line bg-white shadow-panel">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-paper-line px-6 py-4">
          <div>
            <h2 className="font-display text-xl text-ink">Upload document</h2>
            <p className="mt-0.5 text-sm text-muted">
              .docx files only — paragraphs become segments automatically
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-muted transition hover:bg-paper-dim hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-8 transition ${
              dragOver
                ? "border-teal bg-teal-soft"
                : file
                ? "border-sage bg-sage-soft"
                : "border-paper-line bg-paper-dim hover:border-teal/50 hover:bg-teal-soft/40"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".docx,.txt"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />
            {file ? (
              <>
                <FileText size={32} className="text-sage" />
                <div className="text-center">
                  <p className="font-document font-medium text-ink">{file.name}</p>
                  <p className="text-sm text-muted">
                    {(file.size / 1024).toFixed(0)} KB — click to change
                  </p>
                </div>
              </>
            ) : (
              <>
                <UploadCloud size={32} className="text-muted" />
                <div className="text-center">
                  <p className="font-medium text-ink">Drop your file here</p>
                  <p className="text-sm text-muted">.docx or .txt — or click to browse</p>
                </div>
              </>
            )}
          </div>

          {/* Metadata fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted">
                Job number
              </label>
              <input
                type="text"
                value={jobNumber}
                onChange={(e) => setJobNumber(e.target.value)}
                placeholder="e.g. 202617367A"
                className="w-full rounded-lg border border-paper-line bg-paper-dim px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/30"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted">
                Symbol
              </label>
              <input
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                placeholder="e.g. A/C.3/80/SR.32"
                className="w-full rounded-lg border border-paper-line bg-paper-dim px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/30"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-paper-line bg-paper-dim px-4 py-2.5 font-mono text-xs text-muted">
            <span>Source</span>
            <span className="rounded-md bg-white px-2 py-1 font-medium text-ink">EN</span>
            <span className="mx-1">→</span>
            <span>Target</span>
            <span className="rounded-md bg-white px-2 py-1 font-medium text-ink">AR</span>
            <span className="ml-auto text-[10px]">Fixed for now</span>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-clay/30 bg-clay-soft px-4 py-3 text-sm text-clay">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-paper-line px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-paper-line px-4 py-2 text-sm font-medium text-muted transition hover:border-ink/20 hover:text-ink"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="inline-flex items-center gap-2 rounded-lg bg-teal px-5 py-2 text-sm font-medium text-paper shadow-panel transition hover:bg-teal-deep disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Parsing document…
              </>
            ) : (
              <>
                <UploadCloud size={15} />
                Upload & open
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
