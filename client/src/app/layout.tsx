import type { Metadata } from "next";

import SiteHeader from "@components/Layout/SiteHeader";

import AppProvider from "@providers/AppProvider";

import "./globals.css";

export const metadata: Metadata = {
  title: "Scope",
  description: "Private document intelligence",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          <SiteHeader />
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
