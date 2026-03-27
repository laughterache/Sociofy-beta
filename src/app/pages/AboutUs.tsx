import Header from "../components/landing/Header";
import Footer from "../components/landing/Footer";
import { useEffect } from "react";
import { usePageMeta } from "../../lib/usePageMeta";

export default function AboutUs() {
  usePageMeta("About Us — Sociofy", "Learn about Sociofy — built by creators, for creators. Our mission is to help you post once and grow everywhere.");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#eff0ec] flex flex-col font-['Inter',sans-serif] text-black w-full relative">
      <div className="relative z-10 flex flex-col w-full h-full">
        <Header />
        
        <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-20 md:py-32">
          {/* Header */}
          <div className="mb-16">
            <h1 className="font-['SeriouslyNostalgic_Fn_It',sans-serif] italic font-bold text-6xl md:text-8xl mb-6 tracking-tight">About Sociofy.</h1>
            <p className="text-2xl font-['Figtree',sans-serif] text-gray-800">Hi 👋 I’m your friendly neighbourhood creator.</p>
          </div>

          <div className="prose prose-lg prose-gray max-w-none font-['Figtree',sans-serif] space-y-8 text-[#1e2330]">
            <p className="text-xl leading-relaxed">
              Sociofy was built because creating should feel creative, not repetitive.
              If you’re a creator, you already know the problem.
            </p>
            <p className="text-xl leading-relaxed italic text-gray-500">
              The same video. The same post. The same caption.<br/>
              Copy. Paste. Resize. Rewrite. Upload. Wait. Repeat.
            </p>
            <p className="text-xl leading-relaxed">
              Platform by platform, tab by tab. It drains time. It kills momentum.
              And it pulls you away from the part that actually matters: <strong>creating.</strong>
            </p>
            <p className="text-xl font-medium">So we built Sociofy.</p>

            <hr className="border-gray-300 my-12" />

            <h2 className="text-3xl font-bold mt-12 mb-6">What Sociofy Does</h2>
            <p>Sociofy helps creators <strong>post once and publish everywhere.</strong></p>
            <ul className="list-disc pl-6 space-y-2">
              <li>You upload your content a single time.</li>
              <li>You choose where it should go.</li>
              <li>You customize captions for each platform, manually or with optional smart suggestions.</li>
              <li>Sociofy handles the rest.</li>
            </ul>
            <p>No forced posting. No blind automation. No “one size fits all” nonsense. Everything stays in your control.</p>

            <hr className="border-gray-300 my-12" />

            <h2 className="text-3xl font-bold mt-12 mb-6">More Than Posting</h2>
            <p>Sociofy is also about turning attention into opportunity. When someone comments a specific keyword on your post, you can reply automatically.</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Not spam.</strong></li>
              <li><strong>Not tricks.</strong></li>
              <li><strong>Just the response they asked for.</strong></li>
            </ul>
            <p>It saves hours of manual work and lets you focus on growth, not inbox fatigue. You can pause, tweak, or turn off automation anytime. <strong>Nothing runs without your permission.</strong></p>

            <hr className="border-gray-300 my-12" />

            <h2 className="text-3xl font-bold mt-12 mb-6">Built on Clear Principles</h2>
            
            <h3 className="text-xl font-bold mt-8 mb-4">1. Creators Come First</h3>
            <p>Every decision prioritizes creator trust, control, and long-term success over short-term revenue.</p>

            <h3 className="text-xl font-bold mt-8 mb-4">2. You Stay in the Spotlight</h3>
            <p>Sociofy is the invisible backend. Your brand is always front and center.</p>

            <h3 className="text-xl font-bold mt-8 mb-4">3. Security by Default</h3>
            <p>We use only official, approved APIs. We never store passwords. We treat creator accounts like the most valuable asset in the system.</p>

            <h3 className="text-xl font-bold mt-8 mb-4">4. No Dark Patterns. Ever.</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>No spammy emails</li>
              <li>No hidden limits</li>
              <li>No confusing upgrades</li>
              <li>No shady growth hacks</li>
            </ul>

            <h3 className="text-xl font-bold mt-8 mb-4">5. Simple Beats Bloated</h3>
            <p>Fewer features, done right. Clean interface. Clear flows. No tutorials needed to get started.</p>

            <hr className="border-gray-300 my-12" />

            <h2 className="text-3xl font-bold mt-12 mb-6">What We Don’t Do</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>We don’t sell data</li>
              <li>We don’t build ad profiles</li>
              <li>We don’t train AI models on your content</li>
              <li>We don’t send messages people didn’t ask for</li>
              <li>We don’t add watermarks to your content</li>
            </ul>
            <p className="font-medium mt-6">Your data exists for one reason only: <strong>to help you see, understand, and grow your own work.</strong></p>

            <hr className="border-gray-300 my-12" />

            <h2 className="text-3xl font-bold mt-12 mb-6">Who Sociofy Is For</h2>
            <p>Sociofy is not an enterprise tool. It’s not built for massive teams or agencies. <strong>It’s built for individual creators.</strong></p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Solo creators managing their own brand</li>
              <li>Small teams (1 to 3 people) who need to move fast</li>
              <li>Anyone who values time, quality, and control</li>
            </ul>

            <hr className="border-gray-300 my-12" />

            <h2 className="text-3xl font-bold mt-12 mb-6">Made by Creators, for Creators</h2>
            <p>Sociofy wasn’t designed in a boardroom.</p>
            <p>It was built by someone who actually creates. Someone who knows what creators like. And more importantly, <strong>what creators hate.</strong></p>
            <p>This platform is built the way we wish tools had treated us.<br/>With respect.<br/>With transparency.<br/>With love.</p>
            
            <p className="text-2xl font-['SeriouslyNostalgic_Fn_It',sans-serif] italic font-bold my-8">Made for creators ❤️ with love.</p>
            
            <p>If you’re building something real, Sociofy is here to quietly support you in the background.</p>
            <p className="font-bold">That’s it.</p>
          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
}
