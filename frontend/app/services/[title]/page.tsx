import { Metadata } from "next";
import React from "react";

import ServicesDetails from "./components/ServicesDetails";
import TopBanner from "./components/TopBanner";
import HowItWorks from "./components/HowItWorks";
import Faq from "./components/Faq";
import EnquiryForm from "./components/EnquiryForm";
import Whathelps from "./components/Whathelps";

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
const ServicesDetailsPage = () => {
  return (
    <main>
      <TopBanner />
      <ServicesDetails />
      <EnquiryForm />
      <Whathelps />
      <HowItWorks />
      <Faq />
    </main>
  );
};

export default ServicesDetailsPage;
