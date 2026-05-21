import imgHowItWorks1 from "../../../assets/707d0cf700a2ec08c0078dc26be67ab4a2db7a1d.jpg";
import imgHowItWorks2 from "../../../assets/2aa836d7acf2c07aa9d31393c4c6f5a940b5fa7a.jpg";
import imgHowItWorks3 from "../../../assets/de41c6b845075a2bc1d8350f7cff1a1fe8cdb941.jpg";

const cards = [
  {
    img: imgHowItWorks1,
    title: "Multi Platform Posting",
    desc: "Own Your Content Across Platforms. Upload once and Publish to Instagram, Tiktok, Youtube, Facebook, Pinterest....",
    bgColorClass: "bg-[#FFD817]",
    textColor: "text-[#1e2330]",
  },
  {
    img: imgHowItWorks2,
    title: "AutoDMs",
    desc: "Automate Comment to DM and Comment Replies. Someone comments 'Link' and The Link is sent in his DM!",
    bgColorClass: "bg-[#0813ff]",
    textColor: "text-white",
  },
  {
    img: imgHowItWorks3,
    title: "Free Link-in-Bio",
    desc: "Get a permanent, ad-free link-in-bio page to house all your important links for free forever.",
    bgColorClass: "bg-[#1e2330]",
    textColor: "text-white",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 relative flex flex-col items-center">
      {/* Background grid lines */}
      <div className="absolute inset-y-0 left-4 w-px bg-[#ddced3] hidden md:block" />
      <div className="absolute inset-y-0 right-4 w-px bg-[#ddced3] hidden md:block" />

      {/* Section heading */}
      <div className="z-10 w-full text-center max-w-[798px] mb-10 sm:mb-16">
        <h2 className="text-black leading-[1.1]">
          <span className="font-['Figtree',sans-serif] font-medium text-[32px] sm:text-[44px] md:text-[56px] tracking-[-1px] sm:tracking-[-2px]">
            The way creators{" "}
          </span>
          <span className="font-caveat not-italic text-[40px] sm:text-[56px] md:text-[72px]">
            should've
          </span>
          <br />
          <span className="font-['Figtree',sans-serif] font-medium text-[32px] sm:text-[44px] md:text-[56px] tracking-[-1px] sm:tracking-[-2px]">
            done it in the first place
          </span>
        </h2>
      </div>

      {/* Feature Cards Grid */}
      <div className="z-10 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {cards.map((card, i) => (
          <div
            key={i}
            className={`rounded-[20px] sm:rounded-[24px] overflow-hidden flex flex-col border-[3px] sm:border-[4px] border-[#1e2330] shadow-[8px_8px_0px_0px_#1e2330] sm:shadow-[12px_12px_0px_0px_#1e2330] hover:-translate-y-2 hover:shadow-[16px_16px_0px_0px_#1e2330] transition-all group ${card.bgColorClass}`}
          >
            {/* Image half */}
            <div className="h-[200px] sm:h-[240px] md:h-[280px] w-full overflow-hidden border-b-[3px] sm:border-b-[4px] border-[#1e2330] bg-[#eff0ec]">
              <img
                src={card.img}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                alt={card.title}
              />
            </div>
            {/* Text half */}
            <div className="flex flex-col gap-2 sm:gap-3 p-5 sm:p-8 justify-center">
              <h3 className={`text-[24px] sm:text-[28px] md:text-[32px] font-['Figtree',sans-serif] font-bold leading-tight ${card.textColor}`}>
                {card.title}
              </h3>
              <p className={`text-[15px] sm:text-[16px] md:text-[18px] font-['Figtree',sans-serif] ${card.textColor} opacity-90 leading-relaxed`}>
                {card.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
