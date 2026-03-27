// Testimonial avatar images from figma assets
import imgKevinOLeary from "../../../assets/cfef2369a0665f5a0e08c16ac88058713c1683c4.png";
import imgGroup2561 from "../../../assets/3eac6a334fddf2e8768569e8e535f85edcf5f7b2.png";
import imgGroup2562 from "../../../assets/b5c603c41d8097875aac58e652472a00852ab6fc.png";
import imgGroup2558 from "../../../assets/7af73942518df43ace328d362ac3f76a05786769.png";
import imgGroup2554 from "../../../assets/42d9a0d6d05440ca251a0812e743db6aba04c287.png";
import imgGroup2555 from "../../../assets/cfef2369a0665f5a0e08c16ac88058713c1683c4.png";

const testimonialAvatars = [imgGroup2554, imgGroup2558, imgGroup2562, imgGroup2561, imgKevinOLeary];

export default function Testimonials() {
  return (
    <section className="w-full bg-white border-y-[6px] border-[#1e2330] mx-auto px-4 py-24 relative flex flex-col items-center">
      {/* Background left/right grid lines */}
      <div className="absolute inset-y-0 left-4 w-px bg-[#ddced3] hidden md:block" />
      <div className="absolute inset-y-0 right-4 w-px bg-[#ddced3] hidden md:block" />

      <div className="w-full max-w-2xl text-center space-y-8 z-10 flex flex-col items-center">
        <h2 className="text-[32px] md:text-[48px] leading-[1.2] font-['Figtree',sans-serif] font-medium text-black text-center">
          "Creators don't need more tools, they need efficiency. And this delivers exactly that."
        </h2>

        {/* Row of overlapping avatars + main */}
        <div className="flex items-center gap-4 mt-8">
          {/* Overlapping avatar stack */}
          <div className="flex -space-x-4">
            {testimonialAvatars.slice(0, 4).map((avatar, i) => (
              <div key={i} className="w-12 h-12 rounded-full border-[3px] border-[#1e2330] overflow-hidden flex-shrink-0 bg-white shadow-[2px_2px_0px_0px_#1e2330]">
                <img src={avatar} className="w-full h-full object-cover" alt={`User ${i}`} />
              </div>
            ))}
          </div>

          {/* Main quote avatar */}
          <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 border-[3px] border-[#1e2330] shadow-[4px_4px_0px_0px_#1e2330]">
            <img src={imgKevinOLeary} className="w-full h-full object-cover" alt="Kevin O'Leary" />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-['Figtree',sans-serif] font-bold text-lg text-black">Kevin O'Leary</span>
            <span className="font-['Figtree',sans-serif] text-gray-500">Shark Tank</span>
          </div>
        </div>
      </div>
    </section>
  );
}
