/**
 * Everything /bootcamp says: the cohort that is enrolling (ages, length,
 * tuition, the 90/10 split), its sixteen-week plan, the timetables, the
 * laptop requirement, how it is taught and marked, challenges, fees, the
 * optional store, and the copy around the current cohort's builds.
 *
 * One content document, "bootcamp": the PHP API stores it and the admin
 * edits it under Site content > Bootcamp page. BOOTCAMP_PAGE below is the
 * seed the API imports and the copy the build falls back to. The builds
 * themselves are the "bootcamp-projects" collection (lib/bootcamp.ts); the
 * YouTube channel stays in lib/bootcamp.ts, where scripts/verify-bootcamp.mjs
 * checks it is a real profile and not a placeholder.
 *
 * Source for the cohort: the OKHUB 4IR redesign brief (90% practical, 10%
 * theory), approved for the bootcamp on 2026-12-23. Words: the programme is
 * the "4IR Bootcamp" (cohort.name); a cohort is one group of students who
 * start and finish together (cohort.intake, "2027 cohort"). The brief's lab
 * budget, cohort P&L and store revenue projections are internal and never
 * belong here.
 *
 * Rules, enforced by scripts/verify-programmes.mjs on this file, on what the
 * API sends at build time, and (copied into the contract, mirrored in the
 * API's ContentValidator) on every admin save:
 *
 *  - No typed counts or prices in the copy. "Six builds" is "{BuildCount}
 *    builds"; "₦150,000" is "{tuition}", filled from cohort.tuitionNaira.
 *  - No "500+ trained", awards won or impact claims: nothing on file backs them.
 *  - No "academy" or "kids", and no internal planning numbers.
 *  - The plan adds up (cohortProblems below): weeks 1 to N across the
 *    months, practical + theory = 100, marks = 100, timetables run forwards
 *    with no gaps and keep theory near the stated share, fees do not
 *    contradict themselves, store guide prices run low to high.
 *
 * The apply buttons are not here: they open the enquiry form.
 *
 * Import-free so Node can load it directly in the gates.
 */

/** A whole number from 1 up.
 * @asType integer
 * @minimum 1 */
export type WholeCount = number;

/** Whole naira, more than zero.
 * @asType integer
 * @minimum 1 */
export type WholeNaira = number;

/** A share of 100.
 * @asType integer
 * @minimum 0
 * @maximum 100 */
export type Percent = number;

export type BootcampLoopStep = {
  /** Picks the icon. */
  readonly icon: "radar" | "cpu" | "zap";
  /** @minLength 2 */
  readonly label: string;
};

/** A heading block every section shares. */
export type BootcampSectionCopy = {
  /** @minLength 2 */
  readonly eyebrow: string;
  /** @minLength 5 */
  readonly title: string;
  /** @minLength 10 */
  readonly intro: string;
};

/** A named step with one line under it. */
export type BootcampStep = {
  /** @minLength 2 */
  readonly title: string;
  /** @minLength 5 */
  readonly detail: string;
};

export type CohortWeek = {
  readonly week: WholeCount;
  /** What students do that week. @minLength 5 */
  readonly activity: string;
  /** What they take away. @minLength 3 */
  readonly output: string;
};

export type CohortMonth = {
  /** Anchor id. @pattern ^[a-z0-9]+(?:-[a-z0-9]+)*$ */
  readonly id: string;
  readonly month: WholeCount;
  /** @minLength 3 */
  readonly theme: string;
  /** @minLength 3 */
  readonly title: string;
  /** @minItems 1 */
  readonly weeks: readonly CohortWeek[];
  /** The month's real-world challenge. @minLength 20 */
  readonly challenge: string;
  /** Other builds the month covers, shown as chips. */
  readonly extras?: readonly string[];
  /** A short note under the challenge. @minLength 10 */
  readonly note?: string;
};

export type TimetableSlot = {
  /** "12:00 to 12:20", morning to afternoon. @pattern ^\d{1,2}:\d{2} to \d{1,2}:\d{2}$ */
  readonly time: string;
  /** @minLength 2 */
  readonly activity: string;
  /** Breaks sit outside the practical/theory count. */
  readonly kind: "theory" | "practical" | "break";
};

