/**
 * The secondary-school partnership: student lab, staff training, kits.
 *
 * Single source of truth for /schools. The same programme is sold as a PDF
 * built from docs/secondary-school-partnership/content.py; the session plan,
 * three-day timetable and chapter list here mirror that file, and
 * scripts/verify-kits.mjs fails the build if they drift (chapter coverage,
 * hours per day, session count, chapter titles).
 *
 * Kept off this page on purpose:
 *
 *  - No school is named. A named school in the PDF is a proposal to that
 *    school, not a client reference we have permission to publish.
 *  - No third-party statistics. The PDF cites them with sources; a web page
 *    that quotes them loses the footnotes and turns them into our claims.
 *  - No training fee. Training is quoted per school; kit prices come from
 *    lib/kits.ts.
 *
 * The page copy below the session plan (SCHOOLS) is the "schools" content
 * document: the admin edits it under Site content > Schools page, and
 * scripts/verify-programmes.mjs checks it. The book, chapters, sessions and the
 * three-day timetable stay here, because they must match the PDF.
 *
 * Import-free so the gate can run it directly under Node's type stripping.
 */

export const BOOK = {
  title: "Robotics for Everyone",
  subtitle: "A Practical Guide for Beginners",
  author: "Okanlawon Olayemi",
  pages: 331,
  chapters: 20,
  projects: 18,
} as const;

/** Chapter number and title, exactly as printed in the book's contents. */
export const CHAPTERS: readonly (readonly [number, string])[] = [
  [1, "What Is a Robot?"],
  [2, "The Building Blocks of a Robot"],
  [3, "Thinking Like a Robotics Engineer"],
  [4, "Electronics Essentials"],
  [5, "Your First Microcontroller Boards"],
  [6, "Programming Robots in C, C++ and Python"],
  [7, "Sensing the World"],
  [8, "Distance, Motion and Position Sensors"],
  [9, "Identification, Switching, Displays and Wireless"],
  [10, "Motors, Servos and Actuators"],
  [11, "Introduction to Control Systems"],
  [12, "Practical Motor Control"],
  [13, "Wheeled Robots"],
  [14, "Legged Robots and the Hexapod"],
  [15, "Adding Computer Vision to Your Robot"],
  [16, "ROS 2 Basics"],
  [17, "Physical AI, Language Models and Humanoid Robots"],
  [18, "Simulation and Testing Before You Build"],
  [19, "Safety, Ethics and Real-World Considerations"],
  [20, "Where to Go From Here"],
];

export type Session = {
  readonly n: number;
  readonly title: string;
  readonly chapters: readonly number[];
  readonly activity: string;
  readonly outcome: string;
};

/** The ten-session academy. Three hours each. Every chapter 1 to 20 is in exactly one session or in OPTIONAL_CHAPTERS. */
export const SESSIONS: readonly Session[] = [
  { n: 1, title: "What a robot is, and what it is made of", chapters: [1, 2],
    activity: "Sort real machines into robot and not-robot. Draw the sense, think, act loop for a school object.",
    outcome: "A shared definition and a block diagram teachers can reuse in class." },
  { n: 2, title: "Safety first, then the engineering mindset", chapters: [3, 19],
    activity: "Run the Safety Notes checklist on your own lab. Write a power budget and a test plan.",
    outcome: "A signed-off lab safety routine. No teacher takes student kits until this is passed." },
  { n: 3, title: "Electronics and your first boards", chapters: [4, 5],
    activity: "Ohm's law on a breadboard with a multimeter. Blink an LED on the Uno and on the ESP32.",
    outcome: "Confidence to wire, measure and flash a board without help." },
  { n: 4, title: "Programming in C, C++ and Python", chapters: [6],
    activity: "Write, break and debug sketches. Run the same idea in MicroPython on the ESP32.",
    outcome: "A debugging routine teachers can model aloud to a class." },
  { n: 5, title: "Sensing the world", chapters: [7],
    activity: "Sensor projects 1 to 8: temperature, rain, soil, gas, light, touch, sound.",
    outcome: "Eight working sensor builds and the classroom version of each." },
  { n: 6, title: "Distance, motion, identification and wireless", chapters: [8, 9],
    activity: "Sensor projects 9 to 18: ultrasonic, PIR, tilt, reed, MPU-6050, RFID, relay, LCD, radio, ESP-NOW.",
    outcome: "All eighteen projects done once, by the teacher, before any student does them." },
  { n: 7, title: "Motors, feedback and PID", chapters: [10, 11],
    activity: "Drive DC motors, servos and a stepper. Tune a simple controller and watch it settle.",
    outcome: "A plain-language way to explain feedback to a JSS3 or SS1 class." },
  { n: 8, title: "Practical motor control", chapters: [12],
    activity: "Motor driver wiring, speed control, encoders. Make a chassis drive straight.",
    outcome: "A chassis that drives straight, and the reason it did not at first." },
  { n: 9, title: "Wheeled robots and robot vision", chapters: [13, 15],
    activity: "Build the line follower and obstacle avoider. Stream video from an ESP32-CAM and track a colour.",
    outcome: "The two capstone builds students will attempt in Term 2." },
  { n: 10, title: "Simulate, think about AI, plan the term", chapters: [17, 18, 20],
    activity: "Obstacle avoidance in Webots. Connect a language model to a robot through an allowed-commands list. Draft the Term 1 plan.",
    outcome: "A teaching plan for the term and the practical assessment." },
];

