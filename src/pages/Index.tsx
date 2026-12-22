import { Suspense, lazy, useEffect } from "react";
import Preloader from "@/components/site/Preloader";
import Nav from "@/components/site/Nav";
import Hero from "@/components/site/Hero";
import About from "@/components/site/About";
import Journey from "@/components/site/Journey";
import Stack from "@/components/site/Stack";
import Work from "@/components/site/Work";
import Marquee from "@/components/site/Marquee";
import Contact from "@/components/site/Contact";

// Three.js is the heaviest dependency: load it after the page shell paints.
const Scene = lazy(() => import("@/components/site/Scene"));
const JourneyEmblems = lazy(() => import("@/components/site/JourneyEmblems"));

const Index = () => {
  useEffect(() => {
    document.title = "Oscar Dhamala | Full-stack engineer";
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <Scene />
        <JourneyEmblems />
      </Suspense>
      <Preloader />
      <Nav />
      <main className="relative">
        <Hero />
        <About />
        <Journey />
        <Stack />
        <Work />
        <Marquee />
        <Contact />
      </main>
    </>
  );
};

export default Index;
