import { Metadata } from "next";
import React from "react";
import ProjectDetails from "./components/ProjectDetails";
import TopBanner from "./components/TopBanner";
import EnquiryForm from "@/app/pages/EnquiryForm";
import Amenities from "./components/Amenities";
import NumberOfUnits from "./components/NumberOfUnits";
import AvalibleUints from "./components/AvalibleUints";
import Testimonials from "./components/Testimonials";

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
const ProjectDetailsPage = () => {
  return (
    <main>
      <TopBanner />
      <ProjectDetails />
      <EnquiryForm />
      <Amenities />
      <NumberOfUnits />
      <AvalibleUints />
      <Testimonials />
    </main>
  );
};

export default ProjectDetailsPage;