export type Timetable = {
  /** @pattern ^[a-z0-9]+(?:-[a-z0-9]+)*$ */
  readonly id: string;
  /** e.g. "During school term". @minLength 3 */
  readonly label: string;
  /** e.g. "Saturdays". @minLength 3 */
  readonly when: string;
  /** @minItems 1 */
  readonly slots: readonly TimetableSlot[];
};

export type StorePackage = {
  /** @pattern ^[a-z0-9]+(?:-[a-z0-9]+)*$ */
  readonly id: string;
  /** @minLength 3 */
  readonly name: string;
  /** Guide price range in naira, confirmed on the materials list. */
  readonly priceMin: WholeNaira;
  readonly priceMax: WholeNaira;
  /** @minItems 1 */
  readonly contents: readonly string[];
};

export type BootcampContent = {
  readonly seo: {
    /** Search result snippet. Tokens are filled before it is sent. @minLength 70 @maxLength 160 */
    readonly description: string;
  };
  readonly cohort: {
    /** The programme's name: the page title and {cohortName} on every page. @minLength 3 @maxLength 60 */
    readonly name: string;
    /** The cohort that is enrolling, e.g. "2027 cohort". The apply form records it. @minLength 3 @maxLength 40 */
    readonly intake: string;
    readonly ageMin: WholeCount;
    readonly ageMax: WholeCount;
    readonly months: WholeCount;
    readonly weeks: WholeCount;
    /** Tuition for the whole programme, per student. */
    readonly tuitionNaira: WholeNaira;
    readonly practicalPercent: Percent;
    readonly theoryPercent: Percent;
  };
  readonly hero: {
    /** Small line above the title. @minLength 3 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 10 */
    readonly intro: string;
    /** The four figures under the hero. Write tokens, not numbers. @minItems 1 @maxItems 4 */
    readonly facts: readonly { readonly value: string; readonly label: string }[];
    /** The line under the figures. @minLength 5 */
    readonly laptopNote: string;
    /** Links to the sections below. Each href is "#" and a section id. @minItems 1 */
    readonly onThisPage: readonly { readonly href: string; readonly label: string }[];
  };
  readonly promises: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minItems 1 */
    readonly items: readonly BootcampStep[];
  };
  readonly method: BootcampSectionCopy & {
    /** Experience, explore, build... @minItems 1 */
    readonly steps: readonly BootcampStep[];
    /** Caption over the "elsewhere / here" table. @minLength 3 */
    readonly contrastCaption: string;
    /** @minItems 1 */
    readonly contrast: readonly { readonly usual: string; readonly here: string }[];
  };
  readonly curriculum: BootcampSectionCopy & {
    /** @minItems 1 */
    readonly months: readonly CohortMonth[];
  };
  readonly timetable: BootcampSectionCopy & {
    /** @minItems 1 */
    readonly tables: readonly Timetable[];
  };
  readonly laptop: BootcampSectionCopy & {
    /** @minItems 1 */
    readonly spec: readonly { readonly part: string; readonly minimum: string; readonly recommended: string }[];
    /** @minItems 1 */
    readonly uses: readonly string[];
    /** Installed before the first session. @minItems 1 */
    readonly software: readonly { readonly name: string; readonly purpose: string }[];
    /** @minLength 5 */
    readonly softwareNote: string;
  };
  readonly teach: BootcampSectionCopy & {
    /** @minItems 1 */
    readonly steps: readonly BootcampStep[];
    /** @minItems 1 */
    readonly rules: readonly string[];
    /** @minLength 5 */
    readonly rulesNote: string;
    /** How each student is marked. Weights add up to 100. @minItems 1 */
    readonly assessment: readonly { readonly area: string; readonly weight: Percent }[];
    /** @minLength 5 */
    readonly assessmentNote: string;
    /** What each student's portfolio holds. @minItems 1 */
    readonly portfolio: readonly string[];
  };
  readonly challenges: BootcampSectionCopy & {
    /** @minItems 1 */
    readonly events: readonly BootcampStep[];
    /** @minItems 1 */
    readonly points: readonly { readonly achievement: string; readonly points: WholeCount }[];
    /** End-of-cohort prizes, shown as chips. @minItems 1 */
    readonly prizes: readonly string[];
  };
  readonly fees: BootcampSectionCopy & {
    /** @minItems 1 */
    readonly admission: readonly string[];
    /** @minItems 1 */
    readonly includes: readonly string[];
    /** @minItems 1 */
    readonly excludes: readonly string[];
    /** @minLength 5 */
    readonly excludesNote: string;
  };
  readonly store: BootcampSectionCopy & {
    /** @minItems 1 */
    readonly packages: readonly StorePackage[];
    /** How buying works, as numbered rows. @minItems 1 */
    readonly how: readonly string[];
  };
  readonly builds: BootcampSectionCopy & {
    /** The loop every build runs, shown as chips with arrows. @minItems 1 @maxItems 5 */
    readonly loop: readonly BootcampLoopStep[];
  };
  readonly follow: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 2 */
    readonly linkLabel: string;
  };
  readonly cta: {
    /** @minLength 3 */
    readonly title: string;
    /** @minLength 10 */
    readonly body: string;
  };
};

