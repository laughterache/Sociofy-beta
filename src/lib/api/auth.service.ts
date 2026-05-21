import { api, setAuthToken } from './client';
import { supabase } from '../supabase';
import type {
  SignupEmailRequest, VerifyOtpRequest, LoginRequest,
  OtpSentResponse, AuthTokenResponse, User,
} from './types';

// ─── Mock Mode ─────────────────────────────────────────────

const USE_MOCK = !import.meta.env.VITE_API_URL && !import.meta.env.VITE_SUPABASE_URL;

const MOCK_USER: Pick<User, 'id' | 'name' | 'email' | 'plan_tier' | 'niche'> = {
  id: 'usr_mock_001',
  name: 'Alex Rivera',
  email: 'alex@sociofy.bio',
  plan_tier: 'pro',
  niche: 'Tech & Lifestyle',
};

function mockDelay(ms = 800): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Auth Service ──────────────────────────────────────────

export const authService = {

  // ── Google OAuth ───────────────────────────────────────
  async signupWithGoogle(): Promise<void> {
    if (USE_MOCK) {
      const mockToken = `mock_jwt_${Date.now()}`;
      setAuthToken(mockToken);
      localStorage.setItem('sociofy_user', JSON.stringify(MOCK_USER));
      window.location.href = '/onboarding/username';
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`
      }
    });
    if (error) throw error;
  },

  // ── Email Signup ───────────────────────────────────────
  async signupWithEmail(data: SignupEmailRequest): Promise<OtpSentResponse> {
    if (USE_MOCK) {
      await mockDelay(1200);
      return { message: 'OTP sent', phone_last4: data.phone_number.slice(-4) };
    }
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.name,
          phone_number: data.phone_number,
        }
      }
    });
    if (error) throw error;
    // Note: Supabase sends an email confirmation link by default, or an OTP.
    return { message: 'Verification code sent', phone_last4: data.phone_number.slice(-4) };
  },

  // ── Verify Signup OTP ─────────────────────────────────
  async verifySignupOtp(data: VerifyOtpRequest): Promise<AuthTokenResponse> {
    if (USE_MOCK) {
      await mockDelay(1000);
      const token = `mock_jwt_${Date.now()}`;
      setAuthToken(token);
      localStorage.setItem('sociofy_user', JSON.stringify(MOCK_USER));
      return {
        user: MOCK_USER,
        token,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };
    }
    // We assume the stored email was saved in some state, but VerifyOtpRequest only has phone and code.
    // If we are strictly verifying phone OTP with Supabase:
    const { data: sessionData, error } = await supabase.auth.verifyOtp({
      phone: data.phone_number,
      token: data.otp,
      type: 'sms',
    });
    
    // Fallback if we actually intended to verify email:
    // This requires passing email to this function, which isn't in VerifyOtpRequest currently.
    // Assuming UI handles passing it as phone_number field for now, or the user clicks a magic link.
    if (error) throw error;
    
    setAuthToken(sessionData.session?.access_token || null);
    return {
      user: {
        id: sessionData.user?.id || '',
        name: sessionData.user?.user_metadata.full_name || '',
        email: sessionData.user?.email || '',
        plan_tier: 'free',
        niche: ''
      },
      token: sessionData.session?.access_token || '',
      expires_at: new Date((sessionData.session?.expires_at || 0) * 1000).toISOString(),
    };
  },

  // ── Resend OTP ────────────────────────────────────────
  async resendOtp(phoneNumber: string): Promise<OtpSentResponse> {
    if (USE_MOCK) {
      await mockDelay(600);
      return { message: 'OTP resent', phone_last4: phoneNumber.slice(-4) };
    }
    // We would need the email/phone to resend. Assuming phone here:
    const { error } = await supabase.auth.signInWithOtp({ phone: phoneNumber });
    if (error) throw error;
    return { message: 'OTP resent', phone_last4: phoneNumber.slice(-4) };
  },

  // ── Login ─────────────────────────────────────────────
  async login(data: LoginRequest): Promise<OtpSentResponse | AuthTokenResponse> {
    if (USE_MOCK) {
      await mockDelay(1000);
      const isGoogleUser = data.email.includes('google');
      if (isGoogleUser) {
        const token = `mock_jwt_${Date.now()}`;
        setAuthToken(token);
        localStorage.setItem('sociofy_user', JSON.stringify(MOCK_USER));
        return {
          user: MOCK_USER, token, expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        } as AuthTokenResponse;
      }
      return { message: 'OTP sent to your registered number', phone_last4: '1234', user_id: 'usr_mock_001' };
    }
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });
    if (error) throw error;
    
    setAuthToken(authData.session?.access_token || null);
    return {
      user: {
        id: authData.user?.id || '',
        name: authData.user?.user_metadata.full_name || '',
        email: authData.user?.email || '',
        plan_tier: 'free',
        niche: ''
      },
      token: authData.session?.access_token || '',
      expires_at: new Date((authData.session?.expires_at || 0) * 1000).toISOString(),
    } as AuthTokenResponse;
  },

  // ── Verify Login OTP (if passwordless) ─────────────────
  async verifyLoginOtp(userId: string, otp: string): Promise<AuthTokenResponse> {
    if (USE_MOCK) {
      await mockDelay(800);
      const token = `mock_jwt_${Date.now()}`;
      setAuthToken(token);
      localStorage.setItem('sociofy_user', JSON.stringify(MOCK_USER));
      return {
        user: MOCK_USER, token, expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };
    }
    throw new Error('OTP login not fully implemented in non-mock flow unless using phone login');
  },

  // ── Logout ────────────────────────────────────────────
  async logout(): Promise<void> {
    if (!USE_MOCK) {
      await supabase.auth.signOut();
    }
    setAuthToken(null);
    localStorage.setItem('sociofy_user', ''); // clear
  },

  // ── Logout All Devices ────────────────────────────────
  async logoutAll(): Promise<void> {
    if (!USE_MOCK) {
      await supabase.auth.signOut({ scope: 'global' });
    }
    setAuthToken(null);
    localStorage.setItem('sociofy_user', '');
  },

  // ── Token Refresh ─────────────────────────────────────
  async refreshToken(): Promise<AuthTokenResponse | null> {
    if (USE_MOCK) {
      const token = `mock_jwt_${Date.now()}`;
      setAuthToken(token);
      return {
        user: MOCK_USER, token, expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };
    }
    const { data, error } = await supabase.auth.refreshSession();
    if (error || !data.session) return null;
    
    setAuthToken(data.session.access_token);
    return {
      user: {
        id: data.user?.id || '',
        name: data.user?.user_metadata.full_name || '',
        email: data.user?.email || '',
        plan_tier: 'free',
        niche: ''
      },
      token: data.session.access_token,
      expires_at: new Date(data.session.expires_at! * 1000).toISOString(),
    };
  },

  // ── Get Current User ──────────────────────────────────
  async getCurrentUser(): Promise<Pick<User, 'id' | 'name' | 'email' | 'plan_tier' | 'niche'> | null> {
    if (USE_MOCK) {
      try {
        const stored = localStorage.getItem('sociofy_user');
        return stored ? JSON.parse(stored) : null;
      } catch { return null; }
    }
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;
    
    return {
      id: user.id,
      name: user.user_metadata.full_name || 'Creator',
      email: user.email || '',
      plan_tier: 'free',
      niche: user.user_metadata.niche || '',
    };
  },

  // ── Get Active Sessions ─────────────────────────────────
  async getSessions(): Promise<Array<{ id: string; device: string; type: string; location: string; loginAt: string; active: boolean }>> {
    if (USE_MOCK) {
      return [
        { id: "s1", device: "MacBook Pro — Chrome", type: "desktop", location: "US", loginAt: new Date().toISOString(), active: true },
      ];
    }
    // Fetch from Supabase auth sessions
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session) return [];
    
    return [{
      id: session.user?.id || 'current',
      device: navigator?.userAgent?.slice(0, 50) || 'Unknown',
      type: 'desktop',
      location: 'US',
      loginAt: new Date(session.expires_at ? session.expires_at * 1000 : Date.now()).toISOString(),
      active: true,
    }];
  },
};
