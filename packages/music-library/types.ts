export type DeckID = "A" | "B";
export const deckIDs = ["A", "B"] as const;
export interface Track {
  id: string;
  title: string;
  artist: string;
  genre: string;
  duration: number;
  bpm: number | null;
  key: string | null;
  firstBeat: number | null;
  tempoChanges?: { time: number; bpm: number }[];
  art?: string;
  url?: string;
  source: "local" | "practice";
  status:
    "Score" | "Pending" | "Running" | "Estimated" | "Manual" | "Unavailable";
  job?: {
    state:
      | "PENDING"
      | "RUNNING"
      | "RETRY_WAIT"
      | "COMPLETED"
      | "FAILED"
      | "CANCELLED";
    attempts: number;
    nextRetryAt?: number;
    error?: string;
  };
  confidence?: number;
  analysisVersion?: string;
  analyzedSeconds?: number;
}
export const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
export function timeLabel(sec: number) {
  const n = Math.max(0, Math.floor(sec || 0));
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}
