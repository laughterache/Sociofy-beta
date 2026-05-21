// ═══════════════════════════════════════════════════════════
// Testimonials.tsx — Mobile Optimised
// ═══════════════════════════════════════════════════════════

import imgAvatar1 from "../../../assets/3eac6a334fddf2e8768569e8e535f85edcf5f7b2.jpg";
import imgAvatar2 from "../../../assets/b5c603c41d8097875aac58e652472a00852ab6fc.jpg";
import imgAvatar3 from "../../../assets/7af73942518df43ace328d362ac3f76a05786769.png";
import imgAvatar4 from "../../../assets/42d9a0d6d05440ca251a0812e743db6aba04c287.jpg";

const testimonialAvatars = [imgAvatar4, imgAvatar3, imgAvatar2, imgAvatar1];

export default function Testimonials() {
  return (
    <section className="w-full bg-white border-y-[4px] sm:border-y-[6px] border-[#1e2330] mx-auto px-4 sm:px-6 py-16 sm:py-24 relative flex flex-col items-center">
      {/* Background grid lines */}
      <div className="absolute inset-y-0 left-4 w-px bg-[#ddced3] hidden md:block" />
      <div className="absolute inset-y-0 right-4 w-px bg-[#ddced3] hidden md:block" />

      <div className="w-full max-w-2xl text-center space-y-6 sm:space-y-8 z-10 flex flex-col items-center">
        <h2 className="text-[24px] sm:text-[36px] md:text-[48px] leading-[1.2] font-['Figtree',sans-serif] font-medium text-black text-center px-2">
          "I stopped juggling 5 tabs and 3 scheduling tools. Sociofy does it all from one place — and my DMs run on autopilot."
        </h2>

        {/* Avatars + attribution */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-4 sm:mt-8">
          {/* Overlapping avatar stack — beta creators */}
          <div className="flex -space-x-3 sm:-space-x-4">
            {testimonialAvatars.map((avatar, i) => (
              <div key={`avatar-${i}`} className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-[2px] sm:border-[3px] border-[#1e2330] overflow-hidden flex-shrink-0 bg-white shadow-[2px_2px_0px_0px_#1e2330]">
                <img src={avatar} className="w-full h-full object-cover" alt={`Beta creator ${i + 1}`} />
              </div>
            ))}
          </div>

          <div className="flex flex-col text-left">
            <span className="font-['Figtree',sans-serif] font-bold text-base sm:text-lg text-black">Early Beta Creators</span>
            <span className="font-['Figtree',sans-serif] text-sm sm:text-base text-gray-500">50+ creators in private beta</span>
          </div>
        </div>
      </div>
    </section>
  );
}
