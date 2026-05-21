import { Link } from "react-router";

const freeFeatures = [
  "Post to 3 Platforms",
  "5 Scheduled Posts / Month",
  "3 AutoDMs / Month",
  "Basic Analytics",
  "Link in Bio (Sociofy branding)",
];

const proFeatures = [
  "Customizable Link in Bio",
  "Unlimited AI Smart Captions",
  "All Platforms",
  "Early Access to New Features",
  "Unlimited Post Publishing",
  "Priority Support",
  "Unlimited AutoDMs",
];

export default function Pricing() {
  return (
    <section id="pricing" className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 relative flex flex-col">
      {/* Background grid lines */}
      <div className="absolute inset-y-0 left-4 w-px bg-[#ddced3] hidden md:block" />
      <div className="absolute inset-y-0 right-4 w-px bg-[#ddced3] hidden md:block" />

      {/* Header */}
      <div className="mb-10 sm:mb-16 z-10 text-center flex flex-col items-center">
        <h2 className="text-xs sm:text-sm font-bold tracking-widest text-gray-500 mb-3 sm:mb-4 uppercase">PRICING</h2>
        <h3 className="text-[40px] sm:text-[56px] md:text-[78px] font-medium leading-[1.1] text-black">
          <span className="font-['Figtree',sans-serif]">One Tool,</span>
          <br />
          <span className="font-caveat italic pr-2">endless possibilities</span>
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8 z-10 max-w-5xl mx-auto w-full">
        {/* FREE Plan Card */}
        <div className="border-[3px] sm:border-[4px] border-[#1e2330] rounded-[20px] sm:rounded-[24px] p-6 sm:p-8 md:p-12 flex flex-col bg-white shadow-[8px_8px_0px_0px_#1e2330] sm:shadow-[12px_12px_0px_0px_#1e2330] hover:-translate-y-2 hover:shadow-[16px_16px_0px_0px_#1e2330] transition-all overflow-hidden relative">
          <div className="flex flex-wrap justify-between items-start gap-3 mb-6 sm:mb-8 z-10">
            <h4 className="text-xl sm:text-2xl font-['Figtree',sans-serif] font-bold text-black border-b-[3px] border-[#1e2330] pb-1">
              Free Forever
            </h4>
            <span className="bg-[#eff0ec] text-[#1e2330] border-2 border-[#1e2330] text-[10px] sm:text-xs px-2 sm:px-3 py-1 sm:py-1.5 font-bold tracking-wider rounded-lg shadow-[2px_2px_0px_0px_#1e2330]">
              NO CREDIT CARD
            </span>
          </div>

          <div className="flex items-end gap-2 mb-6 sm:mb-8 z-10">
            <span className="text-[48px] sm:text-[56px] md:text-[64px] font-['Figtree',sans-serif] font-bold leading-none text-black">$0</span>
            <span className="text-[#1e2330] font-['Figtree',sans-serif] pb-2 font-bold tracking-wide">/forever</span>
          </div>

          <div className="mb-5 sm:mb-6 z-10">
            <span className="text-xs sm:text-sm font-bold bg-[#eff0ec] text-[#1e2330] px-3 sm:px-4 py-1.5 rounded-xl w-max inline-block uppercase tracking-wider border border-gray-200">
              Perfect for getting started
            </span>
          </div>

          <div className="grid grid-cols-1 gap-y-3 sm:gap-y-4 mb-8 sm:mb-10 z-10 text-[#1e2330] font-['Figtree',sans-serif] font-medium text-[13px] sm:text-sm md:text-base">
            {freeFeatures.map((feat) => (
              <div key={feat} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-sm bg-[#1e2330] flex-shrink-0" />
                {feat}
              </div>
            ))}
          </div>

          <Link
            to="/signup"
            className="bg-[#1e2330] text-white border-[3px] border-[#1e2330] shadow-[4px_4px_0px_0px_#b8f53b] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#b8f53b] px-6 sm:px-8 py-4 rounded-[16px] font-bold w-full text-center text-[15px] sm:text-lg font-['Figtree',sans-serif] transition-all z-10 mt-auto flex items-center justify-center gap-2 uppercase tracking-wide"
          >
            Start Free →
          </Link>
        </div>

        {/* PRO Plan Card */}
        <div className="border-[3px] sm:border-[4px] border-[#1e2330] rounded-[20px] sm:rounded-[24px] p-6 sm:p-8 md:p-12 flex flex-col bg-white shadow-[8px_8px_0px_0px_#1e2330] sm:shadow-[12px_12px_0px_0px_#1e2330] hover:-translate-y-2 hover:shadow-[16px_16px_0px_0px_#1e2330] transition-all overflow-hidden relative">
          <div className="flex flex-wrap justify-between items-start gap-3 mb-6 sm:mb-8 z-10">
            <h4 className="text-xl sm:text-2xl font-['Figtree',sans-serif] font-bold text-black border-b-[3px] border-[#b8f53b] pb-1">
              Sociofy Pro
            </h4>
            <span className="bg-[#b8f53b] text-[#1e2330] border-2 border-[#1e2330] text-[10px] sm:text-xs px-2 sm:px-3 py-1 sm:py-1.5 font-bold tracking-wider rounded-lg shadow-[2px_2px_0px_0px_#1e2330]">
              PAUSE OR CANCEL ANYTIME
            </span>
          </div>

          <div className="flex items-end gap-2 mb-6 sm:mb-8 z-10">
            <span className="text-[48px] sm:text-[56px] md:text-[64px] font-['Figtree',sans-serif] font-bold leading-none text-black">$14.99</span>
            <span className="text-[#1e2330] font-['Figtree',sans-serif] pb-2 font-bold tracking-wide">/month</span>
          </div>

          <div className="mb-5 sm:mb-6 z-10">
            <span className="text-xs sm:text-sm font-bold bg-[#1e2330] text-white px-3 sm:px-4 py-1.5 rounded-xl w-max inline-block uppercase tracking-wider">
              Includes Everything from Free
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 sm:gap-y-4 mb-8 sm:mb-10 z-10 text-[#1e2330] font-['Figtree',sans-serif] font-medium text-[13px] sm:text-sm md:text-base">
            {proFeatures.map((feat) => (
              <div key={feat} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-sm bg-[#b8f53b] border border-[#1e2330] flex-shrink-0" />
                {feat}
              </div>
            ))}
          </div>

          <Link
            to="/signup"
            className="bg-[#b8f53b] text-[#1e2330] border-[3px] border-[#1e2330] shadow-[4px_4px_0px_0px_#1e2330] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1e2330] px-6 sm:px-8 py-4 rounded-[16px] font-bold w-full text-center text-[15px] sm:text-lg font-['Figtree',sans-serif] transition-all z-10 mt-auto flex items-center justify-center gap-2 uppercase tracking-wide"
          >
            Start Now ⚡
          </Link>
        </div>
      </div>
    </section>
  );
}
