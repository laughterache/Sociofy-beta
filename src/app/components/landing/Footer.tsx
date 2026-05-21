import { Link } from "react-router";
import sociofyLogo from "../../../assets/sociofy-full-logo.svg";

export default function Footer() {
  return (
    <footer className="w-full bg-[#1e2330] text-white pt-12 sm:pt-16 pb-8 px-5 sm:px-8 md:px-16 rounded-t-[32px] sm:rounded-t-[48px] mt-16 sm:mt-24">
      <div className="max-w-7xl mx-auto flex flex-col gap-10 sm:gap-16">
        {/* Top row: Logo, Links, Socials */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-8">
          {/* Logo */}
          <div className="flex items-center">
            <img src={sociofyLogo} alt="Sociofy Logo" className="h-7 sm:h-8 object-contain brightness-0 invert" />
          </div>

          {/* Navigation */}
          <nav className="flex flex-wrap items-center gap-3 sm:gap-6 font-['Figtree',sans-serif] text-sm underline-offset-4 decoration-white/30">
            <Link to="/about" className="hover:underline transition-all text-white/80 hover:text-white">About us</Link>
            <a href="/#features" className="hover:underline transition-all text-white/80 hover:text-white">Features</a>
            <a href="/#how-it-works" className="hover:underline transition-all text-white/80 hover:text-white">Use Cases</a>
            <a href="/#pricing" className="hover:underline transition-all text-white/80 hover:text-white">Pricing</a>
            <a href="/#faq" className="hover:underline transition-all text-white/80 hover:text-white">FAQ</a>
          </nav>

          {/* Socials */}
          <div className="flex items-center gap-3">
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-[#1e2330] flex items-center justify-center font-bold text-xs hover:bg-[#b8f53b] transition-colors cursor-pointer">in</a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-[#1e2330] flex items-center justify-center font-bold text-xs hover:bg-[#b8f53b] transition-colors cursor-pointer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
            </a>
            <a href="https://x.com" target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-[#1e2330] flex items-center justify-center font-bold text-xs hover:bg-[#b8f53b] transition-colors cursor-pointer">𝕏</a>
          </div>
        </div>

        {/* Contact Info */}
        <div className="flex flex-col gap-4 font-['Figtree',sans-serif] text-[14px] sm:text-[15px] font-medium">
          <span className="bg-[#b8f53b] text-[#1e2330] px-3 py-1 font-bold rounded-lg text-xs sm:text-sm inline-block w-max shadow-[2px_2px_0px_0px_#ffffff]">
            Contact us:
          </span>
          <p>Email: <a href="mailto:hello@sociofy.app" className="hover:text-[#b8f53b] transition-colors">hello@sociofy.app</a></p>
          <p className="leading-relaxed text-gray-300">
            Based in Mumbai, India 🇮🇳<br />
            Available worldwide via the app.
          </p>
        </div>

        {/* Bottom row: Copyright & Links */}
        <div className="border-t border-white/20 pt-6 sm:pt-8 mt-2 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm font-['Figtree',sans-serif] text-white/70">
          <p>© {new Date().getFullYear()} Sociofy. All Rights Reserved.</p>
          <div className="flex gap-4 sm:gap-6">
            <Link to="/privacy" className="underline underline-offset-4 hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="underline underline-offset-4 hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
