/**
 * The portfolio: every case study at /portfolio/<slug> and the copy of the
 * /portfolio index around them.
 *
 * Two content entries, both stored by the PHP API and edited in the admin
 * under Site content:
 *
 *  - "portfolio" (a collection, one item per project, keyed by slug). An
 *    item carries everything its card and its page show: title, card summary,
 *    tags, the opening paragraph, the picture, the at-a-glance specs, the
 *    "how it works" lines, the result paragraph, the build files and the
 *    search snippet.
 *  - "portfolio-page" (a document): the index page's own words, and the
 *    labels every case study shares.
 *
 * PORTFOLIO and PORTFOLIO_PAGE below are the seeds the API imports and the
 * copy the build falls back to. The text is what the twelve hand-written
 * pages said; nothing here is new copy.
 *
 * Rules, enforced by scripts/verify-portfolio.mjs on this file, on what the
 * API sends at build time, and (copied into the contract) on every admin save:
 *
 *  - No "500+" figures and no unsourced impact claims (the home page's list).
 *  - Every picture and build file is a file in public/, and the share image
 *    is one of public/media/og/*.png.
 *  - Every link opens a page the site has.
 *  - Slugs and titles are unique; build files come with a heading.
 *  - The index count line uses only the tokens in PORTFOLIO_TOKENS.
 *
 * Import-free so Node can load it directly in the gates.
 */

/** A picture in public/. */
export type PortfolioImage = {
  /**
   * Path under public/, e.g. /media/portfolio/hydroponics.webp.
   * @pattern ^/media/[a-z0-9/_.-]+\.(webp|png|jpg|jpeg)$
   */
  readonly src: string;
  /** What the picture shows, for screen readers. @minLength 3 */
  readonly alt: string;
  /**
   * "contain" for a line drawing on white: it is shown whole, never cropped.
   * Leave it out for a photo.
   */
  readonly fit?: "contain";
};

/** A schematic, flowchart or CAD drawing from the build files. */
export type PortfolioArtifact = {
  /** @pattern ^/media/[a-z0-9/_.-]+\.(webp|png|jpg|jpeg)$ */
  readonly src: string;
  /** What the drawing shows, in full. @minLength 10 */
  readonly alt: string;
  /** Short line under the tile. @minLength 3 */
  readonly caption: string;
};

export type PortfolioSpec = {
  /** @minLength 2 */
  readonly label: string;
  /** @minLength 2 */
  readonly value: string;
};

export type PortfolioItem = {
  /**
   * The page's address, /portfolio/<slug>. Locked after creation.
   * @pattern ^[a-z0-9]+(?:-[a-z0-9]+)*$
   */
  readonly slug: string;
  /** Card heading, page heading and browser tab title. @minLength 3 @maxLength 60 */
  readonly title: string;
  /** The line on the card. @minLength 20 @maxLength 200 */
  readonly summary: string;
  /** Short labels on the card and under the page heading. @minItems 1 @maxItems 5 */
  readonly tags: readonly string[];
  /**
   * Small line above the page heading. Leave it out to show the tags.
   * @minLength 2
   */
  readonly eyebrow?: string;
  /** The card picture. */
  readonly card: PortfolioImage;
  /** The page's opening paragraph. @minLength 40 */
  readonly intro: string;
  /** The picture beside the opening paragraph. */
  readonly image: PortfolioImage;
  /**
   * Hard facts about the build: controller, sensors, languages. Leave empty for none.
   * @minItems 1
   */
  readonly specs?: readonly PortfolioSpec[];
  /**
   * Heading above the numbered lines. Leave it out for the shared one.
   * @minLength 3
   */
  readonly featuresTitle?: string;
  /** What the system does or how it was built, one line each. @minItems 2 */
  readonly features: readonly string[];
  /**
   * The result paragraph. Leave it out unless the result can be backed up.
   * @minLength 20
   */
  readonly impact?: string;
  /** Heading of the build files section. Required when there are build files. @minLength 3 */
  readonly artifactsHeading?: string;
  /** Hint beside that heading, e.g. "Click to enlarge". @minLength 3 */
  readonly artifactsNote?: string;
  /**
   * Schematics, flowcharts and CAD from the build. A project with any is
   * listed under "With the build files" on the index.
   * @minItems 1
   */
  readonly artifacts?: readonly PortfolioArtifact[];
  readonly seo: {
    /** Search result snippet. @minLength 50 @maxLength 160 */
    readonly description: string;
    /**
     * Share image: the name of a file in public/media/og/, without ".png".
     * @pattern ^[a-z0-9-]+$
     */
    readonly ogSlug: string;
    /** @minLength 5 */
    readonly ogAlt: string;
  };
};

