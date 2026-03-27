import Header from "../components/landing/Header";
import Footer from "../components/landing/Footer";
import { useEffect } from "react";
import { usePageMeta } from "../../lib/usePageMeta";

export default function TermsOfService() {
  usePageMeta("Terms of Service — Sociofy", "Read Sociofy’s Terms of Service to understand your rights and responsibilities when using our creator automation platform.");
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
            <h1 className="font-['SeriouslyNostalgic_Fn_It',sans-serif] italic font-bold text-5xl md:text-7xl mb-6 tracking-tight">Terms of Service</h1>
            <p className="text-lg font-['Figtree',sans-serif] text-gray-500">Last Updated: February 11, 2026</p>
          </div>

          <div className="prose prose-lg prose-gray max-w-none font-['Figtree',sans-serif] space-y-8 text-[#1e2330]">
            
            <section>
              <h2 className="text-2xl font-bold mb-4">1. Acceptance of Terms</h2>
              <p>Welcome to Sociofy. By creating an account, accessing, or using the Sociofy website, application, and services (collectively, the <strong>“Services”</strong>), you agree to be bound by these Terms of Service (<strong>“Terms”</strong>).</p>
              <p>If you do not agree to these Terms, you must not use the Services.</p>
              <p>These Terms constitute a legally binding agreement between you (<strong>“User”</strong> or <strong>“Creator”</strong>) and <strong>Profile Labs</strong> (<strong>“Company,” “we,” “us,”</strong> or <strong>“our”</strong>), the operator of Sociofy.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">2. Description of the Services</h2>
              <p>Sociofy provides creator-focused software tools, including but not limited to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Multi-platform content publishing.</li>
                <li>Performance analytics and insights.</li>
                <li>Automated engagement and response features.</li>
                <li>Social account management dashboards.</li>
              </ul>
              <p className="mt-4">We grant you a limited, non-exclusive, non-transferable, and revocable license to access and use the Services strictly in accordance with these Terms.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">3. Account Registration and Security</h2>
              <h3 className="text-xl font-bold mb-2">3.1 Eligibility</h3>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>You must be at least <strong>13 years of age</strong> to use the Services.</li>
                <li>If you are between 13 and 18, you must have permission from a parent or legal guardian.</li>
                <li>If you are using Sociofy on behalf of an organization or business, you represent and warrant that you have the authority to bind that entity to these Terms.</li>
              </ul>

              <h3 className="text-xl font-bold mb-2">3.2 Account Security</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>You are responsible for maintaining the confidentiality of your login credentials.</li>
                <li>You are fully responsible for all activities conducted through your account.</li>
                <li>You agree to notify us immediately of any unauthorized access or security breach.</li>
                <li>Sociofy does not store plaintext passwords and uses industry-standard security practices, but we are not liable for loss or damage resulting from your failure to secure your account.</li>
              </ul>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">4. Acceptable Use and Restrictions</h2>
              <p className="mb-4">You agree to use Sociofy only for lawful purposes and in compliance with these Terms.</p>
              
              <h3 className="text-xl font-bold mb-2">4.1 Prohibited Activities</h3>
              <p>You agree <strong>not</strong> to:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>Use the Services to send unsolicited spam, bulk messages, or harass others.</li>
                <li>Publish or distribute content that is illegal, hateful, violent, abusive, or sexually explicit.</li>
                <li>Reverse engineer, decompile, or attempt to extract the source code of the Services.</li>
                <li>Resell, lease, sublicense, or commercially exploit the Services without written permission.</li>
                <li>Use the Services in violation of any third-party platform's terms (including Instagram, Facebook, TikTok, YouTube, LinkedIn, or Pinterest).</li>
                <li>Interfere with, disrupt, or impair the integrity or performance of the Services.</li>
              </ul>

              <h3 className="text-xl font-bold mb-2">4.2 Automation Rules</h3>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>Automation features must be used responsibly and within platform-defined rate limits.</li>
                <li>You are solely responsible for the content, configuration, and triggers of automated actions.</li>
                <li>Automation must not be used for spam, harassment, or deceptive practices.</li>
              </ul>
              <p className="font-bold text-red-600">Violation of this section may result in immediate suspension or termination, without refund.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">5. Third-Party Platforms</h2>
              <p className="mb-4">Sociofy integrates with third-party platforms using their official APIs (including YouTube API Services, Meta APIs, TikTok APIs, and others).</p>
              
              <h3 className="text-xl font-bold mb-2">5.1 Platform Compliance</h3>
              <p>By connecting your accounts, you agree to comply with the applicable terms and policies of each platform. By connecting a YouTube account, you also agree to be bound by the YouTube Terms of Service.</p>

              <h3 className="text-xl font-bold mb-2 mt-4">5.2 No Responsibility for Platform Actions</h3>
              <p>Sociofy is a tool, not a platform operator. We are <strong>not</strong> responsible for:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>API changes that limit or break features.</li>
                <li>Account bans, restrictions, or shadowbans.</li>
                <li>Content removal or policy enforcement by platforms.</li>
                <li>Platform rule or policy changes.</li>
              </ul>
              <p>Any restriction imposed by a third-party platform remains your responsibility, even if actions were performed through Sociofy.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">6. Intellectual Property</h2>
              
              <h3 className="text-xl font-bold mb-2">6.1 Your Content</h3>
              <p>You retain full ownership of all content you upload or publish using Sociofy (<strong>“User Content”</strong>).</p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>You grant Sociofy a limited, non-exclusive, non-transferable license to process, store, and transmit your content solely to provide the Services, such as publishing posts to connected platforms.</li>
                <li><strong>We do not use your content for marketing, resale, or training AI models.</strong></li>
              </ul>

              <h3 className="text-xl font-bold mb-2">6.2 Our Intellectual Property</h3>
              <p>All rights, title, and interest in the Sociofy platform, including software, design, branding, and trademarks, belong exclusively to Profile Labs. You may not use our intellectual property without prior written consent.</p>
            </section>

            {/* Further sections compressed for brevity but preserving content */}
            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">7. Payments and Subscriptions</h2>
              <p><strong>7.1 Fees:</strong> Certain features require a paid subscription. Pricing and plan limits are clearly disclosed at the time of purchase.</p>
              <p className="mt-2"><strong>7.2 Billing:</strong> Subscriptions are billed in advance on a recurring basis. You authorize us to charge your selected payment method for all applicable fees. Fees are non-refundable except as expressly stated below.</p>
              <p className="mt-2"><strong>7.3 Refunds:</strong> We offer a <strong>7-day refund window</strong> for first-time subscribers. Refund requests must be submitted to mail@sociofy.bio within 7 days of the initial purchase. After this period, fees for the current billing cycle are non-refundable.</p>
              <p className="mt-2"><strong>7.4 Pricing Changes:</strong> We may modify pricing with reasonable advance notice. Changes apply only to future billing cycles.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">8. Cancellation and Termination</h2>
              <p><strong>8.1 By You:</strong> You may cancel your subscription or delete your account at any time through your account settings. Cancellation takes effect at the end of the current billing period.</p>
              <p className="mt-2"><strong>8.2 By Us:</strong> We may suspend or terminate access immediately, without prior notice or refund, if you violate these Terms, your use creates risk, we are required by law or platform policies, or your account is inactive.</p>
              <p className="mt-2"><strong>8.3 Appeals:</strong> If your account is suspended, you may submit an appeal within 14 days by contacting mail@sociofy.bio.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">9. Disclaimers</h2>
              <p className="uppercase font-medium">THE SERVICES ARE PROVIDED "AS IS" AND "AS AVAILABLE," WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.</p>
              <p className="uppercase font-medium mt-4">WE DO NOT WARRANT THAT:</p>
              <ul className="list-disc pl-6 space-y-1 uppercase font-medium">
                <li>THE SERVICES WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE.</li>
                <li>USING SOCIOFY WILL RESULT IN GROWTH, ENGAGEMENT, OR REVENUE.</li>
                <li>CONTENT WILL ALWAYS PUBLISH SUCCESSFULLY DUE TO PLATFORM OR API LIMITATIONS.</li>
                <li>THIRD-PARTY PLATFORMS WILL NOT CHANGE POLICIES OR APIS.</li>
              </ul>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">10. Limitation of Liability</h2>
              <p className="uppercase font-medium">TO THE MAXIMUM EXTENT PERMITTED BY LAW, PROFILE LABS SHALL NOT BE LIABLE FOR INDIRECT, INCIDENTAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, DATA, OR GOODWILL.</p>
              <p className="uppercase font-bold mt-4">OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT PAID BY YOU IN THE 12 MONTHS PRECEDING THE CLAIM OR $299 (USD), WHICHEVER IS LESS.</p>
              <p className="uppercase font-medium mt-4">SOME JURISDICTIONS DO NOT ALLOW THE EXCLUSION OR LIMITATION OF CERTAIN DAMAGES. IN SUCH JURISDICTIONS, OUR LIABILITY IS LIMITED TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">11. Indemnification</h2>
              <p>You agree to indemnify and hold harmless Profile Labs from any claims or liabilities arising from your violation of these Terms, your content or automated actions, or your violation of third-party platform policies.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">12. Force Majeure</h2>
              <p>We are not liable for delays or failures caused by events beyond reasonable control, including API changes, outages, cyberattacks, natural disasters, or governmental actions.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">13. Governing Law and Jurisdiction</h2>
              <p>These Terms, and any disputes, shall be governed by the applicable laws of your jurisdiction and subject to the exclusive jurisdiction of the competent courts.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">14. Severability</h2>
              <p>If any provision of these Terms is held unenforceable, the remaining provisions remain in effect.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">15. Entire Agreement</h2>
              <p>These Terms, together with the Privacy Policy, constitute the entire agreement between you and Profile Labs regarding the Services.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">16. Changes to These Terms</h2>
              <p>We may update these Terms from time to time. Material changes will be communicated via email and/or dashboard notice. Continued use of the Services constitutes acceptance of the revised Terms.</p>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className="text-2xl font-bold mb-4">17. Contact Information</h2>
              <p>For questions regarding these Terms:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>Email:</strong> <a href="mailto:mail@sociofy.bio" className="text-blue-600 hover:underline">mail@sociofy.bio</a></li>
                <li><strong>Website:</strong> <a href="https://sociofy.bio" className="text-blue-600 hover:underline">https://sociofy.bio</a></li>
              </ul>
            </section>
          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
}
