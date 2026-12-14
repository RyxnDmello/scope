import type { Metadata } from "next";
import localFont from "next/font/local";

import SiteHeader from "@components/Layout/SiteHeader";

import AppProvider from "@providers/AppProvider";

import "./globals.css";

const poppins = localFont({
  src: [
    {
      weight: "300",
      style: "normal",
      path: "../assets/fonts/poppins/Poppins-Light.ttf",
    },
    {
      weight: "400",
      style: "normal",
      path: "../assets/fonts/poppins/Poppins-Regular.ttf",
    },
    {
      weight: "500",
      style: "normal",
      path: "../assets/fonts/poppins/Poppins-Medium.ttf",
    },
    {
      weight: "600",
      style: "normal",
      path: "../assets/fonts/poppins/Poppins-SemiBold.ttf",
    },
    {
      weight: "700",
      style: "normal",
      path: "../assets/fonts/poppins/Poppins-Bold.ttf",
    },
  ],
  variable: "--font-poppins",
  display: "swap",
  fallback: ["sans-serif"],
});

export const metadata: Metadata = {
  title: "Scope",
  description: "Private document intelligence",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={poppins.variable}>
      <body>
        <AppProvider>
          <SiteHeader />

          {children}
        </AppProvider>
      </body>
    </html>
  );
}
