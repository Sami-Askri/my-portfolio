import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Assistant from "@/components/Assistant";
import SiteNav from "@/components/SiteNav";
import { PERSON } from "@/content/site";
import "./globals.css";

// One family for everything: its width axis goes from text to poster.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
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
  themeColor: "#120d0a",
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
    <html lang="en" className={archivo.variable}>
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
