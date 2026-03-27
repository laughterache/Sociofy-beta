import Header from "../components/landing/Header";
import Footer from "../components/landing/Footer";
import { useEffect } from "react";
import { usePageMeta } from "../../lib/usePageMeta";

export default function PrivacyPolicy() {
  usePageMeta("Privacy Policy — Sociofy", "Sociofy’s Privacy Policy. Learn how we collect, use, and protect your data as a creator on our platform.");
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
            <h1 className="font-['SeriouslyNostalgic_Fn_It',sans-serif] italic font-bold text-5xl md:text-7xl mb-6 tracking-tight">Privacy Policy</h1>
            <p className="text-lg font-['Figtree',sans-serif] text-gray-500">Last Updated: January 31, 2026</p>
          </div>

          <div className="prose prose-lg prose-gray max-w-none font-['Figtree',sans-serif] space-y-8 text-[#1e2330]">
            
            <section>
              <h2 className="text-2xl font-bold mb-4">Who We Are</h2>
              <p>Sociofy is a creator-first publishing and automation platform operated by Profile Labs. We help individual creators publish content across multiple social media platforms, view performance insights, and engage with their audience using platform-approved tools.</p>
              <p className="mt-4">This Privacy Policy explains how we collect, use, store, and protect information when you use the Sociofy website, applications, and services (collectively, the <strong>“Services”</strong>).</p>
              
              <p className="mt-4 font-bold">Contact Information</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>Email:</strong> <a href="mailto:mail@sociofy.bio" className="text-blue-600 hover:underline">mail@sociofy.bio</a></li>
                <li><strong>Website:</strong> <a href="https://sociofy.bio" className="text-blue-600 hover:underline">https://sociofy.bio</a></li>
              </ul>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">1. Scope of This Privacy Policy</h2>
              <p>This Privacy Policy applies to:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>Users who create an account on Sociofy</li>
                <li>Creators who connect social media accounts to Sociofy</li>
                <li>Visitors who interact with our website or Services</li>
              </ul>
              
              <p>This Privacy Policy does <strong>not</strong> apply to:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>The privacy practices of social media platforms you connect to Sociofy</li>
                <li>Third-party websites or services linked from Sociofy</li>
                <li>Features or services not yet launched or described in this Policy</li>
              </ul>
              <p>Each social media platform operates independently under its own terms and privacy policies.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">2. What Sociofy Does</h2>
              <p>Sociofy helps creators upload content once and publish it across selected platforms, customize captions and formats per platform before publishing, view account-level and post-level performance insights, respond to audience engagement using approved automation tools, and manage connected accounts from a single dashboard.</p>
              <p className="mt-4">Sociofy is intentionally designed for <strong>individual creators</strong>, not large enterprises.</p>
              
              <p className="mt-4 font-bold">Sociofy is NOT:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>An advertising network</li>
                <li>A data brokerage or resale service</li>
                <li>A social listening platform</li>
                <li>An audience profiling or surveillance tool</li>
              </ul>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">3. Information We Collect</h2>
              <p className="mb-4">We collect only the minimum information required to operate the Services effectively.</p>
              
              <ul className="list-disc pl-6 space-y-4">
                <li><strong>Information You Provide Directly:</strong> Name, email address, account preferences, and customer support communications.</li>
                <li><strong>Social Media Account Information:</strong> When you connect a social media account through official OAuth authorization, Sociofy may access information made available by the platform, such as account identifiers, page IDs, post metadata, and engagement counts. <strong>We do NOT collect or store social media passwords.</strong></li>
                <li><strong>Content You Choose to Publish:</strong> Media files, captions, descriptions, hashtags, links, and scheduling instructions you provide.</li>
                <li><strong>Automation Data:</strong> If enabled, comment triggers on your own posts, automated response content you configure, and delivery status logs.</li>
                <li><strong>Usage and Technical Data:</strong> For security and reliability, we may collect limited IP addresses, standard device/browser data, log timestamps, and diagnostic errors.</li>
              </ul>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">4. What We Do NOT Collect</h2>
              <p>Sociofy does not store social media passwords, scrape data from accounts you have not connected, collect private messages unless explicitly enabled, collect audience personal data like email addresses/phones, track users across unrelated websites, or build profiles for advertising, resale, or enrichment.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">5. How We Use Information</h2>
              <p>We use information only to provide and operate the Services, publish content on your behalf, display analytics, enable creator-configured automation features, improve reliability and security, and communicate essential service messages.</p>
              <p className="mt-4 font-bold">We do NOT use your data for unrelated or exploitative purposes.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">6. Analytics and Insights</h2>
              <p>Insights provided by Sociofy (like account performance and post reach) are visible only to you, used only to improve your experience, are not shared with other users, and are not sold or repurposed. We do not collect or infer personal information about your audience.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">7. Automation and Messaging Features</h2>
              <p>Automation is triggered only by explicit actions on your own posts, and you remain in complete control. Messages are sent only when a user intentionally engages, within platform rate limits and safety rules. Sociofy does not initiate unsolicited messages or support mass spam.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">8. Artificial Intelligence and Recommendations</h2>
              <p>Sociofy may provide suggestions (like posting times). These features use account-specific data only, are isolated per creator, and are not used to train generalized or shared AI models. Your content is <strong>not</strong> used to train third-party AI models.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">9. Social Media Platforms and APIs</h2>
              <p>Sociofy uses only official, approved APIs (Meta, TikTok, YouTube, Pinterest, LinkedIn).</p>
              <p className="mt-4"><strong>YouTube API Services Disclosure:</strong> Sociofy’s use of information received from Google APIs complies with the Google API Services User Data Policy, including Limited Use requirements.</p>
              <p className="mt-4"><strong>Revoking Access:</strong> You may revoke Sociofy’s access to your connected accounts at any time through each platform’s official settings.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">10. Data Sharing</h2>
              <p><strong>We do NOT sell or rent personal data.</strong> We may share limited information only with trusted service providers operating under strict confidentiality agreements, when required by valid legal process, or to protect the security of the Services.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">11. Data Retention</h2>
              <p>Access tokens are revoked immediately upon disconnection. Associated data is deleted or anonymized within <strong>30 days</strong>, unless required for legal/security reasons. You may request account deletion at any time.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">12. Security & Cookies</h2>
              <p>We apply reasonable technical safeguards (encryption, restricted access) to protect all creator assets. Sociofy uses minimal, essential cookies for authentication, security, and preferences. We do <strong>not</strong> use advertising cookies or cross-site tracking pixels.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">13. Your Rights & Global Processing</h2>
              <p>Depending on your location, you may have the right to access, correct, or delete your data, revoke permissions, or object to certain uses via your account settings. Sociofy operates globally; your information is protected regardless of where servers are located.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">14. Contact Us</h2>
              <p>For any questions regarding this Privacy Policy:</p>
              <ul className="list-disc pl-6 space-y-1 mt-2">
                <li><strong>Email:</strong> <a href="mailto:mail@sociofy.bio" className="text-blue-600 hover:underline">mail@sociofy.bio</a></li>
                <li><strong>Website:</strong> <a href="https://sociofy.bio" className="text-blue-600 hover:underline">https://sociofy.bio</a></li>
              </ul>
              
              <div className="bg-gray-100 p-6 rounded-2xl mt-8">
                <p className="font-bold text-center text-xl italic font-['SeriouslyNostalgic_Fn_It',sans-serif]">Final Note: Sociofy is built by creators, for creators.</p>
                <p className="text-center mt-2">Every data decision is made with trust, transparency, and creator control as the priority.</p>
              </div>
            </section>

          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
}
