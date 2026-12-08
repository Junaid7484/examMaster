import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import Hero from "../components/home/Hero";
import Stats from "../components/home/Stats";
import Categories from "../components/home/Categories";
import FeaturedTests from "../components/home/FeaturedTests";
import LeaderboardPreview from "../components/home/LeaderboardPreview";
import Features from "../components/home/Features";
import CallToAction from "../components/home/CallToAction";

const Home = () => {
  return (
    <>
      <main>
        <Hero />
        <Stats />
        <Categories />
        <FeaturedTests />
        <LeaderboardPreview />
        <Features />
        <CallToAction />
      </main>
    </>
  );
};

export default Home;
