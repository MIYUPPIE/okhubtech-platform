import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";

import type { PortfolioProject } from "./projects";

/**
 * A portfolio project as a card that lights up under the pointer. The whole
 * card is one link; the title is its accessible name.
 *
 * Photos crop to fill a dark letterbox; line drawings (`fit: "contain"`) sit
 * whole on white so the strokes stay readable in both themes.
 */
export default function ProjectCard({
  project,
  large = false,
  headingLevel = "h3",
}: {
  project: PortfolioProject;
  large?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const contain = project.fit === "contain";

  return (
    <Link
      href={`/portfolio/${project.slug}`}
      className="group block h-full rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold-primary)]"
    >
      <SpotlightCard className="flex h-full flex-col p-3">
        <div
          className={`relative overflow-hidden rounded-[1.1rem] ${large ? "aspect-[4/3]" : "aspect-[16/10]"} ${
            contain ? "bg-white" : "bg-black/90"
          }`}
        >
          <Image
            src={project.image}
            alt={project.alt}
            fill
            sizes={large ? "(max-width: 1024px) 100vw, 33vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
            className={`transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
              contain ? "object-contain p-4" : "object-cover"
            }`}
          />
          {project.buildFiles && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-gold-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-black">
              Build files
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
          <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-black/10 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.12em] text-black/60 dark:border-white/10 dark:text-white/60"
              >
                {tag}
              </li>
            ))}
          </ul>
          <Heading
            className={`mt-4 font-display font-semibold tracking-[-0.01em] text-black dark:text-white ${large ? "text-2xl" : "text-xl"}`}
          >
            {project.title}
          </Heading>
          <p className="mt-2 text-sm leading-6 text-black/65 dark:text-white/65">{project.summary}</p>
          <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-black dark:text-white">
            Read the case study
            <ArrowUpRight
              className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </span>
        </div>
      </SpotlightCard>
    </Link>
  );
}
