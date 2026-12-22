import type { Metadata } from "next";

import PracticePage from "@/components/PracticePage";
import { practiceById } from "@/lib/practices";
import { pageMetadata } from "@/lib/seo";

const practice = practiceById("robotics");

export const metadata: Metadata = pageMetadata({
  path: practice.path,
  title: practice.title,
  description: practice.description,
  ogSlug: practice.ogSlug,
  ogAlt: `${practice.title} at OKHub`,
});

/** Content in lib/practices.ts; layout in components/PracticePage.tsx. */
export default function Page() {
  return <PracticePage practice={practice} />;
}