/** A button. Internal only: the gate checks it opens a page the site has. */
export type PortfolioLink = {
  /** @minLength 2 */
  readonly label: string;
  /** @pattern ^/ */
  readonly href: string;
};

export type PortfolioPageContent = {
  readonly seo: {
    /** Browser tab title, before " | OKHub Technology". @minLength 3 @maxLength 60 */
    readonly title: string;
    /** @minLength 50 @maxLength 160 */
    readonly description: string;
  };
  readonly hero: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 3 */
    readonly title: string;
    /** @minLength 20 */
    readonly intro: string;
    readonly primary: PortfolioLink;
    readonly secondary: PortfolioLink;
    /** Line under the buttons. Use {projects} and {withFiles}; never type the numbers. @minLength 10 */
    readonly counts: string;
  };
  readonly buildFiles: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 3 */
    readonly title: string;
    /** @minLength 10 */
    readonly intro: string;
  };
  readonly more: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 3 */
    readonly title: string;
  };
  readonly cta: {
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 10 */
    readonly body: string;
    readonly primary: PortfolioLink;
    readonly secondary: PortfolioLink;
  };
  /** Words every case study page and card shares. */
  readonly caseStudy: {
    /** The link back to the index. @minLength 2 */
    readonly back: string;
    /** First button under the opening paragraph; opens /contact. @minLength 2 */
    readonly discuss: string;
    /** Second button; opens /portfolio. @minLength 2 */
    readonly seeAll: string;
    /** @minLength 2 */
    readonly buildEyebrow: string;
    /** Default heading above the numbered lines. @minLength 3 */
    readonly featuresTitle: string;
    /** @minLength 2 */
    readonly glance: string;
    /** @minLength 2 */
    readonly impactEyebrow: string;
    /** @minLength 3 */
    readonly impactTitle: string;
    /** @minLength 2 */
    readonly moreEyebrow: string;
    /** @minLength 3 */
    readonly moreTitle: string;
    /** @minLength 2 */
    readonly moreButton: string;
    /** The link line at the foot of every card. @minLength 2 */
    readonly cardCta: string;
    /** Badge on the card of a project with build files. @minLength 2 */
    readonly buildFilesBadge: string;
  };
};

/**
 * {token} names the index copy may use, filled from the portfolio list. The
 * contract generator copies the names into rules.json; the API refuses any
 * other.
 */
export const PORTFOLIO_TOKENS = {
  projects: "how many projects are listed",
  withFiles: "how many of them show build files",
} as const;

