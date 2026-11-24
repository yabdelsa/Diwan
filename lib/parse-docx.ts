// Parses a .docx buffer into structured segments

export interface ParsedSegment {
  number: number;
  speaker: string | null;
  source: string;
}

// Patterns that indicate a speaker attribution line in UN verbatim records
const SPEAKER_PATTERNS = [
  /^(Mr\.|Mrs\.|Ms\.|Miss|Dr\.|Prof\.)\s+\S/,
  /^The\s+(President|Chair|Chairperson|Vice-President|Vice-Chair|Secretary-General|Secretary|Rapporteur|Co-Chair)/i,
  /^(A|An)\s+(representative|observer|delegate|speaker)/i,
];

// Names that should be stored as speaker, extracted from start of paragraph
// Matches: "Mr. Smith (Country) said..." or "The President said..."
const SPEAKER_EXTRACT = /^((?:Mr\.|Mrs\.|Ms\.|Miss|Dr\.|Prof\.|The\s+(?:President|Chair(?:person)?|Vice-President|Vice-Chair|Secretary(?:-General)?|Rapporteur|Co-Chair))(?:\s+[\w\-']+)*(?:\s*\([^)]+\))?)\s+([\s\S]+)$/;

function isSpeakerLine(text: string): boolean {
  return SPEAKER_PATTERNS.some((p) => p.test(text.trim()));
}

function extractSpeaker(text: string): { speaker: string; remainder: string } | null {
  const match = text.trim().match(SPEAKER_EXTRACT);
  if (!match) return null;
  return {
    speaker: match[1].trim(),
    remainder: match[2].trim(),
  };
}

function isSkippable(text: string): boolean {
  const t = text.trim();
  // Skip empty, page headers, document symbols, pure numbers
  if (!t) return true;
  if (/^[\d\s\-\/]+$/.test(t)) return true; // pure numbers/slashes
  if (t.length < 3) return true;
  return false;
}

export async function parseDocx(buffer: ArrayBuffer, fileName?: string): Promise<ParsedSegment[]> {
  let rawText = "";

  // Handle .txt files directly
  if (fileName?.endsWith(".txt")) {
    rawText = new TextDecoder("utf-8").decode(buffer);
  } else {
    // Try mammoth for .docx — pass as Buffer for Node.js compatibility
    try {
      const mammoth = await import("mammoth");
      const nodeBuffer = Buffer.from(buffer);
      const result = await mammoth.extractRawText({ buffer: nodeBuffer });
      rawText = result.value;
    } catch (err) {
      console.error("Mammoth parse error:", err);
      try {
        rawText = new TextDecoder("utf-8").decode(buffer);
      } catch {
        throw new Error("Could not read document");
      }
    }
  }

  if (!rawText || rawText.trim().length === 0) {
    throw new Error("No text content found");
  }

  // Strip null bytes and other control characters Postgres can't store
  rawText = rawText.replace(/\u0000/g, "").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");

  // Split into paragraphs on double newline or single newline
  const lines = rawText.split(/\n+/).map((l) => l.trim()).filter(Boolean);

  const segments: ParsedSegment[] = [];
  let segmentNumber = 1;

  for (const line of lines) {
    if (isSkippable(line)) continue;

    if (isSpeakerLine(line)) {
      const extracted = extractSpeaker(line);
      if (extracted && extracted.remainder.length > 3) {
        segments.push({
          number: segmentNumber++,
          speaker: extracted.speaker,
          source: extracted.remainder,
        });
      } else {
        // Couldn't split cleanly — store whole line as one segment
        segments.push({
          number: segmentNumber++,
          speaker: null,
          source: line,
        });
      }
    } else {
      segments.push({
        number: segmentNumber++,
        speaker: null,
        source: line,
      });
    }
  }

  return segments;
}
