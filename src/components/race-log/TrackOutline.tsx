import { cn } from "@/lib/cn";
import { trackDrawing } from "@/lib/race-log/tracks";

type TrackOutlineProps = {
  track: string;
  /** Line thickness relative to the default (made to read at thumbnail size) */
  weight?: number;
  className?: string;
};

/** Line drawing of a traced track, in the current text colour. Nothing for tracks not traced yet. */
export function TrackOutline({ track, weight = 1, className }: TrackOutlineProps) {
  const drawing = trackDrawing(track);
  if (!drawing) return null;
  const { width, height, path } = drawing.geometry;
  // Relative to the drawing's size, so every track reads the same whatever its scale
  const stroke = (Math.max(width, height) / 28) * weight;
  const pad = stroke;

  return (
    <svg viewBox={`${-pad} ${-pad} ${width + 2 * pad} ${height + 2 * pad}`} className={cn("text-fg-muted", className)} aria-hidden>
      <path d={path} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
