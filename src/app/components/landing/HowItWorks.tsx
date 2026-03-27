import imgHowItWorks1 from "../../../assets/707d0cf700a2ec08c0078dc26be67ab4a2db7a1d.png";
import imgHowItWorks2 from "../../../assets/2aa836d7acf2c07aa9d31393c4c6f5a940b5fa7a.png";
import imgHowItWorks3 from "../../../assets/de41c6b845075a2bc1d8350f7cff1a1fe8cdb941.png";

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
    <section id="how-it-works" className="w-full max-w-7xl mx-auto px-4 py-24 relative flex flex-col items-center">
      {/* Background left/right grid lines */}
      <div className="absolute inset-y-0 left-4 w-px bg-[#ddced3] hidden md:block" />
      <div className="absolute inset-y-0 right-4 w-px bg-[#ddced3] hidden md:block" />

      {/* Section heading */}
      <div className="z-10 w-full text-center max-w-[798px] mb-16">
        <h2 className="text-black leading-[1.1]">
          <span className="font-['Figtree',sans-serif] font-medium text-[56px] tracking-[-2px]">The way creators </span>
          <span className="font-['SeriouslyNostalgic_Fn_It',sans-serif] not-italic text-[72px]">should've</span>
          <br />
          <span className="font-['Figtree',sans-serif] font-medium text-[56px] tracking-[-2px]"> done it in the first place</span>
        </h2>
      </div>

      {/* Feature Cards Grid */}
      <div className="z-10 w-full grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <div key={i} className={`h-[520px] rounded-[24px] overflow-hidden flex flex-col border-[4px] border-[#1e2330] shadow-[12px_12px_0px_0px_#1e2330] hover:-translate-y-2 hover:shadow-[16px_16px_0px_0px_#1e2330] transition-all group ${card.bgColorClass}`}>
            {/* Image half */}
            <div className="h-[55%] w-full overflow-hidden border-b-[4px] border-[#1e2330] bg-[#eff0ec]">
              <img
                src={card.img}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                alt={card.title}
              />
            </div>
            {/* Solid color block half */}
            <div className="flex-1 flex flex-col gap-3 p-8 justify-center">
              <h3 className={`text-[32px] font-['Figtree',sans-serif] font-bold leading-tight ${card.textColor}`}>{card.title}</h3>
              <p className={`text-[18px] font-['Figtree',sans-serif] ${card.textColor} opacity-90 leading-relaxed`}>{card.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
