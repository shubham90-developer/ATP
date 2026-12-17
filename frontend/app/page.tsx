import React from "react";
import HomeBanner from "./pages/HomeBanner";
import ProjectsCounter from "./pages/ProjectsCounter";
import CurrentServices from "./pages/CurrentServices";
import AboutUs from "./pages/AboutUs";
import Awards from "./pages/Awards";
import OurTeam from "./pages/OurTeam";
import EnquiryForm from "./pages/EnquiryForm";
import Blog from "./pages/Blog";
import Banner from "./pages/Banner";

const HomePage = () => {
  return (
    <>
      <HomeBanner />
      <ProjectsCounter />
      <CurrentServices />
      <AboutUs />
      <Awards />
      <OurTeam />
      <EnquiryForm />
      <Blog />
      <Banner />
    </>
  );
};

export default HomePage;
