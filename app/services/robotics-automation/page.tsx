import type { Metadata } from "next";

import PracticePage from "@/components/PracticePage";
import { getContent } from "@/lib/content";
import { practiceById } from "@/lib/practices";
import { pageMetadata } from "@/lib/seo";

// The admin's copy from the build snapshot when it has this practice, else
// the copy in lib/practices.ts. The page body refreshes it again after load.
const practices = getContent("practices");
const practice = practices.data.find((p) => p.id === "robotics") ?? practiceById("robotics");

export const metadata: Metadata = pageMetadata({
  path: practice.path,
  title: practice.title,
  description: practice.description,
  ogSlug: practice.ogSlug,
  ogAlt: `${practice.title} at OKHub`,
});

/** Content in lib/practices.ts and the admin; layout in components/PracticePage.tsx. */
export default function Page() {
  return <PracticePage practice={practice} initial={practices} products={getContent("products")} />;
}
