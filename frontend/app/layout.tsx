import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./styles/globals.css";
import Navbar from "./components/Navbar";
import MobileMenu from "./components/MobileMenu";
import Footer from "./components/Footer";
import PrivacyModel from "./components/PrivacyModel";
import LanguageToggle from "./components/LanguageToggle";
import WhatsApp from "./components/WhatsApp";
import { Suspense } from "react";
import StoreProvider from "./providers/StoreProvider";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AL THARWANEYA | Interior Solutions & Operable Walls UAE",
  description:
    "AL THARWANEYA provides premium interior solutions, operable walls, movable partitions, and acoustic sliding folding wall systems across the UAE and GCC.",
  keywords: [
    "AL THARWANEYA",
    "Interior Solutions UAE",
    "Operable Walls UAE",
    "Movable Partitions",
    "Acoustic Sliding Folding Walls",
    "Office Partitions",
    "Space Management Solutions",
    "Interior Fit Out UAE",
  ],
  openGraph: {
    title: "AL THARWANEYA | Interior Solutions",
    description:
      "Discover innovative interior solutions, operable walls, and movable partition systems by AL THARWANEYA.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col pb-24 xl:pb-0">
        <div className="relative isolate flex min-h-screen flex-1 flex-col bg-[#f8f9fb]">
          {/* Background image */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10"
            style={{
              backgroundImage: "url('/img/icons/1.png')",
              backgroundSize: "cover",
              backgroundPosition: "left center",
              backgroundRepeat: "repeat-x",
              opacity: 1,
            }}
          />

          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center">
                Loading...
              </div>
            }
          >
            <StoreProvider>
              <LanguageToggle>
                <Suspense fallback="Loading...">
                  <Navbar />
                </Suspense>

                {children}

                <Suspense fallback="Loading...">
                  <MobileMenu />
                </Suspense>

                <Footer />
                <PrivacyModel />
                <WhatsApp />
              </LanguageToggle>
            </StoreProvider>
          </Suspense>
        </div>
      </body>
    </html>
  );
}
