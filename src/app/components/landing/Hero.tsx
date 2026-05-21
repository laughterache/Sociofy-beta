import imgGroupAvatar from "../../../assets/70dfc28c27679f12575ffb74506aa5d8ccebc2b1.png";
import { Link } from "react-router";

export default function Hero() {
  return (
    <section className="w-full relative flex flex-col items-center">
      {/* HERO MAIN */}
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 mt-28 sm:mt-36 md:mt-40 pb-0 relative flex flex-col md:flex-row items-center justify-center gap-6 md:gap-[22px]">
        {/* Background left/right grid lines */}
        <div className="absolute inset-y-0 left-0 w-px bg-[#ddced3] hidden md:block" />
        <div className="absolute inset-y-0 right-0 w-px bg-[#ddced3] hidden md:block" />

        {/* Left Content */}
        <div className="flex flex-col flex-1 min-w-0 max-w-[550px] space-y-5 z-10 text-center md:text-left items-center md:items-start w-full">
          <h1 className="text-[48px] sm:text-[64px] md:text-[82px] leading-[1] md:leading-[78px] text-black tracking-[-2px] sm:tracking-[-3px] font-medium font-['Figtree',sans-serif]">
            Copilot to boost growth<br />
            for{" "}
            <span className="font-caveat font-normal text-[52px] sm:text-[70px] md:text-[90px] tracking-normal not-italic">
              Creators
            </span>
          </h1>

          <p className="text-[#1c2f53] text-[16px] sm:text-[18px] md:text-[20px] font-['Figtree',sans-serif]">
            Multi-platform power. AutoDM magic.
          </p>

          <Link
            to="/signup"
            className="mt-2 sm:mt-4 bg-[#b8f53b] text-[#1e2330] font-['Figtree',sans-serif] font-bold text-[18px] sm:text-[20px] md:text-[22px] py-[14px] sm:py-[18px] px-[20px] sm:px-[24px] rounded-[16px] border-[3px] border-[#1e2330] shadow-[6px_6px_0px_0px_#1e2330] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0px_0px_#1e2330] flex items-center justify-center gap-3 w-full max-w-[447px] transition-all"
          >
            <img src={imgGroupAvatar} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full shadow-[2px_2px_0px_0px_#1e2330]" alt="Creator" />
            GET STARTED
          </Link>
        </div>

        {/* Right Content — Video */}
        <div className="relative w-full max-w-[500px] md:max-w-[600px] aspect-[3414/2428] flex-shrink-0 rounded-[16px] sm:rounded-[24px] overflow-hidden z-10 border-[3px] sm:border-[4px] border-[#1e2330] shadow-[8px_8px_0px_0px_#1e2330] sm:shadow-[12px_12px_0px_0px_#1e2330] bg-[#1e2330]">
          <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover">
            <source src="/videos/hero-motion-graphic.mp4" type="video/mp4" />
          </video>

          {/* Start Today Badge */}
          <div className="absolute top-[10px] sm:top-[15px] left-[16px] sm:left-[33px] bg-black text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full flex items-center gap-2 sm:gap-3 z-30">
            <span className="text-[12px] sm:text-[14px] font-['Figtree',sans-serif]">Start today</span>
            <div className="w-[20px] sm:w-[27px] h-[20px] sm:h-[27px] flex items-center justify-center">
              <div className="w-3 sm:w-4 h-3 sm:h-4 bg-[#FFD817] rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* MARQUEE SECTION */}
      <div className="w-full mt-10 sm:mt-16 overflow-hidden relative border-y-4 border-[#1e2330] bg-[#b8f53b] py-4 sm:py-6 flex">
        <div className="flex animate-[marquee_50s_linear_infinite] whitespace-nowrap min-w-max">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex items-center gap-8 sm:gap-12 px-4 sm:px-6 flex-shrink-0">
              <span className="text-[18px] sm:text-[22px] md:text-[28px] font-['Figtree',sans-serif] font-black text-[#1e2330] uppercase tracking-widest">Multi-Platform Posting</span>
              <span className="text-[18px] sm:text-[22px] md:text-[28px] text-[#1e2330]">✸</span>
              <span className="text-[18px] sm:text-[22px] md:text-[28px] font-['Figtree',sans-serif] font-black text-[#1e2330] uppercase tracking-widest">Smart AutoDM</span>
              <span className="text-[18px] sm:text-[22px] md:text-[28px] text-[#1e2330]">✸</span>
              <span className="text-[18px] sm:text-[22px] md:text-[28px] font-['Figtree',sans-serif] font-black text-[#1e2330] uppercase tracking-widest">Link In Bio</span>
              <span className="text-[18px] sm:text-[22px] md:text-[28px] text-[#1e2330]">✸</span>
              <span className="text-[18px] sm:text-[22px] md:text-[28px] font-['Figtree',sans-serif] font-black text-[#1e2330] uppercase tracking-widest">Performance Analytics</span>
              <span className="text-[18px] sm:text-[22px] md:text-[28px] text-[#1e2330]">✸</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
