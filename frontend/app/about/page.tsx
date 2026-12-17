import { Metadata } from "next";
import React from "react";
import ChooseArea from "./components/ChooseArea";
import GlobalFootprint from "./components/GlobalFootprint";
import Counter from "./components/Counter";
import OurMethodology from "./components/OurMethodology";
import MarketSection from "./components/MarketSection";
import WhoServe from "./components/WhoServe";
import QuoteSection from "./components/QuoteSection";
import CEOIntro from "./components/CEOIntro";
import LeadershipManagement from "./components/LeadershipManagement";
import Awards from "../pages/Awards";
import Ourleadership from "./components/Ourleadership";
import OurTeam from "../pages/OurTeam";
import SuccessStory from "./components/SuccessStory";
import Faq from "./components/Faq";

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
const AboutPage = () => {
  return (
    <main>
      <ChooseArea />
      <GlobalFootprint />
      <Counter />
      <OurMethodology />
      <MarketSection />
      <WhoServe />
      <QuoteSection />
      <CEOIntro />
      <LeadershipManagement />
      <Awards />
      <Ourleadership />
      <OurTeam />
      <SuccessStory />
      <Faq />
    </main>
  );
};

export default AboutPage;