/** The ids of the sections /bootcamp renders, in page order. hero.onThisPage may only link these. */
export const BOOTCAMP_SECTIONS = [
  "how-it-works",
  "curriculum",
  "timetable",
  "laptop",
  "teach-to-learn",
  "challenges",
  "fees",
  "store",
  "current-cohort",
] as const;

/** The {tokens} /bootcamp copy may use. lib/programme-facts.ts fills each from the data. */
export const BOOTCAMP_TOKENS = {
  cohortName: "the programme's name, e.g. 4IR Bootcamp",
  intake: "the cohort that is enrolling, e.g. 2027 cohort",
  buildCount: 'number of published builds as a word, e.g. "six"',
  BuildCount: 'the same, capitalised for the start of a sentence, e.g. "Six"',
  ageRange: 'the age range, e.g. "10 to 16"',
  months: "length in months, e.g. 4",
  weeks: "length in weeks, e.g. 16",
  tuition: "tuition in naira, e.g. ₦150,000",
  practical: "the practical share, e.g. 90%",
  theory: "the theory share, e.g. 10%",
} as const;

/** ₦150,000: one format for every price on the page. */
export function naira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}

/** "1:15" in a morning-to-afternoon timetable, as minutes after midnight. */
export function clockMinutes(clock: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(clock.trim());
  if (!m) return Number.NaN;
  let h = Number(m[1]);
  if (h < 7) h += 12; // 1:00 to 6:59 are afternoon
  return h * 60 + Number(m[2]);
}

/**
 * Whether the cohort's plan adds up. The gate, the build-time content sync
 * and the API's admin save (ContentValidator::bootcampRules) all run this.
 * @returns problems; empty means the document can be published
 */
