import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import sociofyLogo from "../../assets/sociofy-full-logo.svg";
import { usePageMeta } from "../../lib/usePageMeta";
import { useAuth } from "../../lib/auth/AuthContext";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

export default function Signup() {
  const navigate = useNavigate();
  usePageMeta("Create Your Free Account — Sociofy", "Join Sociofy for free and start posting across all social platforms with one click. No credit card required.");
  
  const { signupWithEmail, verifySignupOtp, signupWithGoogle } = useAuth();

  const [step, setStep] = useState<'signup' | 'otp'>('signup');
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [phoneLast4, setPhoneLast4] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showExtended, setShowExtended] = useState(false);

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await signupWithEmail(name, email, password, phone);
      setPhoneLast4(result.phone_last4);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || "Something went wrong creating your account.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await verifySignupOtp(phone, otp);
      navigate("/onboarding/username");
    } catch (err: any) {
      setError(err.message || "Invalid verification code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row font-['Figtree',sans-serif] bg-[#eff0ec]">
      {/* LEFT SIDE - Brand */}
      <div className="hidden md:flex md:w-1/2 bg-[#3b82f6] border-r-4 border-[#1e2330] flex-col justify-between p-8 lg:p-12 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1e2330 2px, transparent 2px)', backgroundSize: '24px 24px' }}></div>
        
        <div className="relative z-10">
          <Link to="/">
            <img src={sociofyLogo} alt="Sociofy" className="h-8 brightness-0 invert" />
          </Link>
        </div>
        
        <div className="relative z-10 my-auto text-white">
          <h1 className="text-5xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.9] mb-6 text-[#1e2330] drop-shadow-[3px_3px_0px_white]">
            Create.<br/>Post.<br/>Automate.
          </h1>
          <p className="text-white text-lg font-bold max-w-sm leading-snug">
            Join thousands of creators putting their social growth on autopilot.
          </p>
        </div>
        
        <div className="relative z-10 flex gap-4 text-3xl text-[#1e2330] drop-shadow-[2px_2px_0px_white]">
          ✸ ✸
        </div>
      </div>

      {/* RIGHT SIDE - Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-8 relative overflow-y-auto">
        <div className="absolute top-6 left-6 md:hidden z-10">
          <Link to="/">
             <img src={sociofyLogo} alt="Sociofy" className="h-7" />
          </Link>
        </div>

        <div className="w-full max-w-sm pt-10 md:pt-0">
          <AnimatePresence mode="wait">
            {step === 'signup' ? (
              <motion.div
                key="signup-step"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.4, type: "spring", bounce: 0.2 }}
                className="bg-white rounded-[24px] p-6 md:p-8 border-[3px] border-[#1e2330] shadow-[6px_6px_0px_0px_#1e2330]"
              >
                <h2 className="text-2xl font-black text-[#1e2330] mb-1 uppercase tracking-tight">Sign Up</h2>
                <p className="text-[14px] text-gray-500 mb-6 font-medium">Free forever. No credit card needed.</p>

                {error && (
                  <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-xl text-sm font-bold">
                    {error}
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={signupWithGoogle}
                  className="w-full flex items-center justify-center gap-2.5 bg-[#eff0ec] border-2 border-[#1e2330] rounded-xl py-3 text-[14px] font-bold text-[#1e2330] hover:bg-[#e4e5e0] transition-colors shadow-[2px_2px_0px_0px_#1e2330] mb-5"
                >
                  <GoogleIcon /> Continue with Google
                </motion.button>

                <div className="flex items-center gap-3 mb-5">
                  <div className="flex-1 h-[2px] bg-gray-200" />
                  <span className="text-[12px] font-bold text-gray-400 uppercase tracking-widest">or</span>
                  <div className="flex-1 h-[2px] bg-gray-200" />
                </div>

                <form onSubmit={handleSignupSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[13px] font-bold text-[#1e2330] mb-1">Full Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" required
                      className="w-full bg-[#fdfdfc] rounded-xl px-4 py-2.5 text-[14px] outline-none border-2 border-[#1e2330] focus:ring-2 focus:ring-[#3b82f6]/50 transition-all font-medium text-[#1e2330] placeholder:text-gray-400" />
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-[#1e2330] mb-1">Email</label>
                    <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setShowExtended(true); }} onFocus={() => setShowExtended(true)} placeholder="hello@creator.com" required
                      className="w-full bg-[#fdfdfc] rounded-xl px-4 py-2.5 text-[14px] outline-none border-2 border-[#1e2330] focus:ring-2 focus:ring-[#3b82f6]/50 transition-all font-medium text-[#1e2330] placeholder:text-gray-400" />
                  </div>
                  
                  {showExtended && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-3.5 overflow-hidden">
                      <div>
                        <label className="block text-[13px] font-bold text-[#1e2330] mb-1">Phone Number (Required)</label>
                        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 000-0000" required
                          className="w-full bg-[#fdfdfc] rounded-xl px-4 py-2.5 text-[14px] outline-none border-2 border-[#1e2330] focus:ring-2 focus:ring-[#3b82f6]/50 transition-all font-medium text-[#1e2330] placeholder:text-gray-400" />
                      </div>
                      <div>
                        <label className="block text-[13px] font-bold text-[#1e2330] mb-1">Password</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required
                          className="w-full bg-[#fdfdfc] rounded-xl px-4 py-2.5 text-[14px] outline-none border-2 border-[#1e2330] focus:ring-2 focus:ring-[#3b82f6]/50 transition-all font-medium text-[#1e2330] placeholder:text-gray-400" />
                      </div>
                    </motion.div>
                  )}
                  
                  <div className="pt-2">
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} type="submit" disabled={loading}
                      className="w-full bg-[#b8f53b] text-[#1e2330] py-3.5 rounded-xl text-[15px] font-black uppercase tracking-wide disabled:opacity-60 flex items-center justify-center gap-2 hover:brightness-110 transition-all shadow-[4px_4px_0px_0px_#1e2330] border-2 border-[#1e2330]">
                      {loading ? (
                        <motion.svg animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                        </motion.svg>
                      ) : "Start for free →"}
                    </motion.button>
                  </div>
                </form>

                <p className="text-center text-[12px] text-gray-500 mt-5 font-medium">
                  By signing up you agree to our{" "}
                  <Link to="/terms" className="text-[#1e2330] underline hover:text-[#3b82f6] transition-colors">Terms</Link> &{" "}
                  <Link to="/privacy" className="text-[#1e2330] underline hover:text-[#3b82f6] transition-colors">Privacy</Link>
                </p>
                <p className="text-center text-[13px] text-gray-500 mt-3 font-medium">
                  Already have an account?{" "}
                  <Link to="/login" className="text-[#1e2330] font-bold hover:text-[#3b82f6] transition-colors decoration-2 underline underline-offset-4">Sign in</Link>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="otp-step"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.4, type: "spring", bounce: 0.2 }}
                className="bg-white rounded-[24px] p-6 md:p-8 border-[3px] border-[#1e2330] shadow-[6px_6px_0px_0px_#1e2330]"
              >
                <div 
                  className="w-10 h-10 rounded-full bg-[#eff0ec] border-2 border-[#1e2330] flex items-center justify-center mb-6 cursor-pointer hover:bg-[#e4e5e0] transition-colors"
                  onClick={() => setStep('signup')}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1e2330" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                </div>
                
                <h2 className="text-2xl font-black text-[#1e2330] mb-2 uppercase tracking-tight">Check Your Phone</h2>
                <p className="text-[14px] text-gray-600 mb-6 font-medium leading-relaxed">
                  We've sent a secure verification code to the number ending in <strong className="text-[#1e2330]">**{phoneLast4}</strong>.
                </p>

                {error && (
                  <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-xl text-sm font-bold">
                    {error}
                  </div>
                )}

                <form onSubmit={handleOtpSubmit} className="space-y-5">
                  <div>
                    <label className="block text-[13px] font-bold text-[#1e2330] mb-1.5">6-Digit Code</label>
                    <input 
                      type="text" 
                      value={otp} 
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} 
                      placeholder="000000" 
                      required
                      className="w-full bg-[#fdfdfc] rounded-xl px-4 py-4 text-center text-2xl tracking-[0.5em] outline-none border-2 border-[#1e2330] focus:ring-2 focus:ring-[#3b82f6]/50 transition-all font-black text-[#1e2330] placeholder:text-gray-300 placeholder:tracking-normal" 
                    />
                  </div>
                  
                  <motion.button 
                    whileHover={{ scale: 1.02 }} 
                    whileTap={{ scale: 0.97 }} 
                    type="submit" 
                    disabled={loading || otp.length < 6}
                    className="w-full bg-[#3b82f6] text-white py-3.5 rounded-xl text-[15px] font-black uppercase tracking-wide disabled:opacity-60 flex items-center justify-center gap-2 hover:bg-[#2563eb] transition-colors shadow-[4px_4px_0px_0px_#1e2330] border-2 border-[#1e2330]"
                  >
                    {loading ? (
                      <motion.svg animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                      </motion.svg>
                    ) : "Verify & Continue →"}
                  </motion.button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

