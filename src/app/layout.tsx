import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Assistant from "@/components/Assistant";
import SiteNav from "@/components/SiteNav";
import { PERSON } from "@/content/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const grotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-grotesk",
  display: "swap",
});

const description =
  "Sami Askri is a software and AI engineer: engineering student at CPE Lyon and work-study software engineer at Siemens Industry Software. AI agents, reinforcement learning, full-stack and DevSecOps.";

export const metadata: Metadata = {
  metadataBase: new URL(PERSON.site),
  title: {
    default: "Sami Askri · Software & AI engineer",
    template: "%s · Sami Askri",
  },
  description,
  alternates: { canonical: "/", languages: { en: "/", fr: "/fr" } },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Sami Askri",
    title: "Sami Askri · Software & AI engineer",
    description,
    locale: "en",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sami Askri · Software & AI engineer",
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0e13",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: PERSON.name,
  jobTitle: PERSON.role,
  url: PERSON.site,
  email: `mailto:${PERSON.email}`,
  sameAs: [PERSON.github, PERSON.linkedin],
  worksFor: { "@type": "Organization", name: PERSON.employer },
  alumniOf: { "@type": "CollegeOrUniversity", name: PERSON.school },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteNav />
        <div id="main">{children}</div>
        <footer className="foot">
          <span>© {new Date().getFullYear()} Sami Askri</span>
          <a href={PERSON.github}>GitHub</a>
          <a href={PERSON.linkedin}>LinkedIn</a>
          <a href={`mailto:${PERSON.email}`}>Email</a>
        </footer>
        <Assistant />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static structured data
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Analytics />
      </body>
    </html>
  );
}