export function cohortProblems(doc: BootcampContent): string[] {
  const problems: string[] = [];
  const c = doc.cohort;
  const seq = (n: number) => Array.from({ length: n }, (_, i) => i + 1).join();

  if (!(c.ageMin < c.ageMax)) problems.push(`cohort: ages ${c.ageMin} to ${c.ageMax} is not a range`);
  if (c.practicalPercent + c.theoryPercent !== 100) {
    problems.push(`cohort: practical ${c.practicalPercent}% and theory ${c.theoryPercent}% must add up to 100%`);
  }

  const months = doc.curriculum.months.map((m) => m.month);
  if (months.join() !== seq(c.months)) problems.push(`curriculum: months are ${months.join(", ")}; expected 1 to ${c.months}`);
  const weeks = doc.curriculum.months.flatMap((m) => m.weeks.map((w) => w.week));
  if (weeks.join() !== seq(c.weeks)) problems.push(`curriculum: weeks are ${weeks.join(", ")}; expected 1 to ${c.weeks} in order`);
  const monthIds = doc.curriculum.months.map((m) => m.id);
  for (const id of new Set(monthIds)) if (monthIds.filter((x) => x === id).length > 1) problems.push(`curriculum: month id "${id}" is used twice`);

  const marks = doc.teach.assessment.reduce((s, a) => s + a.weight, 0);
  if (marks !== 100) problems.push(`teach.assessment: weights add up to ${marks}%, not 100%`);

  const tableIds = doc.timetable.tables.map((t) => t.id);
  for (const id of new Set(tableIds)) if (tableIds.filter((x) => x === id).length > 1) problems.push(`timetable: id "${id}" is used twice`);
  for (const t of doc.timetable.tables) {
    let teaching = 0;
    let theory = 0;
    let prevEnd: number | undefined;
    for (const s of t.slots) {
      const [a, b] = s.time.split(" to ").map(clockMinutes) as [number, number];
      if (!(a < b)) {
        problems.push(`timetable ${t.id}: "${s.time}" does not run forwards`);
        continue;
      }
      if (prevEnd !== undefined && a !== prevEnd) problems.push(`timetable ${t.id}: a gap or overlap before "${s.time}"`);
      prevEnd = b;
      if (s.kind !== "break") teaching += b - a;
      if (s.kind === "theory") theory += b - a;
    }
    const share = teaching === 0 ? 0 : (100 * theory) / teaching;
    if (Math.abs(share - c.theoryPercent) > 5) {
      problems.push(`timetable ${t.id}: theory is ${share.toFixed(1)}% of teaching time; the page promises about ${c.theoryPercent}%`);
    }
  }

  const included = new Set(doc.fees.includes.map((s) => s.toLowerCase()));
  for (const x of doc.fees.excludes) if (included.has(x.toLowerCase())) problems.push(`fees: "${x}" is both included and not included`);
  if (!doc.fees.excludes.some((x) => /laptop/i.test(x))) problems.push("fees.excludes: the personal laptop must be listed as not included");
  if (!doc.fees.admission.some((x) => /laptop/i.test(x))) problems.push("fees.admission: the laptop requirement is missing");

  const packageIds = doc.store.packages.map((p) => p.id);
  for (const id of new Set(packageIds)) if (packageIds.filter((x) => x === id).length > 1) problems.push(`store: package id "${id}" is used twice`);
  for (const p of doc.store.packages) {
    if (!(p.priceMin < p.priceMax)) problems.push(`store: ${p.name} guide price ${naira(p.priceMin)} to ${naira(p.priceMax)} runs backwards`);
  }

  const sections: readonly string[] = BOOTCAMP_SECTIONS;
  for (const [i, link] of doc.hero.onThisPage.entries()) {
    if (!link.href.startsWith("#") || !sections.includes(link.href.slice(1))) {
      problems.push(`hero.onThisPage[${i}]: ${link.href} is not a section of /bootcamp; use one of ${sections.map((s) => `#${s}`).join(", ")}`);
    }
  }
  return problems;
}

export const BOOTCAMP_PAGE: BootcampContent = {
  seo: {
    description:
      "{cohortName} {intake}, Ibadan: robotics, drones, AI, coding and IoT for ages {ageRange}. {months} months, {practical} practical, {tuition}. Own laptop required.",
  },
  cohort: {
    name: "4IR Bootcamp",
    intake: "2027 cohort",
    ageMin: 10,
    ageMax: 16,
    months: 4,
    weeks: 16,
    tuitionNaira: 150_000,
    practicalPercent: 90,
    theoryPercent: 10,
  },
  hero: {
    eyebrow: "{cohortName} · {intake} · ages {ageRange}",
    title: "The future is built, not just learned.",
    intro:
      "Robotics, drones, artificial intelligence, software, electronics, IoT, smart security, automation and digital fabrication. For {months} months the {intake} spends {practical} of its time building, testing, breaking and fixing real technology, and {theory} on the theory it needs to do that. Saturdays in term, weekdays in the holidays, 12pm to 3pm.",
    facts: [
      { value: "{practical}", label: "Practical: building, coding, testing" },
      { value: "{theory}", label: "Theory, taught when the build needs it" },
      { value: "{tuition}", label: "Tuition for {months} months" },
      { value: "{ageRange}", label: "Age range" },
    ],
    laptopNote: "Every student brings their own laptop to every session.",
    onThisPage: [
      { href: "#how-it-works", label: "How it works" },
      { href: "#curriculum", label: "{weeks}-week plan" },
      { href: "#timetable", label: "Timetable" },
      { href: "#laptop", label: "Laptop" },
      { href: "#fees", label: "Fees" },
      { href: "#store", label: "Kits and books" },
      { href: "#current-cohort", label: "Current builds" },
    ],
  },
  promises: {
    eyebrow: "Non-negotiable",
    title: "Three things we do not bend on.",
    items: [
      { title: "Every child builds.", detail: "Not watches the instructor build." },
      { title: "Every child owns their learning.", detail: "Their own laptop, their own portfolio, their own assessment." },
      { title: "Every child can explain their invention.", detail: "Understanding what you built counts as much as building it." },
    ],
  },
  method: {
    eyebrow: "{practical} practical, {theory} theory",
    title: "Less like a classroom. More like an engineering lab.",
    intro:
      "Theory arrives at the moment a build needs it: motor polarity when the robot will not turn, voltage when the LED will not light. Every topic ends with something the student can switch on and show.",
    steps: [
      { title: "Experience", detail: "Meet the problem: see it, touch it, try the finished thing." },
      { title: "Explore", detail: "Take it apart. What senses, what decides, what moves?" },
      { title: "Build", detail: "Wire it, code it, assemble it on your own laptop and bench." },
      { title: "Test", detail: "Run it until it breaks, then find out why." },
      { title: "Improve", detail: "Fix the fault, then make it faster, safer or smarter." },
      { title: "Present", detail: "Show it working and explain how someone else could rebuild it." },
    ],
    contrastCaption: "Every topic ends in something that works",
    contrast: [
      { usual: "Learn about robots", here: "Build a robot" },
      { usual: "Learn about drones", here: "Assemble, program and fly a drone" },
      { usual: "Learn about CCTV", here: "Configure a miniature CCTV system" },
      { usual: "Learn about AI", here: "Build an object detection application" },
      { usual: "Learn about programming", here: "Develop a working application" },
      { usual: "Learn about electronics", here: "Construct a working circuit" },
      { usual: "Learn about access control", here: "Build an RFID smart door" },
      { usual: "Learn about IoT", here: "Create a connected smart home" },
      { usual: "Learn about 3D design", here: "Design and print a physical component" },
    ],
  },
  curriculum: {
    eyebrow: "{months} months, {weeks} weeks",
    title: "One working output every week.",
    intro:
      "Each month is built around a real engineering challenge, not a textbook chapter. By week {weeks} every student has built, and can explain, a complete innovation project.",
    months: [
      {
        id: "month-1",
        month: 1,
        theme: "Discover, create and programme",
        title: "Build your first technology",
        weeks: [
          { week: 1, activity: "Laptop setup, coding games and technology exploration", output: "First computer program" },
          { week: 2, activity: "Build interactive games with Scratch and Python", output: "Working computer game" },
          { week: 3, activity: "Design and assemble electronic circuits", output: "Functional electronic circuit" },
          { week: 4, activity: "Program sensors and microcontrollers", output: "Automated sensor system" },
        ],
        challenge: "Build a smart night light that switches itself on when the room gets dark.",
      },
      {
        id: "month-2",
        month: 2,
        theme: "Make machines think and move",
        title: "Robotics, drones, IoT and automation",
        weeks: [
          { week: 5, activity: "Assemble a robot chassis and connect the motors", output: "Moving robot" },
          { week: 6, activity: "Program ultrasonic and infrared sensors into autonomous behaviours", output: "Obstacle-avoiding robot" },
          { week: 7, activity: "Drone flight principles, assembly, safety checks and first flights", output: "Flying drone" },
          { week: 8, activity: "Connect an ESP32 to a wireless network", output: "IoT monitoring device" },
        ],
        challenge: "Build a robot that navigates an obstacle course, then fly a drone through a gate course.",
        extras: [
          "Programmed drone flight paths",
          "Smart plant watering",
          "Temperature monitoring",
          "Automatic streetlights",
          "Water-level monitoring",
          "Smart dustbin",
        ],
      },
      {
        id: "month-3",
        month: 3,
        theme: "Build intelligent systems",
        title: "Artificial intelligence, software and smart security",
        weeks: [
          { week: 9, activity: "Experiment with AI models", output: "AI classification application" },
          { week: 10, activity: "Build computer vision projects", output: "Object detection application" },
          { week: 11, activity: "Develop websites and applications", output: "Functional web application" },
          { week: 12, activity: "Configure CCTV and IP networking", output: "Working miniature CCTV system" },
        ],
        challenge:
          "Build a simulated smart security system that identifies objects, detects movement and shows alerts on a dashboard.",
        note: "Students learn the difference between object detection, facial recognition and identity verification. They work with safe demonstration datasets, never real children's biometric data.",
      },
      {
        id: "month-4",
        month: 4,
        theme: "Become a technology innovator",
        title: "Smart infrastructure and innovation",
        weeks: [
          { week: 13, activity: "Build RFID access control", output: "Smart electronic door" },
          { week: 14, activity: "3D design, printing and AR exploration", output: "Physical 3D component" },
          { week: 15, activity: "Integrate hardware and software", output: "Integrated technology prototype" },
          { week: 16, activity: "Testing, debugging and exhibition preparation", output: "Completed innovation project" },
        ],
        challenge: "Design a smart school, and show how every technology from the four months connects.",
        extras: [
          "RFID identification",
          "Automated gate prototype",
          "CCTV monitoring",
          "Drone patrol of the school grounds",
          "Smart lighting",
          "Environmental sensors",
          "Attendance management software",
          "An integrated dashboard",
        ],
      },
    ],
  },
  timetable: {
    eyebrow: "Timetable",
    title: "Short explanation, long build, then show it.",
    intro:
      "Every session runs from 12pm to 3pm. It opens with about twenty minutes of explanation and closes with students showing their work. Breaks sit outside the practical and theory count.",
    tables: [
      {
        id: "saturdays",
        label: "During school term",
        when: "Saturdays",
        slots: [
          { time: "12:00 to 12:20", activity: "Challenge introduction and technical explanation", kind: "theory" },
          { time: "12:20 to 1:20", activity: "Practical building", kind: "practical" },
          { time: "1:20 to 1:40", activity: "Break", kind: "break" },
          { time: "1:40 to 2:40", activity: "Coding, drone flight and project development", kind: "practical" },
          { time: "2:40 to 3:00", activity: "Demonstration and feedback", kind: "practical" },
        ],
      },
      {
        id: "holidays",
        label: "During school holidays",
        when: "Monday to Friday",
        slots: [
          { time: "12:00 to 12:20", activity: "Daily engineering challenge", kind: "theory" },
          { time: "12:20 to 1:20", activity: "Practical development", kind: "practical" },
          { time: "1:20 to 1:40", activity: "Break", kind: "break" },
          { time: "1:40 to 2:30", activity: "Coding, drone flight and hardware integration", kind: "practical" },
          { time: "2:30 to 3:00", activity: "Project testing and presentation", kind: "practical" },
        ],
      },
    ],
  },
  laptop: {
    eyebrow: "Admission requirement",
    title: "Every student brings their own laptop.",
    intro:
      "A personal laptop is a condition of admission, not a suggestion. It is where students write code, design in 3D, program boards and keep their portfolio, in class and at home. Hardware work is done in pairs on the lab's equipment; programming is always individual.",
    spec: [
      { part: "Processor", minimum: "Intel Core i3 or Ryzen 3", recommended: "Core i5 or Ryzen 5" },
      { part: "Memory (RAM)", minimum: "8GB", recommended: "16GB" },
      { part: "Storage", minimum: "256GB SSD", recommended: "512GB SSD" },
      { part: "Operating system", minimum: "Windows 10 or 11, or Linux", recommended: "Windows 11 or Linux" },
      { part: "Graphics", minimum: "Integrated graphics", recommended: "Dedicated GPU optional" },
      { part: "Internet", minimum: "Wi-Fi", recommended: "Wi-Fi" },
    ],
    uses: [
      "Write and run Python programs",
      "Build websites and applications",
      "Program Arduino and ESP32 boards",
      "Design 3D objects",
      "Simulate robots",
      "Program drone flight paths",
      "Build AI and computer vision applications",
      "Configure and monitor networks",
      "Document every engineering project",
      "Keep a personal digital portfolio",
    ],
    software: [
      { name: "VS Code", purpose: "Programming" },
      { name: "Python", purpose: "AI and software development" },
      { name: "Arduino IDE", purpose: "Robotics and embedded systems" },
      { name: "Tinkercad", purpose: "Electronics and 3D design" },
      { name: "Blender", purpose: "3D modelling" },
      { name: "FreeCAD", purpose: "Engineering design" },
      { name: "Webots", purpose: "Robotics simulation" },
      { name: "GitHub Desktop", purpose: "Project version control" },
      { name: "Chrome or Firefox", purpose: "Web development" },
      { name: "Cisco Packet Tracer", purpose: "Networking" },
    ],
    softwareNote: "If a program is too heavy for a student's laptop, they use the browser version or one of the lab's shared computers.",
  },
  teach: {
    eyebrow: "Teach to learn",
    title: "Every child understands what they build.",
    intro:
      "Following instructions to a working robot is not enough. Each student must know why it works and be able to show someone else how to rebuild it. Every student keeps a portfolio of their own work, which says more than a certificate alone.",
    steps: [
      { title: "Instructor demonstrates", detail: "The instructor sets the challenge and shows the tools and principles it needs." },
      { title: "Students build on their own", detail: "Every child attempts the project on their own laptop and the shared lab equipment." },
      { title: "Students troubleshoot", detail: "They find the faults, test fixes and write down what they discover." },
      { title: "Students teach each other", detail: "Each child explains a concept or demonstrates a working part to a classmate." },
      { title: "Students present", detail: "They explain the problem, the design, the tools, the build and the result." },
    ],
    rules: [
      "Every student builds.",
      "Every student writes or changes code.",
      "Every student operates the equipment.",
      "Every student explains what they built.",
      "Every student is assessed individually, even on a team project.",
    ],
    rulesNote: "No team project lets one advanced child do the work while the others watch.",
    assessment: [
      { area: "Practical project execution", weight: 35 },
      { area: "Individual technical understanding", weight: 20 },
      { area: "Programming and implementation", weight: 15 },
      { area: "Problem-solving and troubleshooting", weight: 15 },
      { area: "Teamwork and knowledge sharing", weight: 10 },
      { area: "Project presentation", weight: 5 },
    ],
    assessmentNote: "A student who cannot explain or rebuild their project does not get full marks because their team's prototype works.",
    portfolio: ["Code", "Project photographs", "Circuit diagrams", "Design files", "Technical notes", "Recorded demonstrations"],
  },
  challenges: {
    eyebrow: "Challenges and rewards",
    title: "Saturdays that do not feel like school.",
    intro: "Races, battles and demo days keep the cohort building. Points reward helping a classmate as much as winning.",
    events: [
      { title: "Robot Race Day", detail: "Students race the robots they built and programmed." },
      { title: "Drone Flight Challenge", detail: "Students fly the drones they assembled through a gate course, by hand and by program." },
      { title: "Innovation Challenge", detail: "A real problem from the community, and a deadline to solve it." },
      { title: "Coding Battles", detail: "Friendly contests in logic, debugging and problem-solving." },
      { title: "Team Engineering", detail: "Groups design and build one working system together." },
      { title: "Demo Friday", detail: "Every Friday in the holidays, students show what they built that week." },
    ],
    points: [
      { achievement: "Complete a practical task", points: 10 },
      { achievement: "Solve a technical problem on your own", points: 15 },
      { achievement: "Help another student", points: 10 },
      { achievement: "Complete a weekly challenge", points: 20 },
      { achievement: "Present a working project", points: 25 },
      { achievement: "Win a team competition", points: 30 },
    ],
    prizes: [
      "Best Young Engineer",
      "Best Programmer",
      "Best Robotics Innovator",
      "Best Drone Pilot",
      "Best Problem Solver",
      "Best Team Player",
      "Most Improved Student",
    ],
  },
  fees: {
    eyebrow: "Fees for the {intake}",
    title: "{tuition} for {months} months. Here is exactly what that covers.",
    intro:
      "Tuition pays for teaching, lab time and assessment. Laptops, books and take-home kits are not part of it, and we tell you about them before you enrol, not after.",
    admission: [
      "Aged {ageRange}",
      "Has a personal laptop that meets the minimum specification",
      "Can attend practical sessions consistently",
      "Willing to take part in individual and group projects",
      "Has a parent's or guardian's consent",
      "Agrees to follow the lab safety rules",
    ],
    includes: [
      "All scheduled training sessions",
      "Instructor guidance",
      "Shared lab equipment during class",
      "Practical assignments",
      "Project assessments",
      "Final project exhibition",
      "Programme certificate",
    ],
    excludes: [
      "Personal laptop",
      "Textbooks and printed books",
      "Take-home robotics kits",
      "Personal electronic components",
      "Optional take-home project materials",
    ],
    excludesNote: "Kits and books are optional and sold separately. You will see the materials list before you enrol.",
  },
  store: {
    eyebrow: "OKHub Learning Store",
    title: "Kits and books to keep building at home. Optional.",
    intro:
      "Packages are modular: nobody buys everything at admission. Prices are guides and are confirmed on the materials list sent before each module.",
    packages: [
      {
        id: "beginner-electronics",
        name: "Beginner Electronics Kit",
        priceMin: 15_000,
        priceMax: 25_000,
        contents: ["Breadboard", "LEDs and resistors", "Jumper wires", "Basic sensors", "Small electronic components"],
      },
      {
        id: "arduino-robotics",
        name: "Arduino Robotics Kit",
        priceMin: 35_000,
        priceMax: 55_000,
        contents: ["Arduino-compatible board", "Robot chassis", "Motors and wheels", "Ultrasonic sensor", "Motor driver", "Connecting cables"],
      },
      {
        id: "advanced-iot",
        name: "Advanced IoT Kit",
        priceMin: 45_000,
        priceMax: 75_000,
        contents: ["ESP32 development board", "Sensors", "Display", "Relay module", "Connectivity components", "Electronics accessories"],
      },
      {
        id: "book-bundle",
        name: "Engineering Book Bundle",
        priceMin: 10_000,
        priceMax: 20_000,
        contents: ["Introduction to programming", "Practical electronics", "Robotics and automation", "Student project workbook"],
      },
    ],
    how: [
      "Each student gets a recommended materials list before every module.",
      "Buy from the OKHub Learning Store, or source equivalent parts elsewhere that meet the same specification.",
      "In class, students use the shared lab equipment, so nobody waits on a purchase to start.",
      "A personal kit goes home for practice between sessions.",
      "Replacement parts and expansion kits are available as students move up.",
    ],
  },
  builds: {
    eyebrow: "Running now: the current cohort",
    title: "{BuildCount} systems, start to finish.",
    intro: "Sensing, decisions and actuation: the same loop, {buildCount} different problems.",
    loop: [
      { icon: "radar", label: "Sensing" },
      { icon: "cpu", label: "Decisions" },
      { icon: "zap", label: "Actuation" },
    ],
  },
  follow: {
    eyebrow: "Follow the builds",
    title: "Cohort work goes up on YouTube.",
    linkLabel: "Open the channel",
  },
  cta: {
    title: "Apply for the {intake}.",
    body: "Ages {ageRange}. {months} months. {tuition} tuition. Bring a laptop and be ready to build.",
  },
};
