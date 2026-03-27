import imgSpiderman from "../../../assets/ea55cb910bb9b78f5d59787483f5ec27325fd792.png";
import imgBottomDesign from "../../../assets/a0358c9b7443281aaabf98b5e48b9272d519647f.png";

export default function Pricing() {
  return (
    <section id="pricing" className="w-full max-w-7xl mx-auto px-4 py-24 relative flex flex-col">
      {/* Background left/right grid lines */}
      <div className="absolute inset-y-0 left-4 w-px bg-[#ddced3] hidden md:block" />
      <div className="absolute inset-y-0 right-4 w-px bg-[#ddced3] hidden md:block" />

      {/* Header */}
      <div className="mb-16 z-10 text-center flex flex-col items-center">
        <h2 className="text-sm font-bold tracking-widest text-gray-500 mb-4 uppercase">PRICING</h2>
        <h3 className="text-5xl md:text-[78px] font-medium leading-[1.1] text-black">
          <span className="font-['Figtree',sans-serif]">One Tool,</span>
          <br />
          <span className="font-['SeriouslyNostalgic_Fn_It',sans-serif] italic pr-2">endless possibilities</span>
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 z-10 max-w-5xl mx-auto w-full">
        {/* FREE Plan Card */}
        <div className="border-[4px] border-[#1e2330] rounded-[24px] overflow-hidden flex flex-col bg-white shadow-[12px_12px_0px_0px_#1e2330] hover:-translate-y-2 hover:shadow-[16px_16px_0px_0px_#1e2330] transition-all min-h-[480px] relative">
          <div className="p-8 md:p-12 flex flex-col flex-1 relative z-10">
            <div className="w-max bg-black text-white px-4 py-1.5 rounded-full text-sm font-['Figtree',sans-serif] mb-8 animate-pulse">
              Start today
            </div>
            <h4 className="text-[40px] leading-tight font-medium font-['Figtree',sans-serif] text-black">
              Join<br />
              Sociofy for FREE<br />or Jump to PRO
            </h4>
          </div>
          {/* Spiderman graphic — rotated & positioned like original Figma */}
          <div className="relative w-full h-[280px] overflow-hidden">
            <div
              className="absolute"
              style={{ left: "-82px", top: "-162px", width: "677px", height: "571px", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <div style={{ transform: "rotate(14.06deg)", flexShrink: 0 }}>
                <div
                  style={{ width: "587px", height: "442px", borderRadius: "47px", overflow: "hidden" }}
                >
                  <img
                    src={imgSpiderman}
                    alt="Pricing graphic"
                    className="w-full h-full object-cover"
                    style={{ objectPosition: "3.23% 4.21%" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PRO Plan Card */}
        <div className="border-[4px] border-[#1e2330] rounded-[24px] p-8 md:p-12 flex flex-col bg-white shadow-[12px_12px_0px_0px_#1e2330] hover:-translate-y-2 hover:shadow-[16px_16px_0px_0px_#1e2330] transition-all overflow-hidden relative">
          <div className="flex justify-between items-start mb-8 z-10">
            <h4 className="text-2xl font-['Figtree',sans-serif] font-bold text-black border-b-[3px] border-[#b8f53b] pb-1">Sociofy Pro</h4>
            <span className="bg-[#b8f53b] text-[#1e2330] border-2 border-[#1e2330] text-xs px-3 py-1.5 font-bold tracking-wider rounded-lg shadow-[2px_2px_0px_0px_#1e2330]">PAUSE OR CANCEL ANYTIME</span>
          </div>

          <div className="flex items-end gap-2 mb-8 z-10">
            <span className="text-[64px] font-['Figtree',sans-serif] font-bold leading-none text-black">$14.99</span>
            <span className="text-[#1e2330] font-['Figtree',sans-serif] pb-2 font-bold tracking-wide">/month</span>
          </div>

          <div className="mb-6 z-10">
            <span className="text-sm font-bold bg-[#1e2330] text-white px-4 py-1.5 rounded-xl w-max inline-block uppercase tracking-wider">
              Includes Everything from Free
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4 mb-10 z-10 text-[#1e2330] font-['Figtree',sans-serif] font-medium text-sm md:text-base">
            {[
              "Customizable Link in Bio",
              "Unlimited AI Smart Captions",
              "All Platforms",
              "Early Access to New Features",
              "Unlimited Posts Publish",
              "Priority Support",
              "Unlimited AutoDMs",
            ].map((feat) => (
              <div key={feat} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-sm bg-[#b8f53b] border border-[#1e2330] flex-shrink-0" />
                {feat}
              </div>
            ))}
          </div>

          <a
            href="/login"
            className="bg-[#b8f53b] text-[#1e2330] border-[3px] border-[#1e2330] shadow-[4px_4px_0px_0px_#1e2330] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1e2330] px-8 py-4 rounded-[16px] font-bold w-full text-center text-lg font-['Figtree',sans-serif] transition-all z-10 mt-auto flex items-center justify-center gap-2 uppercase tracking-wide"
          >
            Start Now
          </a>
        </div>
      </div>

    </section>
  );
}
