import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KitPlanner — Build Your Dream Drum Kit",
  description:
    "Browse real drum, cymbal, and hardware products from all major brands. Assemble your ideal kit on a visual stage-plot canvas and export a professional backline sheet.",
  openGraph: {
    title: "KitPlanner",
    description: "Build and share your drum kit setup",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB" className="dark">
      <body className="min-h-screen bg-surface-0 text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
