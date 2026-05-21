import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "../ui/accordion";
import imgFaqCard from "../../../assets/0cb7c3aacc68d759e5db9bcc6122b418aee2e53e.jpg";

export default function FAQ() {
  const faqs = [
    { q: "What is Sociofy?", a: "Sociofy is a comprehensive tool allowing cross-platform publishing and engagement automation." },
    { q: "Which platforms does Sociofy support?", a: "We support Instagram, TikTok, YouTube Shorts, X (Twitter), Pinterest, and more." },
    { q: "How does multi-platform posting work?", a: "You upload your content once, configure platform-specific details, and we distribute it using official APIs." },
    { q: "What is AutoDM automation?", a: "Set up keywords to automatically trigger direct messages to users who comment on your posts." },
    { q: "Is the link-in-bio page really free forever?", a: "Yes, every Sociofy user receives a permanent, ad-free link-in-bio page." },
    { q: "Can I upgrade or downgrade my plan anytime?", a: "Absolutely. You can manage your subscription easily from the billing dashboard." },
  ];

  return (
    <section id="faq" className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 relative flex flex-col md:flex-row gap-10 md:gap-8">
      {/* Background grid lines */}
      <div className="absolute inset-y-0 left-4 w-px bg-[#ddced3] hidden md:block" />
      <div className="absolute inset-y-0 right-4 w-px bg-[#ddced3] hidden md:block" />

      {/* Left side header */}
      <div className="w-full md:w-5/12 z-10 pt-2 md:pt-4">
        <h2 className="text-[40px] sm:text-[56px] md:text-[82px] leading-[1] text-black mb-6 sm:mb-12">
          <span className="font-caveat italic pr-2">Frequently</span>
          <br />
          <span className="font-['Figtree',sans-serif] font-medium tracking-tight">asked</span>
          <br />
          <span className="font-['Figtree',sans-serif] font-medium tracking-tight">questions</span>
        </h2>
        <div className="relative w-full max-w-[220px] sm:max-w-sm hidden md:block">
          <img
            src={imgFaqCard}
            className="w-full h-auto border-[4px] border-[#1e2330] rounded-[24px] shadow-[12px_12px_0px_0px_#1e2330] rotate-2"
            alt="FAQ decorative card"
          />
        </div>
      </div>

      {/* Right side Accordion */}
      <div className="w-full md:w-7/12 z-10 max-w-2xl">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-b-[2px] sm:border-b-[3px] border-[#1e2330]">
              <AccordionTrigger className="text-[16px] sm:text-[18px] md:text-[22px] font-['Figtree',sans-serif] font-bold text-[#1e2330] hover:no-underline transition-colors py-4 sm:py-6 text-left">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-[14px] sm:text-[16px] text-gray-600 font-['Figtree',sans-serif] pb-4 sm:pb-6">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
