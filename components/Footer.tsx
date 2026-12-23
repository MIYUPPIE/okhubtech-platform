import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, PhoneCall, Youtube } from "lucide-react";
import { YOUTUBE_CHANNEL } from "@/lib/bootcamp";

import { EMAIL, FACEBOOK, INSTAGRAM, LOCATION_SHORT, MAILTO, PHONE_DISPLAY, TEL } from "@/lib/contact";

import { Logo } from "./Logo";
import NewsletterForm from "./NewsletterForm";

const footerLinks = [
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Leadership", href: "/about#leadership" },
      { label: "Studio", href: "/studio" },
      { label: "Bootcamp", href: "/bootcamp" },
      { label: "Engineering Family Challenge", href: "/efc" },
    ],
  },
  {
    title: "Practices",
    links: [
      { label: "CCTV & Access Control", href: "/services/cctv-surveillance" },
      { label: "AI & ML", href: "/services/ai-machine-learning" },
      { label: "Data Science", href: "/services/data-analytics-science" },
      { label: "Web Engineering", href: "/services/web-design-development" },
      { label: "Robotics", href: "/services/robotics-automation" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Products", href: "/products" },
      { label: "Kits", href: "/kits" },
      { label: "NFC Cards", href: "/nfc" },
      { label: "Schools", href: "/schools" },
      { label: "Lab", href: "/lab" },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

// Only channels that actually resolve to OKHub. Each was requested and
// answered 200 before it was listed here - the LinkedIn and Twitter entries
// this replaced pointed at linkedin.com and twitter.com, the sites' own front
// pages rather than OKHub profiles.
const socialLinks = [
  { icon: Instagram, href: INSTAGRAM, label: "Instagram" },
  { icon: Facebook, href: FACEBOOK, label: "Facebook" },
  { icon: Youtube, href: YOUTUBE_CHANNEL, label: "YouTube" },
];

const Footer = () => (
  <footer className="mt-24 border-t border-[#d6d6d1] dark:border-white/10">
    <div className="mx-auto grid w-full max-w-[1280px] gap-x-6 gap-y-12 px-6 py-16 lg:grid-cols-12 lg:px-10 lg:py-20">
      <div className="space-y-5 lg:col-span-4">
        <Logo height={34} />
        <p className="max-w-xs text-black/70 dark:text-white/70">AI, robotics and engineering, built and taught in Nigeria.</p>
        <ul className="space-y-3 text-sm">
          <li>
            <a href={MAILTO} className="inline-flex items-center gap-2.5 text-black/80 hover:text-black dark:text-white/80 dark:hover:text-white">
              <Mail className="h-4 w-4 text-black/50 dark:text-white/50" aria-hidden />
              {EMAIL}
            </a>
          </li>
          <li>
            <a href={TEL} className="inline-flex items-center gap-2.5 text-black/80 hover:text-black dark:text-white/80 dark:hover:text-white">
              <PhoneCall className="h-4 w-4 text-black/50 dark:text-white/50" aria-hidden />
              {PHONE_DISPLAY}
            </a>
          </li>
          <li className="inline-flex items-center gap-2.5 text-black/80 dark:text-white/80">
            <MapPin className="h-4 w-4 text-black/50 dark:text-white/50" aria-hidden />
            {LOCATION_SHORT}
          </li>
        </ul>
      </div>

      <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
        {footerLinks.map((column) => (
          <div key={column.title}>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{column.title}</p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-black/75 transition-colors hover:text-black dark:text-white/75 dark:hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-4 lg:col-span-3">
        <p className="font-display text-xl font-semibold text-black dark:text-white">Newsletter</p>
        <p className="text-sm text-black/70 dark:text-white/70">One email a month. New builds, open cohorts.</p>
        <NewsletterForm />
        <div className="flex gap-2 pt-2">
          {socialLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-label={item.label}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d6d6d1] text-black/70 transition-colors hover:border-black hover:text-black dark:border-white/15 dark:text-white/70 dark:hover:border-white dark:hover:text-white"
            >
              <item.icon className="h-4 w-4" />
            </Link>
          ))}
        </div>
      </div>
    </div>
    <div className="mx-auto max-w-[1280px] border-t border-[#d6d6d1] px-6 py-6 text-xs text-black/60 lg:px-10 dark:border-white/10 dark:text-white/55">
      © {new Date().getFullYear()} OKHub Technology. All rights reserved.
    </div>
  </footer>
);

export default Footer;
