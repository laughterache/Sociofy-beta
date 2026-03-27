import { useEffect } from "react";
import Header from "../components/landing/Header";
import Hero from "../components/landing/Hero";
import HowItWorks from "../components/landing/HowItWorks";
import FeaturesCarousel from "../components/landing/FeaturesCarousel";
import Testimonials from "../components/landing/Testimonials";
import Pricing from "../components/landing/Pricing";
import FAQ from "../components/landing/FAQ";
import Footer from "../components/landing/Footer";
import { usePageMeta } from "../../lib/usePageMeta";


export default function LandingPage() {
  usePageMeta(
    "Sociofy — Post Once, Grow Everywhere",
    "Sociofy helps creators automate multi-platform posting, manage AutoDMs, and grow their audience — all from one dashboard."
  );

  // Handle hash scrolling on page load (workaround for React lazy loading)
  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace("#", "");
      // Slight delay to ensure child components have mounted
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }
  }, []);
  return (
    <div className="min-h-screen flex flex-col font-['Inter',sans-serif] text-[#1e2330] bg-[#eff0ec] w-full relative">
      <div className="relative z-10 flex flex-col w-full">
        <Header />
        <main className="flex-1 flex flex-col w-full items-center">
          <section className="w-full">
            <Hero />
          </section>
          <section className="w-full">
            <HowItWorks />
          </section>
          <section className="w-full">
            <FeaturesCarousel />
          </section>
          <section className="w-full">
            <Testimonials />
          </section>
          <section className="w-full">
            <Pricing />
          </section>
          <section className="w-full">
            <FAQ />
          </section>
        </main>
        <section className="w-full">
          <Footer />
        </section>
      </div>
    </div>
  );
}
