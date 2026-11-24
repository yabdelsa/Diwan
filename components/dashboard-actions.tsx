"use client";

import { useState } from "react";
import { UploadCloud } from "lucide-react";
import { UploadModal } from "./upload-modal";

export function DashboardActions() {
  const [showUpload, setShowUpload] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowUpload(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2.5 text-sm font-medium text-paper shadow-panel transition hover:bg-teal-deep"
      >
        <UploadCloud size={16} />
        Upload document
      </button>

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </>
  );
}