/** Not in a core session: for the teacher who will lead a club. */
export const OPTIONAL_CHAPTERS = [
  { chapter: 14, note: "The hexapod: a servo-heavy build for an after-school club lead." },
  { chapter: 16, note: "ROS 2 basics: for the teacher who will lead the SS2 to SS3 AI club." },
] as const;

export type Block = {
  readonly start: string;
  readonly hours: number;
  readonly activity: string;
  readonly chapters: readonly number[];
};

export type Day = { readonly day: number; readonly title: string; readonly blocks: readonly Block[] };

/** The three-day intensive. Six contact hours a day. */
export const THREE_DAY: readonly Day[] = [
  { day: 1, title: "Safe, wired and running", blocks: [
    { start: "09:00", hours: 1.5, activity: "What a robot is and what it is made of. Sense, think, act on real machines.", chapters: [1, 2] },
    { start: "10:45", hours: 1.5, activity: "Safety gate: Safety Notes, batteries, soldering, a stop switch on every robot. Gate 1 sign-off.", chapters: [3, 19] },
    { start: "13:15", hours: 1.75, activity: "Electronics on a breadboard: Ohm's law, multimeter, voltage divider.", chapters: [4] },
    { start: "15:15", hours: 1.25, activity: "First boards: blink an LED on the Uno and the ESP32, then write and debug a first sketch.", chapters: [5, 6] },
  ] },
  { day: 2, title: "Sense and move", blocks: [
    { start: "09:00", hours: 1.5, activity: "The sensors teachers use most: DHT11 temperature, HC-SR04 ultrasonic, PIR motion.", chapters: [7, 8] },
    { start: "10:45", hours: 1.5, activity: "Identify, switch, display: RFID reader, relay, LCD.", chapters: [9] },
    { start: "13:15", hours: 1.75, activity: "Motors, servos and an H-bridge driver. Drive a DC motor both ways.", chapters: [10] },
    { start: "15:15", hours: 1.25, activity: "Feedback in plain language, then motor control for a robot that drives straight.", chapters: [11, 12] },
  ] },
  { day: 3, title: "Build, teach, plan", blocks: [
    { start: "09:00", hours: 2, activity: "Build a wheeled robot from a Rover M2 kit: chassis, driver, ultrasonic obstacle avoider.", chapters: [13] },
    { start: "11:15", hours: 1, activity: "Test plan and simulation: test on the bench first, then see the same logic in Webots.", chapters: [18] },
    { start: "13:15", hours: 1.75, activity: "Teaching clinic: each teacher teaches a 10-minute segment to the group. Gate 2 knowledge check against the book's answer key.", chapters: [] },
    { start: "15:15", hours: 1.25, activity: "Plan the term, set the self-study route, choose the lab lead.", chapters: [20] },
  ] },
];

export const HOURS_PER_DAY = 6;
export const SESSION_HOURS = 3;


// ---------------------------------------------------------------------------
// The "schools" content document: everything /schools says that is not the
// book or the session plan above
// ---------------------------------------------------------------------------

