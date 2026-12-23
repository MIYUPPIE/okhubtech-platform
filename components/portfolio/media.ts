import { BRAND, KIT_IMAGES, PHOTOS, PORTFOLIO_IMAGES, PROJECT_MEDIA, type ImageAsset } from "@/lib/media.generated";
import type { Captioned } from "@/lib/media";
import type { PortfolioArtifact } from "@/lib/portfolio";

/** Every generated image, by its public path. */
const BY_SRC: ReadonlyMap<string, ImageAsset> = new Map(
  [...Object.values(BRAND), ...PHOTOS, ...PORTFOLIO_IMAGES, ...KIT_IMAGES, ...Object.values(PROJECT_MEDIA).flat()].map(
    (a): [string, ImageAsset] => [a.src, a],
  ),
);

/**
 * A build file as the artifact grid expects it. The portfolio stores only the
 * path; the real pixel size comes from the media manifest so the enlarged
 * view keeps the drawing's shape. A file the manifest does not know (added
 * to public/ by hand) opens at 4:3.
 */
export function artifactItem(a: PortfolioArtifact): Captioned<ImageAsset> {
  const known = BY_SRC.get(a.src);
  // Keyed by path: two projects' drawings can share a file name.
  const asset: ImageAsset = known ? { ...known, id: a.src } : { kind: "image", id: a.src, src: a.src, width: 4, height: 3, thumb: null };
  return { asset, alt: a.alt, caption: a.caption };
}