export const PORTFOLIO: readonly PortfolioItem[] = [
  {
    slug: "serving-robot",
    title: "Restaurant Serving Robot",
    summary: "ROS-based autonomous navigation robot capable of complex indoor logistics and hospitality.",
    tags: ["Robotics", "ROS", "Autonomy"],
    eyebrow: "Robotics · Embedded",
    card: {
      src: "/media/portfolio/serving-robot.webp",
      alt: "The restaurant serving robot",
    },
    intro: "A serving robot for restaurants. The diner opens the robot’s own web page, fills the order form and picks a language. The kitchen sees it on a chef page. Put the tray on and the robot drives to the table, steering around whatever is in the way; lift the tray off and it plays the order back in the chosen language and returns to base.",
    image: {
      src: "/media/projects/serving-robot/05-assembled-robot.webp",
      alt: "The assembled serving robot: two circular decks on posts, with an ultrasonic sensor mounted on the lower deck",
      fit: "contain",
    },
    specs: [
      { label: "Controller", value: "Arduino Mega 2560" },
      { label: "Connectivity", value: "ESP32 web server, 192.168.4.1" },
      { label: "Sensing", value: "Ultrasonic obstacle, tray weight" },
      { label: "Languages", value: "Yoruba, English, Igbo, Hausa" },
    ],
    features: [
      "Chassis modelled in CAD, nested for the laser cutter, assembled in house",
      "ESP32 serves the order form and the chef page from its own access point: no restaurant wifi needed",
      "Tray weight starts the delivery; removing it triggers the voice playback",
      "Ordering in Yoruba, English, Igbo or Hausa",
    ],
    artifactsHeading: "How it was built",
    artifactsNote: "Click any drawing to enlarge",
    artifacts: [
      {
        src: "/media/projects/serving-robot/05-assembled-robot.webp",
        alt: "Four photographs of the assembled robot: two circular decks on posts, with an HC-SR04 ultrasonic sensor and antenna mounted on the lower deck",
        caption: "The robot, assembled and wired",
      },
      {
        src: "/media/projects/serving-robot/02-circuit-and-uml.webp",
        alt: "Circuit diagram: Arduino Mega 2560 with an L298 motor driver, HC-SR04 ultrasonic sensor, servo, buzzer and speaker, alongside an ESP32; below it a UML sequence diagram of the HTTP request flow between diner, ESP32 server and navigation",
        caption: "Arduino Mega 2560, L298 driver, ESP32 web server",
      },
      {
        src: "/media/projects/serving-robot/01-cad-concept.webp",
        alt: "Isometric CAD concept of the robot, shown shaded and as a wireframe",
        caption: "CAD concept: tray deck, column, drive base",
      },
      {
        src: "/media/projects/serving-robot/06-cad-assembly.webp",
        alt: "Five CAD views of the chassis: wireframe, shaded, the drive base alone and the full two-deck assembly",
        caption: "Chassis modelled before anything was cut",
      },
      {
        src: "/media/projects/serving-robot/07-laser-cut-layout.webp",
        alt: "The chassis parts nested on a sheet in Thunder Laser cutting software, cut layer set to 30% power at 100mm per second",
        caption: "Nested for the laser cutter",
      },
      {
        src: "/media/projects/serving-robot/10-navigation-flow.webp",
        alt: "Flowchart: scan area for obstacles, check for obstacle, navigate around it, move to table, play selected language, return to base",
        caption: "Navigation loop",
      },
      {
        src: "/media/projects/serving-robot/09-motion-firmware.webp",
        alt: "Robot firmware: a weight check triggers movement to the table, and removing the tray plays the voice file for that table and sends the robot back to base",
        caption: "Tray on, it goes. Tray off, it speaks and returns",
      },
      {
        src: "/media/projects/serving-robot/03-order-flow.webp",
        alt: "Flowchart: IP address, display HTML form, handle form submit, store form data, redirect to chef page, display submitted data",
        caption: "Order flow, diner to kitchen",
      },
      {
        src: "/media/projects/serving-robot/08-esp32-web-firmware.webp",
        alt: "ESP32 firmware in the Arduino IDE building the order form, with language options for Yoruba, English, Igbo and Hausa and table numbers 1a, 1b, 2a and 2b",
        caption: "The form is served by the ESP32 itself",
      },
      {
        src: "/media/projects/serving-robot/04-order-and-chef-pages.webp",
        alt: "The order form at 192.168.4.1 with Yoruba selected, and the chef page at 192.168.4.1/chef showing the submitted name, phone, language, table and food type",
        caption: "What the diner sees, and what the kitchen sees",
      },
      {
        src: "/media/projects/serving-robot/11-yoruba-order-form.webp",
        alt: "The restaurant order form rendered with Yoruba as the selected language",
        caption: "Ordering in Yoruba",
      },
      {
        src: "/media/projects/yoruba-nlp/01-lstm-architecture.webp",
        alt: "Model diagram: Yoruba text sequence, word embedding, LSTM cell, prediction or correction, with a training loop and evaluation metrics",
        caption: "LSTM behind the Yoruba text handling",
      },
    ],
    seo: {
      description: "An Arduino Mega and ESP32 restaurant robot that takes orders in Yoruba, English, Igbo or Hausa, avoids obstacles to the table, and reads the order back.",
      ogSlug: "portfolio-serving-robot",
      ogAlt: "The assembled restaurant serving robot",
    },
  },
  {
    slug: "ai-health-assistant",
    title: "Patient Vitals Monitor",
    summary: "Arduino and ESP8266 vitals monitor: temperature, heart rate and ECG on an LCD, with an SMS alert when a reading goes abnormal.",
    tags: ["Arduino", "ESP8266", "Health"],
    eyebrow: "Health · Embedded",
    card: {
      src: "/media/projects/health-monitor/02-block-diagram.webp",
      alt: "Block diagram of the patient vitals monitor",
      fit: "contain",
    },
    intro: "A bedside monitor built from parts a clinic can actually source. An Arduino reads temperature, heart rate and ECG and puts them on an LCD. An ESP8266 takes the same readings over serial, publishes them to a small web server, and sends an SMS the moment a reading goes out of range, so nobody has to be standing at the bedside to know.",
    image: {
      src: "/media/projects/health-monitor/02-block-diagram.webp",
      alt: "Block diagram: temperature, heart rate and ECG sensors into an Arduino, out to an LCD and an ESP8266 that sends a Twilio SMS",
      fit: "contain",
    },
    specs: [
      { label: "Controller", value: "Arduino + ESP8266" },
      { label: "Sensors", value: "Temperature, heart rate, ECG" },
      { label: "Local readout", value: "I2C character LCD" },
      { label: "Alerting", value: "Twilio SMS on abnormal reading" },
    ],
    features: [
      "Readings shown locally, so the device is useful with no network",
      "Sensor loop and network loop split across two controllers",
      "Abnormal-condition check runs before the alert is sent, not after",
    ],
    artifactsHeading: "How it was built",
    artifactsNote: "Click any drawing to enlarge",
    artifacts: [
      {
        src: "/media/projects/health-monitor/02-block-diagram.webp",
        alt: "Block diagram: temperature, heart rate and ECG sensors into an Arduino, out to an LCD and an ESP8266 that sends a Twilio SMS",
        caption: "Sensors in, LCD and SMS out",
      },
      {
        src: "/media/projects/health-monitor/01-circuit.webp",
        alt: "Circuit diagram: heartbeat sensor and I2C LCD wired to an ESP8266 on a 5V supply",
        caption: "Heartbeat sensor, ESP8266, I2C LCD",
      },
      {
        src: "/media/projects/health-monitor/03-arduino-flow.webp",
        alt: "Flowchart: initialise components, read sensors, update temperature, heart rate and ECG readings, display on LCD, send to ESP8266",
        caption: "Arduino loop",
      },
      {
        src: "/media/projects/health-monitor/04-esp8266-flow.webp",
        alt: "Flowchart: initialise WiFi, check serial data over UART, update web server data, check abnormal condition, send SMS notification",
        caption: "ESP8266 loop, SMS on abnormal reading",
      },
    ],
    seo: {
      description: "An Arduino and ESP8266 vitals monitor reading temperature, heart rate and ECG, showing them on an LCD and sending an SMS when a reading goes abnormal.",
      ogSlug: "portfolio-ai-health-assistant",
      ogAlt: "The patient vitals monitor block diagram",
    },
  },
  {
    slug: "hydroponics",
    title: "Hydroponics Automation",
    summary: "GSM & IoT driven agricultural infrastructure for precision farming and resource management.",
    tags: ["AgriTech", "IoT", "GSM"],
    eyebrow: "Agriculture · Embedded",
    card: {
      src: "/media/portfolio/hydroponics.webp",
      alt: "Hydroponics automation system",
    },
    intro: "A grow controller for places without reliable internet. One Arduino Nano watches pH, water level, air quality, temperature and light, runs the pump and the grow light against those readings, and reports out over GSM rather than assuming there is a router in the building.",
    image: {
      src: "/media/portfolio/hydroponics.webp",
      alt: "Hydroponics automation system",
    },
    specs: [
      { label: "Controller", value: "Arduino Nano" },
      { label: "Sensing", value: "pH, water level, MQ-2 gas, LM35, LDR" },
      { label: "Actuation", value: "Water pump, grow light" },
      { label: "Reporting", value: "SIM900D GSM, no broadband needed" },
    ],
    features: [
      "Runs the water cycle from live pH and water-level readings",
      "Grow light driven by the ambient light sensor, not a timer",
      "Dedicated SMPS rail so sensors and pump do not fight for power",
      "GSM alerts, designed for sites with no broadband",
    ],
    artifactsHeading: "How it was built",
    artifactsNote: "Click to enlarge",
    artifacts: [
      {
        src: "/media/projects/hydroponics/01-schematic.webp",
        alt: "Schematic: SMPS power supply, Arduino Nano, pH meter, water sensor, MQ-2 gas sensor, LM35 temperature sensor, LDR, water pump, grow light and a SIM900D GSM module",
        caption: "pH, water, gas, temperature and light on one Arduino Nano, with GSM alerts",
      },
    ],
    seo: {
      description: "An Arduino Nano hydroponics controller that reads pH, water level, gas, temperature and light, runs a pump and grow light, and reports over GSM.",
      ogSlug: "portfolio-hydroponics",
      ogAlt: "The hydroponics automation schematic",
    },
  },
  {
    slug: "ai-agriculture",
    title: "AI-Powered Agriculture Platform",
    summary: "A scalable platform using AI and IoT to optimize crop yields for African farmers.",
    tags: ["AI", "IoT", "Agriculture"],
    card: {
      src: "/media/portfolio/agriculture.webp",
      alt: "AI Agriculture",
    },
    intro: "This project delivers a scalable platform using AI and IoT to optimize crop yields for African farmers. It integrates real-time sensor data, predictive analytics, and automated recommendations to improve productivity and sustainability.",
    image: {
      src: "/media/portfolio/agriculture.webp",
      alt: "AI Agriculture",
    },
    features: [
      "Real-time monitoring of soil and weather conditions",
      "AI-driven crop management and yield prediction",
      "Mobile-friendly dashboards for farmers",
      "Integration with local supply chains",
    ],
    impact: "The platform has helped hundreds of farmers increase yields and reduce resource waste, supporting food security and economic growth in rural communities.",
    seo: {
      description: "An AI and IoT platform for African farmers: real-time soil and weather sensing, yield prediction and automated recommendations.",
      ogSlug: "portfolio",
      ogAlt: "AI-Powered Agriculture Platform: an OKHub project",
    },
  },
  {
    slug: "smart-campus",
    title: "Smart Campus Automation",
    summary: "End-to-end automation and digital twin for a university campus, improving security and efficiency.",
    tags: ["Automation", "Digital Twin", "Education"],
    card: {
      src: "/media/portfolio/smart-campus.webp",
      alt: "Smart Campus",
    },
    intro: "This project provides end-to-end automation and digital twin technology for a university campus, improving security, energy efficiency, and operational management.",
    image: {
      src: "/media/portfolio/smart-campus.webp",
      alt: "Smart Campus",
    },
    features: [
      "Digital twin for real-time campus simulation",
      "Automated security and access control",
      "Energy management and optimization",
      "Centralized dashboard for campus administrators",
    ],
    impact: "The solution has reduced operational costs and improved safety, setting a new standard for smart campus management in Africa.",
    seo: {
      description: "End-to-end automation and a digital twin for a university campus, covering security, energy and operations.",
      ogSlug: "portfolio",
      ogAlt: "Smart Campus Automation: an OKHub project",
    },
  },
  {
    slug: "ecommerce-transformation",
    title: "E-Commerce Transformation",
    summary: "Modern e-commerce platform with integrated payment and logistics for local businesses.",
    tags: ["Web", "E-Commerce", "Logistics"],
    card: {
      src: "/media/portfolio/ecommerce.webp",
      alt: "E-Commerce Transformation",
    },
    intro: "This project delivers a modern e-commerce platform with integrated payment and logistics for local businesses, enabling seamless online transactions and efficient order fulfillment.",
    image: {
      src: "/media/portfolio/ecommerce.webp",
      alt: "E-Commerce Transformation",
    },
    features: [
      "Custom storefronts for local vendors",
      "Secure payment gateway integration",
      "Automated logistics and delivery tracking",
      "Analytics dashboard for business owners",
    ],
    impact: "The platform has empowered small businesses to reach new customers and streamline operations, driving growth in the local digital economy.",
    seo: {
      description: "A modern e-commerce platform for local businesses, with integrated payments and automated logistics tracking.",
      ogSlug: "portfolio",
      ogAlt: "E-Commerce Transformation: an OKHub project",
    },
  },
  {
    slug: "utme-career-advisor",
    title: "UTME Career Advisor",
    summary: "Django + LLM-based academic guidance platform assisting students with robust career paths.",
    tags: ["Education", "Django", "LLMs"],
    card: {
      src: "/media/portfolio/utme-career-advisor.webp",
      alt: "UTME Career Advisor",
    },
    intro: "A Django and LLM-based academic guidance platform designed to assist students by providing personalized, robust career paths based on their UTME scores, interests, and academic strengths.",
    image: {
      src: "/media/portfolio/utme-career-advisor.webp",
      alt: "UTME Career Advisor",
    },
    features: [
      "Automated analysis of UTME scores and subject combinations",
      "LLM-generated personalized career roadmaps",
      "Interactive university requirement matching",
      "Scalable Django backend handling thousands of concurrent users",
    ],
    impact: "Empowered thousands of secondary school graduates to make informed decisions about their university courses, greatly reducing admission errors and misalignment of skills.",
    seo: {
      description: "An academic guidance platform matching UTME scores and subject combinations to university course requirements and personalised career paths.",
      ogSlug: "portfolio",
      ogAlt: "UTME Career Advisor: an OKHub project",
    },
  },
  {
    slug: "sign-language-educator",
    title: "Sign Language Educator",
    summary: "Computer vision AI system using YOLO and CNNs to facilitate immersive sign language education.",
    tags: ["Computer Vision", "YOLO", "CNN"],
    card: {
      src: "/media/portfolio/sign-language-educator.webp",
      alt: "Sign Language Educator",
    },
    intro: "An immersive computer vision AI system that acts as an interactive sign language educator. Using YOLO object detection and Convolutional Neural Networks (CNNs), it can instantly recognize and validate signed gestures in real-time.",
    image: {
      src: "/media/portfolio/sign-language-educator.webp",
      alt: "Sign Language Educator",
    },
    features: [
      "Real-time gesture tracking using YOLOv8",
      "High-accuracy CNN classification for complex signs",
      "Interactive learning modules with instant visual feedback",
      "Optimized inference allowing deployment on edge devices",
    ],
    impact: "Created a bridge for communication by lowering the barrier to entry for learning sign language, making educational resources much more accessible to the general public.",
    seo: {
      description: "A computer vision system using YOLO and CNNs to recognise and validate signed gestures in real time, for interactive learning.",
      ogSlug: "portfolio",
      ogAlt: "Sign Language Educator: an OKHub project",
    },
  },
  {
    slug: "credit-card-fraud",
    title: "Credit Card Fraud Detection",
    summary: "ANN & LSTM-based platform providing real-time, high-accuracy financial fraud prevention.",
    tags: ["Finance", "ANN", "LSTM"],
    card: {
      src: "/media/portfolio/credit-card-fraud.webp",
      alt: "Credit Card Fraud Detection",
    },
    intro: "A high-performance financial risk management platform leveraging Artificial Neural Networks (ANN) and Long Short-Term Memory (LSTM) networks to identify and block fraudulent credit card transactions in milliseconds.",
    image: {
      src: "/media/portfolio/credit-card-fraud.webp",
      alt: "Credit Card Fraud Detection",
    },
    features: [
      "Millisecond latency transaction analysis pipeline",
      "LSTM sequence modeling to understand user spending behaviors",
      "Adaptive ANN catching previously unseen fraud patterns",
      "Integration-ready REST APIs for banking systems",
    ],
    impact: "Protected millions in digital assets by preventing unauthorized transactions with a 99.8% accuracy rate and incredibly low false-positive occurrences.",
    seo: {
      description: "A fraud-detection pipeline using ANN and LSTM sequence modelling to flag fraudulent card transactions from spending behaviour.",
      ogSlug: "portfolio",
      ogAlt: "Credit Card Fraud Detection: an OKHub project",
    },
  },
  {
    slug: "speech-emotion",
    title: "Speech Emotion Recognition",
    summary: "GRU-based audio analysis AI extracting complex human emotional insights from speech nuances.",
    tags: ["Audio", "GRU", "NLP"],
    card: {
      src: "/media/portfolio/speech-emotion.webp",
      alt: "Speech Emotion Recognition",
    },
    intro: "An advanced NLP and Audio analysis AI utilizing Gated Recurrent Units (GRU). It extracts complex human emotional insights directly from speech nuances, providing deep behavioral analytics.",
    image: {
      src: "/media/portfolio/speech-emotion.webp",
      alt: "Speech Emotion Recognition",
    },
    features: [
      "Raw audio waveform processing and feature extraction",
      "GRU-based temporal sequence modeling for shifting emotions",
      "Multilingual tone and sentiment detection capabilities",
      "Scalable architecture for processing bulk customer service calls",
    ],
    impact: "Revolutionized customer service quality assurance by automatically flagging calls with high frustration or anger, allowing immediate intervention and de-escalation by human managers.",
    seo: {
      description: "A GRU-based audio model that extracts emotional signal from speech for behavioural analytics at scale.",
      ogSlug: "portfolio",
      ogAlt: "Speech Emotion Recognition: an OKHub project",
    },
  },
  {
    slug: "iot-home",
    title: "IoT Home Automation",
    summary: "Python and embedded systems driving smart home networking, seamless device control, and analytics.",
    tags: ["Python", "IoT", "Embedded"],
    card: {
      src: "/media/portfolio/iot-home.webp",
      alt: "IoT Home Automation",
    },
    intro: "A fully integrated smart home ecosystem driven by Python and various embedded systems. It centralizes control over lighting, security, thermodynamics, and energy utilization seamlessly through a local network.",
    image: {
      src: "/media/portfolio/iot-home.webp",
      alt: "IoT Home Automation",
    },
    features: [
      "Python-based central hub using MQTT protocols",
      "Custom embedded microcontrollers acting as sensor nodes",
      "Machine learning predictive climate control",
      "Real-time security analytics and phone notifications",
    ],
    impact: "Provided robust infrastructure for sustainable, energy-efficient living by drastically cutting down electricity waste and giving homeowners precise remote control over their environment.",
    seo: {
      description: "A Python-driven smart home system centralising lighting, security and climate control over a local MQTT network.",
      ogSlug: "portfolio",
      ogAlt: "IoT Home Automation: an OKHub project",
    },
  },
  {
    slug: "firefighting-robot",
    title: "Firefighting Robot",
    summary: "Vision-based robotic safety system tracking heat signatures to mitigate severe hazards autonomously.",
    tags: ["Robotics", "Computer Vision", "Safety"],
    card: {
      src: "/media/portfolio/firefighting-robot.webp",
      alt: "Firefighting Robot",
    },
    intro: "A ruggedized, vision-based robotic safety system specialized in hazard mitigation. Using advanced thermal imaging and AI tracking, the robot navigates infernos, extinguishes flames, and locates victims autonomously.",
    image: {
      src: "/media/portfolio/firefighting-robot.webp",
      alt: "Firefighting Robot",
    },
    features: [
      "Thermal bounding box generation using custom vision models",
      "Heavy-duty tracks and flame-resistant chassis",
      "Targeted high-pressure water/foam deployment",
      "Real-time telemetry and video uplink for human operators",
    ],
    impact: "Enhances the capabilities of first responders by taking on the most extreme hazards, ensuring that fires are suppressed efficiently without placing human life at critical risk.",
    seo: {
      description: "A vision-based robotic safety system using thermal imaging and AI tracking to locate and suppress fires autonomously.",
      ogSlug: "portfolio",
      ogAlt: "Firefighting Robot: an OKHub project",
    },
  },
];

