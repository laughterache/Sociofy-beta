import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import sociofyLogo from "../../assets/sociofy-full-logo.svg";
import imgClouds from "../../assets/404-clouds.jpg";
import imgCharacter from "../../assets/404-character.jpg";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-[#5c9fcb] to-[#e4ecf9] overflow-hidden font-['Figtree',sans-serif]">
      {/* HEADER */}
      <header className="absolute top-0 left-0 w-full px-8 py-6 flex items-center justify-between z-50">
        <Link to="/">
          <img src={sociofyLogo} alt="Sociofy" className="h-8 w-auto mix-blend-multiply" />
        </Link>
        <Link
          to="/login"
          className="bg-white/90 backdrop-blur-sm px-6 py-2.5 rounded-2xl shadow-sm text-[#474747] font-bold text-[16px] hover:bg-white hover:text-black transition-colors"
        >
          Log in
        </Link>
      </header>

      {/* CLOUDS BACKGROUND */}
      <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-full min-w-[1200px] pointer-events-none z-0 opacity-40">
        <img src={imgClouds} alt="Clouds" className="w-full h-auto object-cover" />
      </div>

      {/* HUGE 404 TEXT */}
      <div className="absolute top-[35%] md:top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-full flex justify-center items-center pointer-events-none">
        <h1 className="text-[160px] md:text-[350px] lg:text-[735px] font-[900] text-white tracking-[-0.08em] leading-none select-none mix-blend-overlay">
          404
        </h1>
        {/* We use another layer of text behind to give it the solid white look, as mix-blend-overlay makes it transparent */}
        <h1 className="absolute text-[160px] md:text-[350px] lg:text-[735px] font-[900] text-white tracking-[-0.08em] leading-none select-none opacity-90 -z-10">
          404
        </h1>
      </div>

      {/* CHARACTER */}
      <motion.div 
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.7, ease: "easeOut" }}
        className="absolute top-[40%] md:top-[55%] lg:top-[50%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none w-[280px] md:w-[600px] lg:w-[800px]"
      >
        <img src={imgCharacter} alt="Lost Character" className="w-full h-auto object-contain" />
      </motion.div>

      {/* TEXT BLOCK & BUTTON */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6, ease: "easeOut" }}
        className="absolute bottom-[8%] md:bottom-[10%] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-8 text-center w-full px-4"
      >
        <div className="flex flex-col gap-3">
          <h2 className="text-[32px] md:text-[64px] font-bold text-[#2c2a49] tracking-[-0.03em] leading-tight">
            Oops, I think we're lost...
          </h2>
          <p className="text-[18px] md:text-[24px] font-semibold text-[#6e6e6e] tracking-tight">
            Let's get you back to somewhere familiar.
          </p>
        </div>
        
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-3 bg-white/90 backdrop-blur-sm border border-white/60 px-6 py-3.5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-[#2c2a49] font-bold text-[18px]"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Back Home
        </button>
      </motion.div>
    </div>
  );
}