/** A link to a section of /schools, e.g. "#lab-packs". */
export type SchoolsAnchor = {
  /** @minLength 2 */
  readonly label: string;
  /** One of the page's sections. @pattern ^#[a-z0-9-]+$ */
  readonly href: string;
};

export type SchoolsPart = {
  /** @minLength 3 */
  readonly title: string;
  /** @minLength 10 */
  readonly detail: string;
  /** The section that covers it. Leave it out for no "Read more". @pattern ^#[a-z0-9-]+$ */
  readonly href?: string;
};

export type PathwayStage = {
  /** @minLength 2 */
  readonly stage: string;
  /** Class levels, e.g. "JSS1 to JSS2". @minLength 2 */
  readonly level: string;
  /** @minLength 10 */
  readonly detail: string;
  /** Book chapters, e.g. "Ch. 4 to 6". @minLength 2 */
  readonly chapters: string;
  /** Kit slugs from the catalogue. Empty shows "any lab kit". */
  readonly kits: readonly string[];
};

export type SchoolsTool = {
  /** @minLength 2 */
  readonly tool: string;
  /** @minLength 2 */
  readonly level: string;
  /** @minLength 10 */
  readonly detail: string;
};

export type SchoolsTrack = {
  /** The letter in the margin. @minLength 1 @maxLength 2 */
  readonly track: string;
  /** @minLength 3 */
  readonly title: string;
  /** @minLength 10 */
  readonly detail: string;
};

export type TrainingOptionCopy = {
  /** Which option: its contact hours and timetable come from the session plan. Each appears once. */
  readonly key: "intensive" | "academy";
  /** @minLength 3 */
  readonly name: string;
  /** @minLength 10 */
  readonly when: string;
  /** @minLength 5 */
  readonly builds: string;
  /** @minLength 10 */
  readonly after: string;
  /** @minLength 10 */
  readonly bestFor: string;
  /** The text on the timetable disclosure, e.g. "See the three days". @minLength 3 */
  readonly timetableLabel: string;
};

export type HandoverStep = {
  /** @minLength 2 */
  readonly term: string;
  /** @minLength 2 */
  readonly title: string;
  /** @minLength 10 */
  readonly detail: string;
};

export type Milestone = {
  /** @minLength 2 */
  readonly when: string;
  /** @minLength 10 */
  readonly what: string;
};

export type SchoolsContent = {
  readonly seo: {
    /** @minLength 5 @maxLength 60 */
    readonly title: string;
    /** @minLength 70 @maxLength 160 */
    readonly description: string;
  };
  readonly hero: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 10 */
    readonly title: string;
    /** @minLength 40 */
    readonly intro: string;
    /** The "On this page" chips. @minItems 1 */
    readonly onThisPage: readonly SchoolsAnchor[];
  };
  readonly parts: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 2 */
    readonly readMore: string;
    /** @minItems 1 @maxItems 6 */
    readonly items: readonly SchoolsPart[];
  };
  readonly studentLab: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** Intro, before the link to the bootcamp. */
    readonly introBefore: string;
    /** The link to /bootcamp in the middle of the intro. @minLength 2 */
    readonly introLink: string;
    /** Intro, after the link. */
    readonly introAfter: string;
    /** @minLength 5 */
    readonly pathwayHeading: string;
    /** @minItems 1 */
    readonly pathway: readonly PathwayStage[];
    /** @minLength 5 */
    readonly toolsHeading: string;
    /** @minItems 1 */
    readonly tools: readonly SchoolsTool[];
  };
  readonly staff: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 20 */
    readonly intro: string;
    /** @minItems 1 */
    readonly tracks: readonly SchoolsTrack[];
    /** @minLength 5 */
    readonly optionsHeading: string;
    /** @minItems 2 @maxItems 2 */
    readonly options: readonly TrainingOptionCopy[];
    /** @minLength 5 */
    readonly handoverHeading: string;
    /** @minItems 1 */
    readonly handover: readonly HandoverStep[];
  };
  readonly book: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** After "By {author}", e.g. ", founder of OKHub Technology." @minLength 2 */
    readonly bylineSuffix: string;
    /** @minLength 40 */
    readonly description: string;
  };
  readonly labPacks: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 20 */
    readonly intro: string;
    /** @minLength 2 */
    readonly allKitsLabel: string;
    readonly intensive: {
      /** @minLength 2 */
      readonly eyebrow: string;
      /** @minLength 5 */
      readonly title: string;
      /** @minLength 10 */
      readonly body: string;
    };
  };
  readonly roles: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 2 */
    readonly okhubTitle: string;
    /** @minItems 1 */
    readonly okhub: readonly string[];
    /** @minLength 2 */
    readonly schoolTitle: string;
    /** @minItems 1 */
    readonly school: readonly string[];
    /** @minLength 5 */
    readonly milestonesHeading: string;
    /** Proposed targets, not results. @minItems 1 */
    readonly milestones: readonly Milestone[];
    /** @minLength 10 */
    readonly milestonesNote: string;
  };
  readonly footage: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 2 */
    readonly linkLabel: string;
  };
  readonly cta: {
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 10 */
    readonly body: string;
  };
};

