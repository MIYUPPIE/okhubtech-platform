import JsonLd from "@/components/JsonLd";
import PracticeView from "@/components/services/PracticeView";
import type { ProductCardData } from "@/components/services/WorkCard";
import type { Loaded } from "@/lib/content/types";
import type { Practice } from "@/lib/practices";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

/**
 * One practice page (AI, web, data, robotics).
 *
 * Server shell: the structured data is written from the build-time copy, so
 * crawlers and share cards see exactly what was checked at build. The page
 * body is PracticeView, a client component that starts from the same copy
 * and swaps in the admin's latest published version after load.
 *
 * `products` is the build-time product list cut down to what a card shows,
 * so a practice can only name products the site actually exports.
 */
export default function PracticePage({
  practice,
  initial,
  products,
}: {
  practice: Practice;
  initial: Loaded<"practices">;
  products: Loaded<"products">;
}) {
  const cards: ProductCardData[] = products.data.map(({ slug, name, tagline, sector }) => ({ slug, name, tagline, sector }));

  return (
    <div className="pb-16">
      <JsonLd
        data={serviceJsonLd(SITE_URL, {
          name: practice.title,
          path: practice.path,
          description: practice.description,
          serviceType: practice.serviceType,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd(SITE_URL, [
          { name: "Home", path: "" },
          { name: "Services", path: "/services" },
          { name: practice.title, path: practice.path },
        ])}
      />
      <PracticeView id={practice.id} initial={initial} fallback={practice} products={cards} />
    </div>
  );
}
