import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RepoMap — Interactive GitHub Codebase Blueprints via Claude MCP",
  description:
    "Codebase onboarding and visual architecture blueprints powered by your own Claude client over a remote MCP server. Zero AI keys inside.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#090D16] font-sans text-slate-100 antialiased selection:bg-sky-400/30 selection:text-sky-200">
        {children}
      </body>
    </html>
  );
}
