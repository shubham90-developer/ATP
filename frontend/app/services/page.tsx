import { Metadata } from "next";
import React from "react";
import TopBanner from "./components/TopBanner";
import Services from "./components/Services";
import HowWeWork from "./components/HowWeWork";
import Area from "./components/Area";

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
const ServicesPage = () => {
  return (
    <main>
      <TopBanner />
      <Services />
      <HowWeWork />
      <Area />
    </main>
  );
};

export default ServicesPage;
