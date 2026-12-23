import type { Metadata } from "next";
import localFont from "next/font/local";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingContact from "@/components/FloatingContact";
import JsonLd from "@/components/JsonLd";
import { ThemeProvider } from "@/components/ThemeProvider";
import { getContent } from "@/lib/content";
import { bootcampRegistration } from "@/lib/registration";
import { SITE_URL } from "@/lib/site";
import { LOGO } from "@/lib/media";
import { SITE_NAME, organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import "./globals.css";

// Inter for reading, Inter Tight for headings: one family, so headings and
// body share proportions; Tight's narrower spacing holds the large sizes.
// Self-hosted from @fontsource-variable (OFL): the build makes no network
// call for fonts, and next/font/google tripped a Turbopack resolver bug.
const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-sans",
  display: "swap",
});

const interTight = localFont({
  src: "../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-display",
  display: "swap",
});

const DEFAULT_TITLE =
  "OKHub Technology: Training Minds. Building Solutions. Powering Africa’s Future.";
const DEFAULT_DESCRIPTION =
  "OKHub Technology trains people in AI, robotics and software, and builds systems across commerce, agriculture, health, civic tech and more, out of Ibadan, Nigeria.";

export const metadata: Metadata = {
  // `template` composes every child page's own (short) title automatically,
  // so a page sets title: "Networking" and the rendered <title> and
  // og:title both become "Networking | OKHub Technology" with no page having
  // to spell the suffix out itself - eleven pages did, inconsistently
  // ("| OKHub" vs "| OKHub Technology"), before this.
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: LOGO.og.src,
        width: LOGO.og.width,
        height: LOGO.og.height,
        alt: SITE_NAME,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [LOGO.og.src],
  },
};

/** The registration bar above the header: the enrolling 4IR Bootcamp cohort, from the bootcamp document. */
const cohort = bootcampRegistration(getContent("bootcamp").data);
const ANNOUNCEMENT = { name: cohort.name, intake: cohort.intake, hours: cohort.hours };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${interTight.variable} antialiased bg-[#f7f7f5] text-[#0e0e0e] dark:bg-[#0b0b0b] dark:text-[#ededea]`}
      >
        <JsonLd data={organizationJsonLd(SITE_URL)} />
        <JsonLd data={websiteJsonLd(SITE_URL)} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative min-h-screen overflow-clip">
            <div className="relative z-10 flex min-h-screen flex-col">
              <Header announcement={ANNOUNCEMENT} />
              <main className="flex-1">
                {children}
              </main>
              <Footer />
              <FloatingContact />
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
