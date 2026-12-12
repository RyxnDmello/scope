import type { Metadata } from "next";

import AppProvider from "@providers/AppProvider";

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
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
