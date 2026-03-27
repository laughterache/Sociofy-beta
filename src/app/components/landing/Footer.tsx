import { Link } from "react-router";
import sociofyLogo from "../../../assets/sociofy-full-logo.svg";

export default function Footer() {
  return (
    <footer className="w-full bg-[#1e2330] text-white pt-16 pb-8 px-8 md:px-16 rounded-t-[48px] mt-24">
      <div className="max-w-7xl mx-auto flex flex-col gap-16">
        {/* Top row: Logo, Links, Socials */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo */}
          <div className="flex items-center">
            <img src={sociofyLogo} alt="Sociofy Logo" className="h-8 object-contain brightness-0 invert" />
          </div>

          {/* Navigation */}
          <nav className="flex flex-wrap items-center gap-6 font-['Figtree',sans-serif] text-sm underline-offset-4 decoration-white/30">
            <Link to="/about" className="hover:underline transition-all">About us</Link>
            <a href="/#features" className="hover:underline transition-all">Features</a>
            <a href="/#how-it-works" className="hover:underline transition-all">Use Cases</a>
            <a href="/#pricing" className="hover:underline transition-all">Pricing</a>
            <a href="/#faq" className="hover:underline transition-all">FAQ</a>
          </nav>

          {/* Socials */}
          <div className="flex items-center gap-4">
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-white text-[#1e2330] flex items-center justify-center font-bold text-xs hover:bg-[#b8f53b] transition-colors cursor-pointer">in</a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-white text-[#1e2330] flex items-center justify-center font-bold text-xs hover:bg-[#b8f53b] transition-colors cursor-pointer">f</a>
            <a href="https://x.com" target="_blank" rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-white text-[#1e2330] flex items-center justify-center font-bold text-xs hover:bg-[#b8f53b] transition-colors cursor-pointer">𝕏</a>
          </div>
        </div>

        {/* Middle row: Info */}
        <div className="flex flex-col md:flex-row justify-between gap-12 lg:gap-24">
          {/* Contact Info */}
          <div className="flex flex-col gap-6 font-['Figtree',sans-serif] text-[15px] font-medium max-w-sm">
            <div>
              <span className="bg-[#b8f53b] text-[#1e2330] px-3 py-1 font-bold rounded-lg text-sm inline-block mb-4 shadow-[2px_2px_0px_0px_#ffffff]">Contact us:</span>
            </div>
            <p>Email: <a href="mailto:hello@sociofy.app" className="hover:text-[#b8f53b] transition-colors">hello@sociofy.app</a></p>
            <p className="leading-relaxed text-gray-300">
              Based in Mumbai, India 🇮🇳<br />
              Available worldwide via the app.
            </p>
          </div>
        </div>

        {/* Bottom row: Copyright & Links */}
        <div className="border-t border-white/20 pt-8 mt-4 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-['Figtree',sans-serif] text-white/70">
          <p>© {new Date().getFullYear()} Sociofy. All Rights Reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="underline underline-offset-4 hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="underline underline-offset-4 hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
