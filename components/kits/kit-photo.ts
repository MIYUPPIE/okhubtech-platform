import { kitImage } from "@/lib/media";
import type { ImageAsset } from "@/lib/media.generated";

/**
 * A kit's photo, or undefined when the media manifest has none.
 *
 * kitImage() throws for an unknown slug, which is right at build time (the
 * verify-kits gate proves every slug in lib/kits.ts has its photo). In the
 * browser the catalogue can come from the admin panel, and a kit added there
 * has no photo until `npm run media` runs again. Throwing then would take the
 * whole catalogue off the page; a card without a picture is the better failure.
 */
export function kitPhoto(slug: string): ImageAsset | undefined {
  try {
    return kitImage(slug);
  } catch {
    return undefined;
  }
}