/** The sections of /schools an anchor may point at. */
export const SCHOOLS_SECTIONS = ["three-parts", "student-lab", "staff-training", "the-book", "lab-packs", "who-does-what", "footage"] as const;

/** The {tokens} /schools copy may use. lib/programme-facts.ts fills each from the data. */
export const SCHOOLS_TOKENS = {
  cohortName: "the bootcamp's name, e.g. 4IR Bootcamp",
  buildCount: 'number of bootcamp builds as a word, e.g. "six"',
  BuildCount: 'the same, capitalised, e.g. "Six"',
  kitCount: 'number of kits in the catalogue as a word, e.g. "eight"',
  KitCount: 'the same, capitalised, e.g. "Eight"',
  bookChapters: "chapters in the book, e.g. 20",
  bookProjects: "hands-on projects in the book, e.g. 18",
  sessionCount: 'sessions in the academy as a word, e.g. "ten"',
  SessionCount: 'the same, capitalised, e.g. "Ten"',
  intensiveDays: "days in the intensive, e.g. 3",
  packDiscounts: 'the school discount tiers, e.g. "5% off at 5 or more kits, 10% off at 10 or more"',
} as const;

export const SCHOOLS: SchoolsContent = {
  seo: {
    title: "For secondary schools",
    description:
      "A robotics and AI lab for JSS1 to SS3, teacher training as a {intensiveDays}-day intensive or {sessionCount}-session academy, and tested kits. OKHub, Ibadan.",
  },
  hero: {
    eyebrow: "For secondary schools, JSS1 to SS3",
    title: "A robotics lab for your students. Training for your staff. The kits to run it.",
    intro:
      "Most school robotics programmes buy kits and hope. This one trains the people who will teach, equips the room, and runs the first terms alongside your staff until they can run it alone. It is built from the material OKHub already teaches with.",
    onThisPage: [
      { href: "#student-lab", label: "Student lab" },
      { href: "#staff-training", label: "Staff training" },
      { href: "#the-book", label: "The textbook" },
      { href: "#lab-packs", label: "Lab packs" },
      { href: "#who-does-what", label: "Who does what" },
    ],
  },
  parts: {
    eyebrow: "The partnership",
    title: "One school, three parts.",
    readMore: "Read more",
    items: [
      {
        title: "Student robotics and AI lab",
        detail:
          "{BuildCount} working builds, sequenced from JSS1 to SS3. Block coding first, then C and C++, simulation, and AI running on the device.",
        href: "#student-lab",
      },
      {
        title: "Staff training",
        detail:
          "A {intensiveDays}-day intensive to start fast, or {sessionCount} sessions through all {bookChapters} chapters of Robotics for Everyone. Both carry a safety gate and a copy of the book per teacher.",
        href: "#staff-training",
      },
      {
        title: "Tested kits for the lab",
        detail:
          "{KitCount} catalogue kits mapped to the chapters and class levels they serve, with ready lab packs and the school discount worked out.",
        href: "#lab-packs",
      },
    ],
  },
  studentLab: {
    eyebrow: "What students build",
    title: "{BuildCount} working systems. Not {buildCount} worksheets.",
    introBefore: "The same module list our current",
    introLink: "{cohortName}",
    introAfter: "cohort runs. Every module ends with a wired, running system.",
    pathwayHeading: "JSS1 to SS3, mapped to the book and to the kits",
    pathway: [
      {
        stage: "Foundations",
        level: "JSS1 to JSS2",
        detail: "Circuits, sensors and logic on a breadboard through block programming. No soldering iron yet.",
        chapters: "Ch. 4 to 6",
        kits: ["ignite-genesis"],
      },
      {
        stage: "Builders",
        level: "JSS3",
        detail: "CAD in Tinkercad, a laser-cut chassis, then assembly and wiring of a first rolling robot.",
        chapters: "Ch. 2, 12, 13",
        kits: ["rover-m2", "sensorverse-22"],
      },
      {
        stage: "Systems",
        level: "SS1 to SS2",
        detail: "The {buildCount} capstone builds: sensing, decisions, actuation, closed loop. Proven in Webots, then built.",
        chapters: "Ch. 7 to 11, 18",
        kits: ["sentinel-rfid-lab", "picode-lab"],
      },
      {
        stage: "AI integration",
        level: "SS2 to SS3",
        detail: "Vision, voice and language running on the hardware itself.",
        chapters: "Ch. 15, 17",
        kits: ["rover-sense-iot", "rover-ultimate-x"],
      },
      {
        stage: "Competition and portfolio",
        level: "Any stage past Systems",
        detail: "WRO and FIRST LEGO League style entries. A published build, and a CV line that is real.",
        chapters: "Ch. 20",
        kits: [],
      },
    ],
    toolsHeading: "Tools, by the stage students meet them",
    tools: [
      { tool: "Block programming", level: "JSS1 to JSS2", detail: "A drag-and-drop editor drives real Arduino hardware before any text code." },
      { tool: "Tinkercad and Wokwi", level: "JSS2 to JSS3", detail: "Circuits and ESP32 projects simulated before anything is wired." },
      { tool: "Laser-cut and 3D-printed CAD", level: "JSS3", detail: "A chassis is drawn first, then cut." },
      { tool: "Arduino and ESP32 firmware", level: "JSS3 up", detail: "C and C++ for motor drivers, sensor arrays and WiFi boards." },
      { tool: "Webots", level: "SS1 to SS2", detail: "Obstacle avoidance proven in simulation, then run on the real build." },
      { tool: "On-device AI", level: "SS2 to SS3", detail: "Vision and language models running on the hardware, not a cloud API." },
    ],
  },
  staff: {
    eyebrow: "Staff training",
    title: "Train the teachers first. The programme outlives us.",
    intro:
      "A lab run by visiting instructors stops when they leave. Training puts the capability in your building: teachers who have built each project themselves, passed a safety gate, and led a class with support. ICT, Physics, Basic Technology and Maths teachers fit best. No electronics or programming background is needed.",
    tracks: [
      {
        track: "A",
        title: "Leadership briefing",
        detail: "Half a day for the principal and heads of department: lab layout, safety policy, timetable, budget, and how to read the termly evidence.",
      },
      {
        track: "B",
        title: "Teacher training",
        detail: "The core, in two options: a {intensiveDays}-day intensive or a {sessionCount}-session academy. Three to six teachers, using the book.",
      },
      {
        track: "C",
        title: "Lab technician and safety",
        detail: "Two sessions: battery handling and charging, soldering rules, kit audit and repair, storage. Built from the book's Safety Notes and Chapter 19.",
      },
    ],
    optionsHeading: "Teacher training: two ways in",
    options: [
      {
        key: "intensive",
        name: "{intensiveDays}-day intensive",
        when: "Three consecutive days, in a holiday block or the first weeks of term.",
        builds: "6 sensor projects and a wheeled robot",
        after: "Self-study with termly check-ins: the other 12 sensor projects, robot vision (Chapter 15) and Physical AI (Chapter 17).",
        bestFor: "Schools that want the lab running this term.",
        timetableLabel: "See the three days",
      },
      {
        key: "academy",
        name: "{SessionCount}-session academy",
        when: "{SessionCount} sessions of three hours, weekly or in a holiday block.",
        builds: "All {bookProjects} sensor projects, a wheeled robot and a camera robot",
        after: "Two optional chapters for club leads: the hexapod and ROS 2.",
        bestFor: "Schools that want every teacher through the whole book.",
        timetableLabel: "See the ten sessions",
      },
    ],
    handoverHeading: "Observe, co-teach, lead",
    handover: [
      {
        term: "Term 1",
        title: "Observe",
        detail: "OKHub teaches the student lab. Teachers sit in, run a bench each, and finish their training.",
      },
      {
        term: "Term 2",
        title: "Co-teach",
        detail: "Teachers lead with an OKHub instructor beside them. The practical assessment happens here, in front of a real class.",
      },
      {
        term: "Term 3",
        title: "Lead",
        detail: "Teachers run the lab. OKHub visits for check-ins, reviews student builds, and supports the demo day.",
      },
    ],
  },
  book: {
    eyebrow: "The textbook",
    bylineSuffix: ", founder of OKHub Technology.",
    description:
      "Written for people with no degree and no programming background, and tested on real beginners with simple kits. Teachers work through it in training; students then meet the same projects in the same order. Every chapter ends with a review and an answer key, so each stage has an assessment ready.",
  },
  labPacks: {
    eyebrow: "Lab packs",
    title: "Kits sized for one class of 30.",
    intro:
      "Ten groups of three. The catalogue's school discount ({packDiscounts}) is applied to each pack's own kit count. Prices are confirmed on your invoice; training and instruction are quoted per school.",
    allKitsLabel: "All kits",
    intensive: {
      eyebrow: "Teachers",
      title: "Kits for the {intensiveDays}-day intensive",
      body: "Six teachers, two to a kit set: a starter kit and a robot car per pair.",
    },
  },
  roles: {
    eyebrow: "Who does what",
    title: "What we bring, and what the school brings.",
    okhubTitle: "OKHub provides",
    okhub: [
      "Curriculum, module sequence and lesson plans for JSS1 to SS3",
      "An instructor in the room for every student session in Term 1",
      "Teacher training, assessment and a copy of the book per teacher",
      "Kits from the OKHub catalogue, tested before delivery, with tutorials, code and a year of support",
      "Termly check-ins until your staff lead on their own",
    ],
    schoolTitle: "The school provides",
    school: [
      "A room with tables, power and storage that locks",
      "One or two timetable slots a week for the student lab",
      "Three to six teachers released for training: ICT, Physics, Basic Technology, Maths",
      "One named lead teacher and one lab technician",
      "A school head who attends the leadership briefing",
    ],
    milestonesHeading: "What changes, and how you will see it",
    milestones: [
      { when: "Before Term 1", what: "Every participating teacher passes the safety gate and builds the sensor projects set for their option." },
      { when: "Term 2", what: "Teachers lead sessions with an OKHub instructor beside them. Students hold working builds from the first three modules." },
      { when: "Term 3", what: "Your teachers run the lab. A demo day shows all {buildCount} modules, and the school decides on a competition entry." },
    ],
    milestonesNote: "Proposed targets. Each school's are fixed in writing in its own proposal.",
  },
  footage: {
    eyebrow: "In the classroom",
    title: "Unstaged footage from our secondary sessions.",
    linkLabel: "More in the studio",
  },
  cta: {
    title: "Get a proposal written for your school.",
    body: "Tell us your class sizes, how many teachers you can release, and when you want to start. We will come back with a plan, a timetable and a quote.",
  },
};

/** Contact hours for a training option, computed from the session plan above. */
export function trainingHours(key: TrainingOptionCopy["key"]): number {
  return key === "intensive" ? THREE_DAY.length * HOURS_PER_DAY : SESSIONS.length * SESSION_HOURS;
}

/** The seed's copy under the names scripts/verify-kits.mjs and older callers use. */
export const PARTS = SCHOOLS.parts.items;
export const PATHWAY = SCHOOLS.studentLab.pathway;
export const TOOLS = SCHOOLS.studentLab.tools;
export const TRACKS = SCHOOLS.staff.tracks;
export const HANDOVER = SCHOOLS.staff.handover;
export const TRAINING_OPTIONS = SCHOOLS.staff.options.map((o) => ({ ...o, hours: trainingHours(o.key) }));
export const OKHUB_PROVIDES = SCHOOLS.roles.okhub;
export const SCHOOL_PROVIDES = SCHOOLS.roles.school;
export const MILESTONES = SCHOOLS.roles.milestones;
