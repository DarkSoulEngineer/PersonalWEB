import SignalArt, { type SignalVariant } from "./SignalArt";

const RATIOS = {
  wide: { width: 1600, height: 900 },
  portrait: { width: 800, height: 1000 },
} as const;

export type MediaRatio = keyof typeof RATIOS;

/** panel: solid slot; cutout: transparent figure over decorative art; soft: edge-faded photo. */
export type MediaFrame = "panel" | "cutout" | "soft";

export type MediaImage = { src: string; alt: string; width?: number; height?: number; position?: string };

/**
 * One slot for every photo on the site. Pass `image` to show a photograph;
 * without it the slot renders a dark panel with generated signal artwork, so
 * a photo can be added later by setting a path where the panel is used.
 */
export default function MediaPanel({
  image,
  art = "spectrum",
  ratio = "wide",
  eager = false,
  frame = "panel",
  tag,
  caption,
  className = "",
}: {
  image?: MediaImage;
  art?: SignalVariant;
  ratio?: MediaRatio;
  /** Above-the-fold photos load immediately instead of lazily. */
  eager?: boolean;
  frame?: MediaFrame;
  tag?: string;
  caption?: string;
  className?: string;
}) {
  const size = RATIOS[ratio];
  const bare = frame !== "panel";
  return (
    <div
      className={`media media--${ratio}${bare ? ` media--${frame}` : ""} ${className}`.trim()}
    >
      {bare ? <span className="media__backdrop" aria-hidden /> : null}
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image.src}
          alt={image.alt}
          width={image.width ?? size.width}
          height={image.height ?? size.height}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          decoding="async"
          className="media__img"
          style={image.position ? { objectPosition: image.position } : undefined}
        />
      ) : (
        <SignalArt variant={art} />
      )}
      {bare ? null : <span className="media__shade" aria-hidden />}
      {tag ? <span className="mono-label media__tag">{tag}</span> : null}
      {caption ? <span className="mono-label media__caption">{caption}</span> : null}
    </div>
  );
}
