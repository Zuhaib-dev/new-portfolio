import type { Metadata, Viewport } from "next/types";
import localFont from "next/font/local";
import "./globals.css";
import "./portfolio.css";
import { ThemeProvider } from "@/components/theme-provider";
import PortfolioApp from "@/components/portfolio-app";
import Header from "@/components/header";
import { CommandMenu } from "@/components/command-menu";
import { projects } from "@/lib/projects-data";
import { blogs } from "@/lib/blogs";
import Script from "next/script";
import DeferredUI from "@/components/deferred-ui";
import SoundProvider from "@/components/sound-provider";
import Link from "next/link";
import { Toaster } from "@/components/ui/toaster";

import { portfolioImage } from "@/lib/social-image";
import { WebMCPForm } from "@/components/webmcp-form";


const sans = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--portfolio-sans",
});
const display = localFont({
  src: "../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2",
  weight: "400 900",
  style: "italic",
  variable: "--portfolio-display",
  adjustFontFallback: "Times New Roman",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://zuhaib-dev.vercel.app"),
  title: "Zuhaib Rashid — Full Stack Developer & Next.js Engineer | Portfolio",
  description:
    "Full Stack Developer from Srinagar specializing in React, Next.js, TypeScript & Node.js. Building modern, fast, accessible web apps. Open to freelance & full-time roles.",
  keywords: [
    "Zuhaib Rashid",
    "Full Stack Developer",
    "Frontend Developer",
    "React.js Developer",
    "Next.js Developer",
    "TypeScript Developer",
    "Node.js Developer",
    "Web Developer Kashmir",
    "Web Developer Srinagar",
    "Web Developer India",
    "Portfolio",
    "Freelance Developer India",
    "UI/UX Developer",
    "Open Source Developer",
    "JavaScript Engineer",
    "Zuhaib Rashid API",
    "Zuhaib Rashid OpenAPI",
    "Zuhaib Rashid Developer Tools",
    "MCP Server",
    "AI Agent Resources",
    "LeetCode",
    "Zuhaib Rashid LeetCode",
  ],
  authors: [{ name: "Zuhaib Rashid", url: "https://www.zuhaibrashid.com" }],
  creator: "Zuhaib Rashid",
  publisher: "Zuhaib Rashid",
  category: "Technology",
  applicationName: "Zuhaib Rashid",
  manifest: "/site.webmanifest",
  appleWebApp: { capable: true, title: "Zuhaib Rashid", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      {
        url: "/icons/app-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icons/app-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-180.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Zuhaib Rashid — Full Stack Developer & Next.js Engineer",
    description:
      "Full Stack Developer from Srinagar specializing in React, Next.js, TypeScript & Node.js. Building modern, fast, accessible web apps.",
    images: [portfolioImage],
    type: "website",
    locale: "en_US",
    url: "https://www.zuhaibrashid.com",
    siteName: "Zuhaib Rashid Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zuhaib Rashid — Full Stack Developer",
    description:
      "Portfolio showcasing React.js, Next.js, TypeScript and Node.js projects by Zuhaib Rashid from Srinagar, Kashmir.",
    creator: "@xuhaibx9",
    images: [portfolioImage],
  },
  alternates: {
    canonical: "https://www.zuhaibrashid.com",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "KNk6HMTy4DzUcER3Dpsd2o3Xy2YgFKapFkN50AirDjs",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Restore the cover before the first paint, alongside the theme. */}
        <script dangerouslySetInnerHTML={{ __html: `
          (() => {
            let lake = false, theme = "dark";
            try {
              lake = localStorage.getItem("portfolio-cover") === "dal-lake";
              theme = localStorage.getItem("theme") || theme;
            } catch {}
            if (lake) document.documentElement.dataset.cover = "dal-lake";
            if (location.pathname !== "/") return;
            const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
            const name = lake ? (dark ? "dal-lake" : "dal-lake-morning") : (dark ? "ladakh-night" : "ladakh-day");
            const compact = matchMedia("(max-width: 520px), (max-resolution: 1dppx)").matches;
            const link = document.createElement("link");
            link.rel = "preload";
            link.as = "image";
            link.fetchPriority = "high";
            link.href = "/" + name + (compact ? "-compact" : "") + ".webp";
            document.head.appendChild(link);
          })();
        ` }} />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-friendly content" />
        <link rel="alternate" type="text/markdown" href="/index.md" title="Markdown representation" />

        {/* Person schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Zuhaib Rashid",
              url: "https://www.zuhaibrashid.com",
              image: "https://zuhaib-dev.vercel.app/profilePic.webp",
              sameAs: [
                "https://x.com/xuhaib_x9",
                "https://github.com/Zuhaib-dev",
                "https://www.linkedin.com/in/zuhaib-rashid-661345318/",
                "https://leetcode.com/u/yN1fTR7Ffv/",
              ],
              jobTitle: "Full Stack Developer",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Srinagar",
                addressRegion: "Jammu and Kashmir",
                addressCountry: "IN",
              },
              worksFor: { 
                "@type": "Organization", 
                name: "Freelance",
                contactPoint: {
                  "@type": "ContactPoint",
                  contactType: "customer support",
                  email: "zuhaibrashid01@gmail.com"
                },
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Srinagar",
                  addressRegion: "Jammu and Kashmir",
                  addressCountry: "IN",
                }
              },
              knowsAbout: [
                "React.js",
                "Next.js",
                "TypeScript",
                "Node.js",
                "Frontend Architecture",
                "Web Accessibility",
                "Full Stack Development",
              ],
              description:
                "Zuhaib Rashid is a Full Stack Developer based in Srinagar, Kashmir. Expert in React.js, Next.js, TypeScript and Node.js, building modern, accessible, high-performance web apps.",
            }),
          }}
        />
        {/* WebSite schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Zuhaib Rashid Portfolio",
              url: "https://www.zuhaibrashid.com",
              description:
                "Portfolio of Zuhaib Rashid — Full Stack Developer specializing in React, Next.js, TypeScript and Node.js.",
              author: {
                "@type": "Person",
                name: "Zuhaib Rashid",
              },
            }),
          }}
        />
        {/* BreadcrumbList schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: "https://www.zuhaibrashid.com",
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Blogs",
                  item: "https://www.zuhaibrashid.com/blogs",
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: "Resume",
                  item: "https://www.zuhaibrashid.com/resume",
                },
                {
                  "@type": "ListItem",
                  position: 4,
                  name: "Books",
                  item: "https://www.zuhaibrashid.com/books",
                },
              ],
            }),
          }}
        />
        {/* Service schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Service",
              serviceType: "Full Stack Web Development & AI Agent Engineering",
              provider: {
                "@type": "Person",
                name: "Zuhaib Rashid",
                url: "https://www.zuhaibrashid.com"
              },
              areaServed: {
                "@type": "Country",
                name: "Worldwide"
              },
              description: "Full Stack Web Development, Next.js architecture, and AI Agent Readiness engineering services."
            }),
          }}
        />
        {/* FAQPage schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "What technologies does Zuhaib Rashid specialize in?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Zuhaib specializes in Full Stack web development with React, Next.js (App Router), TypeScript, Node.js, Express, MongoDB, and Agentic Web Architecture."
                  }
                },
                {
                  "@type": "Question",
                  name: "Is Zuhaib Rashid available for freelance or full-time roles?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes, Zuhaib is available for freelance contracts and full-time software engineering roles worldwide."
                  }
                },
                {
                  "@type": "Question",
                  name: "Does this site provide a public API for AI agents?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes, this site provides Zero-Auth public REST APIs (GET /api/v1/github), OpenAPI 3.1 specifications (/openapi.json), and MCP manifests (/.well-known/mcp.json)."
                  }
                }
              ]
            }),
          }}
        />
        {/* WebMCP Context Registration */}
        <script defer src="/mcp-context.js"></script>
      </head>

      <body className="min-h-screen">
        {/* WebMCP Static Scanner Target */}
        <WebMCPForm />

        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <SoundProvider />
          <PortfolioApp />
          <CommandMenu
            projects={projects.map(({slug, title, image, tags}) => ({slug, title, image, tags}))}
            articles={blogs.map(({slug, title, coverImage, tags}) => ({slug, title, image: coverImage, tags}))}
          />
          <a className="skip-content" href="#main-content">Skip to main content</a>
          <Header />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <footer className="site-footer">
            <span>© {new Date().getFullYear()} Zuhaib Rashid</span>
            <Link href="/privacy">Privacy</Link>
            <details>
              <summary>Developers</summary>
              <nav aria-label="Developer resources">
                <Link href="/developers">Developer portal</Link>
                <a href="/openapi.json">OpenAPI</a>
                <a href="/llms.txt">llms.txt</a>
                <a href="/agents.md">Agent guide</a>
                <a href="/.well-known/ard.json">ARD manifest</a>
              </nav>
            </details>
          </footer>
          <DeferredUI />
          <Toaster />
        </ThemeProvider>
        {process.env.NODE_ENV === "production" && process.env.VERCEL_ENV === "production" && (
          <Script id="microsoft-clarity" strategy="lazyOnload">
            {`(function (w, d) {
              if (w.navigator.doNotTrack === "1" || w.navigator.globalPrivacyControl) return;
              try {
                if (w.localStorage.getItem("portfolio:analytics:v1") === "decline") return;
              } catch { return; }

              w.clarity = w.clarity || function () {
                (w.clarity.q = w.clarity.q || []).push(arguments);
              };
              w.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
              var script = d.createElement("script");
              script.async = true;
              script.src = "https://www.clarity.ms/tag/tpjufkrsmw";
              d.head.appendChild(script);
            })(window, document);`}
          </Script>
        )}
      </body>
    </html>
  );
}
