import { BAR, Brand, Chequered, RED } from "@/components/og/OgFrame";
import { IG_FORMATS, type IgFormat } from "@/lib/instagram";

// Portrait version of OgFrame for Instagram (Satori: inline styles, flex only).

const PANEL = "#111214";

/** Layout numbers that change between a 4:5 post and a 9:16 story. */
export function igLayout(format: IgFormat) {
  const { width, height } = IG_FORMATS[format];
  const story = format === "historia";
  // Stories: Instagram's own bar covers ~250px at the top and the reply box ~300px at the bottom
  const padding = { top: story ? 250 : 80, bottom: story ? 300 : 112, left: 104, right: 88 };
  return { width, height, story, padding, contentWidth: width - padding.left - padding.right };
}

/** Diagonal red racing stripes in the top-right corner, fading towards the text. */
function SpeedStripes() {
  return (
    <div style={{ display: "flex", position: "absolute", top: 0, right: 0, width: 560, height: 150 }}>
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          backgroundImage: `repeating-linear-gradient(115deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 22px, ${RED} 22px, ${RED} 34px)`,
          opacity: 0.85,
        }}
      />
      <div style={{ display: "flex", position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(90deg, #2c2d32 0%, rgba(44,45,50,0) 70%)" }} />
    </div>
  );
}

/** A photo filling the top of the image, or a faded flag, either fading into the panel. */
export type Backdrop = { kind: "photo" | "flag"; src: string };

function BackdropLayer({ backdrop, width, height }: { backdrop: Backdrop; width: number; height: number }) {
  const photo = backdrop.kind === "photo";
  const area = Math.round(height * (photo ? 0.72 : 0.5));
  return (
    <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width, height: area }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> */}
      <img src={backdrop.src} width={width} height={area} style={{ objectFit: "cover", opacity: photo ? 1 : 0.45 }} alt="" />
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `linear-gradient(180deg, rgba(17,18,20,${photo ? 0.15 : 0.35}) 0%, rgba(17,18,20,${photo ? 0.25 : 0.55}) 45%, ${PANEL} 100%)`,
        }}
      />
    </div>
  );
}

/**
 * Dark broadcast panel with the red edge, speed stripes, brand and chequered
 * strip, sized for a post or a story. Children sit at the bottom, under an
 * optional photo or flag backdrop.
 */
export function IgFrame({
  format,
  backdrop,
  decoration,
  children,
}: {
  format: IgFormat;
  backdrop?: Backdrop | null;
  /** Drawn over the background and under the content, in place of the backdrop and speed stripes */
  decoration?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { width, height, padding } = igLayout(format);
  return (
    <div style={{ display: "flex", width, height, background: BAR, position: "relative", fontFamily: "Titillium", color: "#fff" }}>
      {/* The bar's gradient is meant for a short strip: on a tall image keep it dark all the way */}
      <div style={{ display: "flex", position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: `linear-gradient(180deg, #2c2d32 0%, ${PANEL} 30%, #000 100%)` }} />
      {decoration ?? (backdrop ? <BackdropLayer backdrop={backdrop} width={width} height={height} /> : <SpeedStripes />)}
      <div style={{ display: "flex", position: "absolute", left: 0, top: 0, bottom: 0, width: 18, background: RED }} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`,
          width: "100%",
          position: "relative",
        }}
      >
        <Brand scale={1.3} />
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>{children}</div>
      </div>
      <Chequered square={18} count={Math.ceil(width / 18)} />
    </div>
  );
}
