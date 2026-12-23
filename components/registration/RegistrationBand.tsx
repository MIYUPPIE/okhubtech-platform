import Link from "next/link";
import { ArrowRight, CalendarClock, Users } from "lucide-react";

import LeadButton from "@/components/leads/LeadButton";
import DroneFlight from "@/components/motion/DroneFlight";
import FamilyAssembly from "@/components/motion/FamilyAssembly";
import Reveal from "@/components/motion/Reveal";
import SectionHeader from "@/components/site/SectionHeader";
import { EFC_REGISTRATION, type BootcampRegistration } from "@/lib/registration";

import EfcRegisterCta, { EfcStatusPill } from "./EfcRegisterCta";

const ink = "text-[#0e0e0e] dark:text-white";
const body = "text-black/70 dark:text-white/70";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";
const card = "flex h-full flex-col rounded-xl border border-[#d6d6d1] bg-white p-7 sm:p-9 dark:border-white/10 dark:bg-[#141414]";
const iconClass = "mt-0.5 h-5 w-5 shrink-0 text-black/60 dark:text-white/60";

/**
 * "Registration open": the 4IR Bootcamp's enrolling cohort and the
 * Engineering Family Challenge side by side, each with its own animation and
 * its own way in. Used on the home page and on /schools.
 *
 * The bootcamp half is built from the bootcamp document (lib/registration.ts),
 * so its ages, hours and tuition always match /bootcamp. The challenge half
 * asks the API whether registration is open right now (EfcRegisterCta).
 *
 * `except` drops one half on that programme's own page.
 */
export default function RegistrationBand({
  bootcamp,
  id = "register",
  eyebrowText = "Registration",
  title = "Two ways to start building.",
  intro,
  except,
}: {
  bootcamp: BootcampRegistration;
  id?: string;
  eyebrowText?: string;
  title?: string;
  intro?: string;
  except?: "bootcamp" | "efc";
}) {
  const showBootcamp = except !== "bootcamp";
  const showEfc = except !== "efc";
  const both = showBootcamp && showEfc;

  return (
    <section id={id} className="container-default section-shell scroll-mt-28" aria-labelledby={`${id}-title`}>
      <Reveal>
        <SectionHeader id={`${id}-title`} eyebrow={eyebrowText} title={title} intro={intro} />
      </Reveal>

      <div className={`mt-12 grid gap-6 ${both ? "lg:grid-cols-2" : ""}`}>
        {showBootcamp && (
          <Reveal className="h-full">
            <article className={card} aria-labelledby={`${id}-bootcamp`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={eyebrow}>
                  {bootcamp.name} · {bootcamp.intake}
                </p>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#0e0e0e] px-3 py-1 text-sm font-medium text-white dark:bg-white dark:text-[#0e0e0e]">
                  Now enrolling
                </span>
              </div>
              <h3 id={`${id}-bootcamp`} className={`mt-5 font-display text-2xl font-semibold tracking-[-0.02em] sm:text-3xl ${ink}`}>
                Robotics, {bootcamp.droneWeek !== null && "drones, "}AI and IoT for ages {bootcamp.ageRange}.
              </h3>

              {bootcamp.droneWeek !== null && (
                <DroneFlight
                  className="mx-auto mt-6 w-full max-w-md"
                  caption={`Week ${bootcamp.droneWeek}: every student assembles a drone and flies it through a gate course.`}
                />
              )}

              <ul className={`mt-6 space-y-3 text-base ${body}`}>
                <li className="flex gap-3">
                  <CalendarClock className={iconClass} aria-hidden="true" />
                  <span>
                    {bootcamp.hours !== "" && <strong className={`font-semibold ${ink}`}>{bootcamp.hours}. </strong>}
                    {bootcamp.days}.
                  </span>
                </li>
                <li className="flex gap-3">
                  <Users className={iconClass} aria-hidden="true" />
                  <span>
                    {bootcamp.months} months, {bootcamp.tuition} tuition. Every student brings their own laptop.
                  </span>
                </li>
              </ul>

              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-4 pt-8">
                <LeadButton kind="bootcamp_application" prefill={{ cohort: bootcamp.intake }} className="btn-primary">
                  Apply for the {bootcamp.intake} <ArrowRight className="h-4 w-4" />
                </LeadButton>
                <Link href={bootcamp.href} className={`inline-flex items-center gap-1.5 text-base font-semibold underline-offset-4 hover:underline ${ink}`}>
                  See the programme <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          </Reveal>
        )}

        {showEfc && (
          <Reveal className="h-full" delay={both ? 0.12 : 0}>
            <article className={card} aria-labelledby={`${id}-efc`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={eyebrow}>{EFC_REGISTRATION.name} · Competition</p>
                <EfcStatusPill />
              </div>
              <h3 id={`${id}-efc`} className={`mt-5 font-display text-2xl font-semibold tracking-[-0.02em] sm:text-3xl ${ink}`}>
                One engineer, technologist, technician and craftsman. One working machine.
              </h3>

              <FamilyAssembly className="mx-auto mt-6 w-full max-w-md" />

              <ul className={`mt-6 space-y-3 text-base ${body}`}>
                <li className="flex gap-3">
                  <Users className={iconClass} aria-hidden="true" />
                  <span>
                    For engineering, technology, technician and craft students aged {EFC_REGISTRATION.ageRange}. Free to enter.
                  </span>
                </li>
                <li className="flex gap-3">
                  <CalendarClock className={iconClass} aria-hidden="true" />
                  <span>Register on your own. No team? We place you in a balanced one.</span>
                </li>
              </ul>

              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-4 pt-8">
                <EfcRegisterCta className={showBootcamp ? "btn-secondary" : "btn-primary"} />
              </div>
            </article>
          </Reveal>
        )}
      </div>
    </section>
  );
}
