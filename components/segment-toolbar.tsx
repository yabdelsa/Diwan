import {
  CheckCircle2,
  Clock3,
  MessageSquare,
  Flag,
  Bold,
  Italic,
  Mic,
} from "lucide-react";
import { SegmentStatus } from "@/lib/types";

interface ToolbarButtonProps {
  active?: boolean;
  activeClass?: string;
  onClick?: () => void;
  title: string;
  children: React.ReactNode;
}

function ToolbarButton({ active, activeClass = "text-teal", onClick, title, children }: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${active
          ? `border-current bg-white ${activeClass}`
          : "border-paper-line text-muted hover:border-teal/40 hover:text-teal"
        }`}
    >
      {children}
    </button>
  );
}

export function SegmentToolbar({
  status,
  onSetStatus,
  onToggleComment,
  commentOpen,
  onBold,
  onItalic,
  onMic,
  micActive,
}: {
  status: SegmentStatus;
  onSetStatus: (status: SegmentStatus) => void;
  onToggleComment: () => void;
  commentOpen: boolean;
  onBold: () => void;
  onItalic: () => void;
  onMic: () => void;
  micActive: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-paper-line px-5 py-3">
      <ToolbarButton
        title="Mark as tentative"
        active={status === "tentative"}
        activeClass="text-amber"
        onClick={() => onSetStatus(status === "tentative" ? "draft" : "tentative")}
      >
        <Clock3 size={14} />
        Tentative
      </ToolbarButton>

      <ToolbarButton
        title="Confirm translation"
        active={status === "confirmed"}
        activeClass="text-sage"
        onClick={() => onSetStatus(status === "confirmed" ? "draft" : "confirmed")}
      >
        <CheckCircle2 size={14} />
        Confirm
      </ToolbarButton>

      <ToolbarButton
        title="Add a comment"
        active={commentOpen}
        onClick={onToggleComment}
      >
        <MessageSquare size={14} />
        Comment
      </ToolbarButton>

      <ToolbarButton
        title="Flag for review"
        active={status === "flagged"}
        activeClass="text-clay"
        onClick={() => onSetStatus(status === "flagged" ? "draft" : "flagged")}
      >
        <Flag size={14} />
        Flag
      </ToolbarButton>

      <div className="mx-1 h-5 w-px bg-paper-line" />

      <ToolbarButton title="Bold selected text" onClick={onBold}>
        <Bold size={14} />
      </ToolbarButton>

      <ToolbarButton title="Italic selected text" onClick={onItalic}>
        <Italic size={14} />
      </ToolbarButton>

      <ToolbarButton
        title="Dictate translation"
        active={micActive}
        activeClass="text-clay"
        onClick={onMic}
      >
        <Mic size={14} />
        {micActive ? "Stop" : ""}
      </ToolbarButton>
    </div>
  );
}