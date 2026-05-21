import sociofyLogo from "../../../assets/sociofy-full-logo.svg";
import { Link } from "react-router";
import { useState, useEffect, useRef } from "react";

export default function Header() {
  const [visible, setVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const current = window.scrollY;
      if (current < 60) {
        setVisible(true);
      } else if (current > lastScrollY.current) {
        setVisible(false);
        setMenuOpen(false);
      } else {
        setVisible(true);
      }
      lastScrollY.current = current;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="w-full flex justify-center pt-4 sm:pt-6 px-3 sm:px-4 fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <header
        className={[
          "flex flex-col w-full max-w-5xl pointer-events-auto",
          "backdrop-blur-[18px] backdrop-saturate-[180%]",
          "bg-white/60 border-[2px] border-[#1e2330]/30",
          "rounded-2xl sm:rounded-full",
          "transition-transform duration-300 ease-in-out",
          visible ? "translate-y-0" : "-translate-y-[140%]",
        ].join(" ")}
      >
        {/* Main row */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3">
          {/* Logo */}
          <div className="relative w-[100px] sm:w-[120px] h-[28px] sm:h-[32px] flex-shrink-0 flex items-center">
            <Link to="/" onClick={() => setMenuOpen(false)}>
              <img src={sociofyLogo} alt="Sociofy Logo" className="w-auto h-full object-contain" />
            </Link>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="/#features" className="text-[16px] font-bold font-['Figtree',sans-serif] text-gray-500 hover:text-[#1e2330] transition-colors">Features</a>
            <a href="/#how-it-works" className="text-[16px] font-bold font-['Figtree',sans-serif] text-gray-500 hover:text-[#1e2330] transition-colors">How it works</a>
            <a href="/#pricing" className="text-[16px] font-bold font-['Figtree',sans-serif] text-gray-500 hover:text-[#1e2330] transition-colors">Pricing</a>
          </nav>

          {/* Right side — CTA + hamburger */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/login" className="hidden sm:flex bg-white/70 text-[#1e2330] font-bold font-['Figtree',sans-serif] text-[14px] sm:text-[15px] px-4 sm:px-6 py-2.5 sm:py-3 rounded-full border-2 border-transparent hover:border-[#1e2330] transition-all items-center">
              Log in
            </Link>
            <Link to="/signup" className="bg-[#1e2330] text-white font-bold font-['Figtree',sans-serif] text-[13px] sm:text-[15px] px-4 sm:px-6 py-2.5 sm:py-3 rounded-full hover:bg-black border-2 border-[#1e2330] transition-colors flex items-center whitespace-nowrap">
              Sign up free
            </Link>

            {/* Hamburger — mobile only */}
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5 rounded-full bg-[#1e2330] text-white flex-shrink-0"
              aria-label="Toggle menu"
            >
              <span className={`block w-4 h-0.5 bg-white rounded transition-transform duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
              <span className={`block w-4 h-0.5 bg-white rounded transition-opacity duration-300 ${menuOpen ? "opacity-0" : ""}`} />
              <span className={`block w-4 h-0.5 bg-white rounded transition-transform duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
            </button>
          </div>
        </div>

        {/* Mobile dropdown nav */}
        {menuOpen && (
          <nav className="md:hidden border-t border-[#1e2330]/20 px-4 py-4 flex flex-col gap-2">
            <a href="/#features" onClick={() => setMenuOpen(false)} className="py-3 px-4 rounded-xl font-bold font-['Figtree',sans-serif] text-[15px] text-[#1e2330] hover:bg-[#1e2330]/5 transition-colors">Features</a>
            <a href="/#how-it-works" onClick={() => setMenuOpen(false)} className="py-3 px-4 rounded-xl font-bold font-['Figtree',sans-serif] text-[15px] text-[#1e2330] hover:bg-[#1e2330]/5 transition-colors">How it works</a>
            <a href="/#pricing" onClick={() => setMenuOpen(false)} className="py-3 px-4 rounded-xl font-bold font-['Figtree',sans-serif] text-[15px] text-[#1e2330] hover:bg-[#1e2330]/5 transition-colors">Pricing</a>
            <div className="border-t border-[#1e2330]/10 mt-2 pt-3">
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block w-full py-3 px-4 rounded-xl border-2 border-[#1e2330] text-center font-bold font-['Figtree',sans-serif] text-[15px] text-[#1e2330] mb-2">Log in</Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)} className="block w-full py-3 px-4 rounded-xl bg-[#1e2330] text-white text-center font-bold font-['Figtree',sans-serif] text-[15px]">Sign up free</Link>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
