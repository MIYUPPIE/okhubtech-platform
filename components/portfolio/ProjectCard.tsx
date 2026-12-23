import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import { hasBuildFiles, type PortfolioItem, type PortfolioPageContent } from "@/lib/portfolio";

/**
 * A portfolio project as the site's one card (SpotlightCard: white, hairline,
 * the border darkens on hover or focus). The whole card is one link; the
 * title is its accessible name.
 *
 * Photos crop to fill a dark letterbox; line drawings (`fit: "contain"`) sit
 * whole on white so the strokes stay readable in both themes.
 *
 * Everything it says comes from the "portfolio" content (lib/portfolio.ts):
 * the project's card fields, and the two shared labels from "portfolio-page".
 */
export default function ProjectCard({
  project,
  href,
  labels,
  large = false,
  headingLevel = "h3",
}: {
  project: PortfolioItem;
  /** /portfolio/<slug>, or the quick view for a project added after the build. */
  href: string;
  labels: Pick<PortfolioPageContent["caseStudy"], "cardCta" | "buildFilesBadge">;
  large?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const contain = project.card.fit === "contain";

  return (
    <Link
      href={href}
      className="group block h-full rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e0e0e] dark:focus-visible:outline-white"
    >
      <SpotlightCard className="flex h-full flex-col">
        <div
          className={`relative -mx-7 -mt-7 overflow-hidden rounded-t-[9px] border-b border-[#d6d6d1] dark:border-white/10 ${
            large ? "aspect-[4/3]" : "aspect-[16/10]"
          } ${contain ? "bg-white" : "bg-[#0e0e0e]"}`}
        >
          <Image
            src={project.card.src}
            alt={project.card.alt}
            fill
            sizes={large ? "(max-width: 1024px) 100vw, 33vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
            className={contain ? "object-contain p-5" : "object-cover"}
          />
          {hasBuildFiles(project) && (
            <span className="absolute left-4 top-4 inline-flex items-center rounded-full border border-[#d6d6d1] bg-white px-3 py-1 text-xs font-semibold text-[#0e0e0e]">
              {labels.buildFilesBadge}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col pt-7">
          <ul className="flex flex-wrap gap-x-3 gap-y-1" aria-label="Tags">
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55"
              >
                {tag}
              </li>
            ))}
          </ul>
          <Heading
            className={`mt-4 font-display font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white ${large ? "text-2xl sm:text-3xl" : "text-2xl"}`}
          >
            {project.title}
          </Heading>
          <p className="mt-3 text-base text-black/65 dark:text-white/65">{project.summary}</p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-base font-semibold text-[#0e0e0e] group-hover:underline group-hover:underline-offset-4 dark:text-white">
            {labels.cardCta}
            <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
      </SpotlightCard>
    </Link>
  );
}
