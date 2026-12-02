"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { CROP_FIELDS } from "@/lib/avatar-crop";
import { t } from "@/i18n";

const MAX_ZOOM = 4;

type View = {
  /** Picture size, upright as the browser shows it. */
  width: number;
  height: number;
  /** 1 = the shorter side fills the square. */
  zoom: number;
  /** Middle of the square, as fractions of the picture. */
  cx: number;
  cy: number;
};

/** Half the square's side as fractions of the picture's width and height. */
function halfExtent({ width, height, zoom }: View) {
  const short = Math.min(width, height);
  return { hx: short / (2 * width * zoom), hy: short / (2 * height * zoom) };
}

/** Keep the square inside the picture. */
function clamp(view: View): View {
  const zoom = Math.min(Math.max(view.zoom, 1), MAX_ZOOM);
  const { hx, hy } = halfExtent({ ...view, zoom });
  const within = (value: number, half: number) => Math.min(Math.max(value, half), 1 - half);
  return { ...view, zoom, cx: within(view.cx, hx), cy: within(view.cy, hy) };
}

/**
 * Pick the square of a just-chosen photo that becomes the profile picture:
 * drag (or the arrow keys) to move it, the slider (or +/-) to zoom.
 * Fills in the crop fields of the surrounding form. If the browser can't show
 * the photo (some HEIC files), it says nothing and the server crops the middle.
 */
export function AvatarCropper({ src }: { src: string }) {
  const [view, setView] = useState<View | null>(null);
  const [failed, setFailed] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; view: View } | null>(null);

  const update = (change: (current: View) => Partial<View>) =>
    setView((current) => (current ? clamp({ ...current, ...change(current) }) : current));

  if (failed) return null;

  const { hx, hy } = view ? halfExtent(view) : { hx: 0.5, hy: 0.5 };
  // Picture size and position relative to the square, in percent
  const scaleX = 50 / hx;
  const scaleY = 50 / hy;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!view) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, view };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start || !frame.current) return;
    const side = frame.current.getBoundingClientRect().width;
    const { hx: startHx, hy: startHy } = halfExtent(start.view);
    // Moving the picture right shows more of its left side
    setView(
      clamp({
        ...start.view,
        cx: start.view.cx - ((e.clientX - start.x) / side) * 2 * startHx,
        cy: start.view.cy - ((e.clientY - start.y) / side) * 2 * startHy,
      }),
    );
  };
  const onPointerUp = () => {
    drag.current = null;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = 0.1;
    const moves: Record<string, (v: View) => Partial<View>> = {
      ArrowLeft: (v) => ({ cx: v.cx - step * halfExtent(v).hx }),
      ArrowRight: (v) => ({ cx: v.cx + step * halfExtent(v).hx }),
      ArrowUp: (v) => ({ cy: v.cy - step * halfExtent(v).hy }),
      ArrowDown: (v) => ({ cy: v.cy + step * halfExtent(v).hy }),
      "+": (v) => ({ zoom: v.zoom * 1.1 }),
      "=": (v) => ({ zoom: v.zoom * 1.1 }),
      "-": (v) => ({ zoom: v.zoom / 1.1 }),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    update(move);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        ref={frame}
        role="group"
        tabIndex={0}
        aria-label={t.profile.cropLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className="relative size-48 cursor-grab touch-none overflow-hidden rounded-control bg-surface-2 ring-1 ring-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:cursor-grabbing sm:size-56"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL, not something to optimize */}
        <img
          src={src}
          alt=""
          draggable={false}
          onLoad={(e) => {
            const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
            setView({ width, height, zoom: 1, cx: 0.5, cy: 0.5 });
          }}
          onError={() => setFailed(true)}
          className="pointer-events-none absolute max-w-none select-none"
          style={
            view
              ? {
                  width: `${scaleX}%`,
                  height: `${scaleY}%`,
                  left: `${50 - view.cx * scaleX}%`,
                  top: `${50 - view.cy * scaleY}%`,
                }
              : { visibility: "hidden" }
          }
        />
      </div>

      <label className="flex w-48 items-center gap-2 text-fg-muted sm:w-56">
        <ZoomOut className="size-4 shrink-0" aria-hidden />
        <span className="sr-only">{t.profile.zoom}</span>
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={view?.zoom ?? 1}
          disabled={!view}
          onChange={(e) => update(() => ({ zoom: Number(e.target.value) }))}
          className="w-full accent-primary"
        />
        <ZoomIn className="size-4 shrink-0" aria-hidden />
      </label>
      <p className="text-center text-xs text-fg-subtle">{t.profile.cropHint}</p>

      {view && (
        <>
          <input type="hidden" name={CROP_FIELDS.x} value={view.cx - hx} />
          <input type="hidden" name={CROP_FIELDS.y} value={view.cy - hy} />
          <input type="hidden" name={CROP_FIELDS.size} value={1 / view.zoom} />
        </>
      )}
    </div>
  );
}
