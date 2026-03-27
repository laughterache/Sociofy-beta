import sociofyLogo from "../../../assets/sociofy-full-logo.svg";
import { Link } from "react-router";
import { useState, useEffect, useRef } from "react";

export default function Header() {
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const current = window.scrollY;
      // Always show when near top
      if (current < 60) {
        setVisible(true);
      } else if (current > lastScrollY.current) {
        // Scrolling down → hide
        setVisible(false);
      } else {
        // Scrolling up → show
        setVisible(true);
      }
      lastScrollY.current = current;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="w-full flex justify-center pt-6 px-4 fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <header
        className={[
          // layout
          "flex items-center justify-between px-6 py-3 rounded-full w-full max-w-5xl pointer-events-auto",
          // liquid glass
          "backdrop-blur-[18px] backdrop-saturate-[180%]",
          "bg-white/60",
          // border
          "border-[2px] border-[#1e2330]/30",
          // scroll-hide transition
          "transition-transform duration-300 ease-in-out",
          visible ? "translate-y-0" : "-translate-y-[140%]",
        ].join(" ")}
      >
        {/* Logo Area */}
        <div className="relative w-[120px] h-[32px] flex-shrink-0 flex items-center">
          <Link to="/">
            <img src={sociofyLogo} alt="Sociofy Logo" className="w-auto h-full object-contain" />
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <a href="/#features" className="text-[16px] font-bold font-['Figtree',sans-serif] text-gray-500 hover:text-[#1e2330] transition-colors">Features</a>
          <a href="/#how-it-works" className="text-[16px] font-bold font-['Figtree',sans-serif] text-gray-500 hover:text-[#1e2330] transition-colors">How it works</a>
          <a href="/#pricing" className="text-[16px] font-bold font-['Figtree',sans-serif] text-gray-500 hover:text-[#1e2330] transition-colors">Pricing</a>
        </nav>

        {/* CTA Buttons */}
        <div className="flex items-center gap-3">
          <Link to="/login" className="bg-white/70 text-[#1e2330] font-bold font-['Figtree',sans-serif] text-[15px] px-6 py-3 rounded-full border-2 border-transparent hover:border-[#1e2330] transition-all flex items-center">
            Log in
          </Link>
          <Link to="/signup" className="bg-[#1e2330] text-white font-bold font-['Figtree',sans-serif] text-[15px] px-6 py-3 rounded-full hover:bg-black border-2 border-[#1e2330] transition-colors flex items-center">
            Sign up free
          </Link>
        </div>
      </header>
    </div>
  );
}
