import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Scope",
  description: "Private document intelligence",
};

/** Provides the shared document shell and metadata for Scope routes. */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
