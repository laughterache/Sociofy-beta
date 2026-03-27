import imgGroupAvatar from "../../../assets/70dfc28c27679f12575ffb74506aa5d8ccebc2b1.png";
import { Link } from "react-router";

// Removed unused marquee pills data

export default function Hero() {
  return (
    <section className="w-full relative flex flex-col items-center">
      {/* HERO MAIN */}
      <div className="w-full max-w-[1200px] mx-auto px-4 mt-32 md:mt-40 pb-0 relative flex flex-col md:flex-row items-center justify-center gap-[22px]">
        {/* Background left/right grid lines */}
        <div className="absolute inset-y-0 left-0 w-px bg-[#ddced3] hidden md:block" />
        <div className="absolute inset-y-0 right-0 w-px bg-[#ddced3] hidden md:block" />

        {/* Left Content */}
        <div className="flex flex-col flex-1 min-w-0 max-w-[550px] space-y-6 z-10">
          <h1 className="text-[82px] leading-[78px] text-black tracking-[-3px] font-medium font-['Figtree',sans-serif]">
            Copilot to boost growth<br />
            for <span className="font-['SeriouslyNostalgic_Fn_It',sans-serif] font-normal text-[90px] tracking-normal not-italic">Creators</span>
          </h1>

          <p className="text-[#1c2f53] text-[20px] font-['Figtree',sans-serif]">
            Multi-platform power. AutoDM magic.
          </p>

          <Link to="/signup" className="mt-4 bg-[#b8f53b] text-[#1e2330] font-['Figtree',sans-serif] font-bold text-[22px] py-[18px] px-[24px] rounded-[16px] border-[3px] border-[#1e2330] shadow-[6px_6px_0px_0px_#1e2330] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0px_0px_#1e2330] flex items-center justify-center gap-3 w-full max-w-[447px] transition-all">
            <img src={imgGroupAvatar} className="w-8 h-8 rounded-full shadow-[2px_2px_0px_0px_#1e2330]" alt="Creator" />
            GET STARTED
          </Link>
        </div>

        {/* Right Content — Video member card */}
        <div className="relative w-full max-w-[600px] aspect-[3414/2428] flex-shrink-0 rounded-[24px] overflow-hidden z-10 border-[4px] border-[#1e2330] shadow-[12px_12px_0px_0px_#1e2330] bg-[#1e2330]">
          {/* Video */}
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src="/videos/hero-motion-graphic.mp4" type="video/mp4" />
          </video>


          {/* Start Today Badge */}
          <div className="absolute top-[15px] left-[33px] bg-black text-white px-4 py-2 rounded-full flex items-center gap-3 z-30">
            <span className="text-[14px] font-['Figtree',sans-serif] leading-[20px]">Start today</span>
            <div className="w-[27px] h-[27px] flex items-center justify-center">
              <div className="w-4 h-4 bg-[#FFD817] rounded-full animate-pulse" />
            </div>
          </div>


        </div>
      </div>

      {/* MARQUEE SECTION — Single Smooth Loop */}
      <div className="w-full mt-16 overflow-hidden relative border-y-4 border-[#1e2330] bg-[#b8f53b] py-6 flex">
        <div className="flex animate-[marquee_50s_linear_infinite] whitespace-nowrap min-w-max">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex items-center gap-12 px-6 flex-shrink-0">
              <span className="text-[28px] font-['Figtree',sans-serif] font-black text-[#1e2330] uppercase tracking-widest">Multi-Platform Posting</span>
              <span className="text-[28px] text-[#1e2330]">✸</span>
              <span className="text-[28px] font-['Figtree',sans-serif] font-black text-[#1e2330] uppercase tracking-widest">Smart AutoDM</span>
              <span className="text-[28px] text-[#1e2330]">✸</span>
              <span className="text-[28px] font-['Figtree',sans-serif] font-black text-[#1e2330] uppercase tracking-widest">Link In Bio</span>
              <span className="text-[28px] text-[#1e2330]">✸</span>
              <span className="text-[28px] font-['Figtree',sans-serif] font-black text-[#1e2330] uppercase tracking-widest">Performance Analytics</span>
              <span className="text-[28px] text-[#1e2330]">✸</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