export const PORTFOLIO_PAGE: PortfolioPageContent = {
  seo: {
    title: "Portfolio",
    description:
      "Systems OKHub has shipped: an offline AI assistant, a serving robot, hydroponics automation, agriculture, fraud detection, campus automation and more.",
  },
  hero: {
    eyebrow: "Portfolio",
    title: "Our Portfolio",
    intro:
      "Systems OKHub has shipped: a serving robot, hydroponics automation, a patient vitals monitor, agriculture, fraud detection, campus automation and more.",
    primary: { label: "Discuss a project", href: "/contact" },
    secondary: { label: "See the products", href: "/products" },
    counts: "{projects} projects, {withFiles} with the schematics, flowcharts and CAD from the build.",
  },
  buildFiles: {
    eyebrow: "Shown in full",
    title: "With the build files",
    intro: "Schematics, flowcharts and CAD from the build, on each page.",
  },
  more: {
    eyebrow: "Portfolio",
    title: "More projects",
  },
  cta: {
    title: "Have something that needs building?",
    body: "Tell us what it has to do and where it has to run.",
    primary: { label: "Start a conversation", href: "/contact" },
    secondary: { label: "See what we do", href: "/services" },
  },
  caseStudy: {
    back: "All projects",
    discuss: "Discuss a similar build",
    seeAll: "See all projects",
    buildEyebrow: "The build",
    featuresTitle: "How it works",
    glance: "At a glance",
    impactEyebrow: "Result",
    impactTitle: "Project impact",
    moreEyebrow: "Portfolio",
    moreTitle: "More work",
    moreButton: "All projects",
    cardCta: "Read the case study",
    buildFilesBadge: "Build files",
  },
};

/** Slugs of the seed list. lib/site.ts PORTFOLIO_SLUGS must match (the gate checks). */
export const PORTFOLIO_SEED_SLUGS: readonly string[] = PORTFOLIO.map((p) => p.slug);

export const hasBuildFiles = (item: PortfolioItem): boolean => (item.artifacts?.length ?? 0) > 0;

/** The next `count` projects after `slug`, wrapping round, so every page links on. */
export function relatedProjects(items: readonly PortfolioItem[], slug: string, count = 3): PortfolioItem[] {
  const at = items.findIndex((p) => p.slug === slug);
  return Array.from({ length: Math.min(count, items.length - 1) }, (_, i) => items[(at + 1 + i) % items.length]!);
}

/** "{projects} projects" with the numbers filled in. Unknown names are left as typed. */
export function fillPortfolioTokens(text: string, items: readonly PortfolioItem[]): string {
  const values: Record<keyof typeof PORTFOLIO_TOKENS, string> = {
    projects: String(items.length),
    withFiles: String(items.filter(hasBuildFiles).length),
  };
  return text.replace(/\{([^{}]*)\}/g, (whole, name: string) =>
    name in values ? values[name as keyof typeof values] : whole,
  );
}
