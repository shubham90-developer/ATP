import { Metadata } from "next";
import React from "react";
import TopBanner from "./components/TopBanner";
import GlobalFootprint from "../about/components/GlobalFootprint";
import CurrentServices from "../pages/CurrentServices";
import EnquiryForm from "../pages/EnquiryForm";
import Faq from "../about/components/Faq";
import QuoteSection from "../about/components/QuoteSection";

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
const LocationPage = () => {
  return (
    <main>
      <TopBanner />
      <GlobalFootprint />
      <EnquiryForm />
      <CurrentServices />
      <QuoteSection />
      <Faq />
    </main>
  );
};

export default LocationPage;
