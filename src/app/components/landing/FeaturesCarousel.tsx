import img1 from "../../../assets/91ae6aa7fc2b380ed401d5dc94124acbcc63d277.png";
import img2 from "../../../assets/d7b4ebed79171322c0f63ebce77c63e5714b7df6.png";
import img3 from "../../../assets/c0b7b7c1d4801639bd23e90b9d0629c215709e53.png";
import img4 from "../../../assets/cc90ca0dd630473aa76519b8c6c46520004c1b4a.png";
import img5 from "../../../assets/7a241d5f7f4a32acd5411cb65c09076f689012dc.png";
import iconTrello from "../../../assets/abd49b9e8ef8ebcc55d7593bb21dd29dbe0a0316.png";
import iconLock from "../../../assets/6bf3132795dc10e1f090fc39283a6fc147a57995.png";
import iconFlash from "../../../assets/f11b1db3dc1df7c2eab4bb87a20a8b4380451430.png";
import iconStar from "../../../assets/a83949f38182ecd055dcd93e050e9a7f5a23837c.png";
import iconResize from "../../../assets/c63f2d26e0955580c05f2521d840247339c0b6fb.png";

const cards = [
  { title: "Clean Dashboard", desc: "A clean Dashboard for a busy creator like you.", img: img1, icon: iconTrello },
  { title: "Secure Official APIs", desc: "No surprises here! Your Content is Published using Official Platform APIs.", img: img2, icon: iconLock },
  { title: "Fast Publishing & AutoDMs", desc: "Content Pushed to All Platforms in a Blink and DMs sent as fast as they Comment.", img: img3, icon: iconFlash },
  { title: "Top-notch quality", desc: "Sociofy does no Compression. We Push your Original Full Quality Content directly to the Platforms.", img: img4, icon: iconStar },
  { title: "Smart AI Captions", desc: "Generate Smart Captions with AI. Captions that sound like you and relevant to each Platform's tone.", img: img5, icon: iconResize },
];

export default function FeaturesCarousel() {
  return (
    <section id="features" className="w-full bg-[#b8f53b] py-16 sm:py-24 overflow-hidden border-y-[4px] sm:border-y-[6px] border-[#1e2330]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col">
        <div className="mb-10 sm:mb-14">
          <h2 className="text-[#1e2330] text-xs sm:text-sm tracking-[0.2em] font-bold uppercase mb-3 sm:mb-4 font-['Figtree',sans-serif]">
            PRO benefits
          </h2>
          <h3 className="text-[36px] sm:text-[56px] md:text-[84px] leading-[1.05] font-['Figtree',sans-serif] text-[#1e2330] font-bold tracking-tight">
            It's{" "}
            <span className="font-caveat italic font-normal text-[42px] sm:text-[66px] md:text-[100px] tracking-normal">
              "you'll never go back"
            </span>{" "}
            better
          </h3>
          <p className="text-[#1e2330] text-[15px] sm:text-[18px] md:text-2xl max-w-3xl mt-4 sm:mt-6 font-['Figtree',sans-serif] font-medium opacity-90 leading-relaxed">
            Sociofy replaces Your Social Media Manager and expensive agencies for free, with tools so good and useful you won't want to go anywhere else.
          </p>
        </div>

        {/* Carousel — scroll horizontally on all sizes */}
        <div className="flex gap-4 sm:gap-8 overflow-x-auto pb-8 sm:pb-10 pt-2 sm:pt-4 px-1 -mx-1 snap-x snap-mandatory scrollbar-hide">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="relative snap-start shrink-0 w-[270px] sm:w-[300px] md:w-[340px] border-[3px] sm:border-[4px] border-[#1e2330] bg-white shadow-[8px_8px_0px_0px_#1e2330] sm:shadow-[12px_12px_0px_0px_#1e2330] hover:-translate-y-2 hover:shadow-[16px_16px_0px_0px_#1e2330] rounded-[20px] sm:rounded-[24px] flex flex-col min-h-[400px] sm:min-h-[440px] overflow-hidden group cursor-pointer transition-all"
            >
              <div className="h-[180px] sm:h-[200px] w-full border-b-[3px] sm:border-b-[4px] border-[#1e2330] bg-[#eff0ec] relative overflow-hidden">
                <img
                  src={card.img}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-all duration-500 z-0"
                  alt={card.title}
                />
              </div>
              <div className="p-5 sm:p-8 flex-1 flex flex-col bg-white z-20">
                <div className="w-11 h-11 sm:w-14 sm:h-14 bg-[#1e2330] rounded-xl flex items-center justify-center mb-4 sm:mb-6 shadow-[4px_4px_0px_0px_#b8f53b] border-2 border-[#1e2330]">
                  <img src={card.icon} alt="" className="w-5 h-5 sm:w-7 sm:h-7 object-contain invert brightness-0" />
                </div>
                <h4 className="text-[20px] sm:text-[24px] md:text-[26px] font-['Figtree',sans-serif] font-bold text-[#1e2330] mb-2 sm:mb-3 leading-tight">
                  {card.title}
                </h4>
                <p className="text-[#1e2330]/80 font-['Figtree',sans-serif] leading-relaxed text-[14px] sm:text-[16px]">
                  {card.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile scroll hint */}
        <p className="text-center text-[12px] font-['Figtree',sans-serif] text-[#1e2330]/50 font-bold mt-2 sm:hidden">
          ← Swipe to explore →
        </p>
      </div>
    </section>
  );
}
