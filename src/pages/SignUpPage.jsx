import React, { useState } from 'react';
import HouseIllustration from '../components/HouseIllustration';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, AlertCircle, CheckCircle2, User, Building } from 'lucide-react';

export default function SignUpPage({ onNavigate }) {
  const { register, quickLoginAsDemo, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('renter'); // 'renter' or 'owner'
  const [termsAgreed, setTermsAgreed] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim()) {
      setError('Please provide your full name.');
      return;
    }
    if (!email.trim()) {
      setError('Please provide your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (!termsAgreed) {
      setError('You must agree to the Terms of Service to register.');
      return;
    }

    const res = await register(name, email, password, role);
    if (res.success) {
      setSuccess('Account created successfully in local database! Redirecting...');
      setTimeout(() => {
        onNavigate('home');
      }, 900);
    } else {
      setError(res.error || 'Registration failed. Try a different email.');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#C8F7F5] via-[#94E7EC] to-[#63D5DD] flex flex-col justify-center py-10 px-4 sm:px-6">
      
      {/* Decorative Background Elements from 06.2_Sign_up.svg */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-white/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-white/25 rounded-full blur-3xl pointer-events-none" />

      {/* House Illustration background elements */}
      <div className="hidden lg:block absolute left-8 bottom-12 w-80 opacity-40 pointer-events-none">
        <HouseIllustration className="w-full h-auto drop-shadow-lg" />
      </div>
      <div className="hidden lg:block absolute right-8 bottom-16 w-72 opacity-35 pointer-events-none">
        <HouseIllustration className="w-full h-auto drop-shadow-md" />
      </div>

      {/* Card matching 06.2_Sign_up.svg */}
      <div className="relative z-10 w-full max-w-[510px] mx-auto bg-white rounded-[28px] p-8 sm:p-10 shadow-2xl shadow-[#073F49]/15 border border-white/60">
        
        {/* Header */}
        <div className="text-center space-y-1 mb-6">
          <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#073F46] tracking-tight">
            Create an account
          </h1>
          <p className="text-[13px] text-[#66838A]">
            Join BasaMatch to find or list your perfect home
          </p>
        </div>

        {/* Google Continue button */}
        <button
          type="button"
          onClick={async () => {
            setError('');
            const res = await quickLoginAsDemo(role);
            if (res.success) {
              setSuccess(`Signed in as demo ${role}! Redirecting...`);
              setTimeout(() => onNavigate('home'), 700);
            } else {
              setError(res.error || 'Demo sign in failed.');
            }
          }}
          className="w-full h-13 py-3 bg-white border border-[#D8E9EC] hover:border-[#0B8996] hover:bg-[#F9FFFF] rounded-xl flex items-center justify-center gap-3 text-[14px] font-bold text-[#164E63] transition-all shadow-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* Divider */}
        <div className="relative my-5 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#D8E9EC]" />
          </div>
          <span className="relative bg-white px-3 text-[11px] text-[#8AA1A6] uppercase tracking-wider font-semibold">
            or sign up with email
          </span>
        </div>

        {/* Feedback messages */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-[#0B8996]" />
            <span>{success}</span>
          </div>
        )}

        {/* Sign Up Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          
          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-[12px] font-bold text-[#164E63] block">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tanvir Ahmed"
              className="w-full h-12 bg-[#F7FCFD] border border-[#CDE4E7] focus:border-[#087F89] focus:ring-2 focus:ring-[#087F89]/20 rounded-xl px-4 text-[14px] text-[#073F49] placeholder:text-[#9AAEB2] focus:outline-none transition-all"
              required
            />
          </div>

          {/* Email Address */}
          <div className="space-y-1">
            <label className="text-[12px] font-bold text-[#164E63] block">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-12 bg-[#F7FCFD] border border-[#CDE4E7] focus:border-[#087F89] focus:ring-2 focus:ring-[#087F89]/20 rounded-xl px-4 text-[14px] text-[#073F49] placeholder:text-[#9AAEB2] focus:outline-none transition-all"
              required
            />
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-[12px] font-bold text-[#164E63] block">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full h-12 bg-[#F7FCFD] border border-[#CDE4E7] focus:border-[#087F89] focus:ring-2 focus:ring-[#087F89]/20 rounded-xl pl-4 pr-11 text-[14px] text-[#073F49] placeholder:text-[#9AAEB2] focus:outline-none transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9AAEB2] hover:text-[#087F89]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-[#8AA1A6]">
              Must be at least 6 characters
            </p>
          </div>

          {/* Role Selection matching 06.2_Sign_up.svg */}
          <div className="space-y-1.5 pt-1">
            <label className="text-[12px] font-bold text-[#164E63] block">
              I am a:
            </label>
            <div className="grid grid-cols-2 gap-3">
              {/* Renter Role Card */}
              <button
                type="button"
                onClick={() => setRole('renter')}
                className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  role === 'renter'
                    ? 'bg-[#E6FAFA] border-[#087F89] ring-1 ring-[#087F89]'
                    : 'bg-[#F7FCFD] border-[#CDE4E7] hover:border-[#087F89]'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  role === 'renter' ? 'border-[#087F89] bg-[#087F89]' : 'border-[#8AA1A6]'
                }`}>
                  {role === 'renter' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
                <div>
                  <div className={`text-[13px] font-bold ${role === 'renter' ? 'text-[#075E67]' : 'text-[#66838A]'}`}>
                    Tenant / Renter
                  </div>
                  <div className="text-[10px] text-[#8AA1A6]">Looking for a home</div>
                </div>
              </button>

              {/* Owner Role Card */}
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  role === 'owner'
                    ? 'bg-[#E6FAFA] border-[#087F89] ring-1 ring-[#087F89]'
                    : 'bg-[#F7FCFD] border-[#CDE4E7] hover:border-[#087F89]'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  role === 'owner' ? 'border-[#087F89] bg-[#087F89]' : 'border-[#8AA1A6]'
                }`}>
                  {role === 'owner' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
                <div>
                  <div className={`text-[13px] font-bold ${role === 'owner' ? 'text-[#075E67]' : 'text-[#66838A]'}`}>
                    Property Owner
                  </div>
                  <div className="text-[10px] text-[#8AA1A6]">List & rent properties</div>
                </div>
              </button>
            </div>
          </div>

          {/* Terms checkbox */}
          <div className="pt-2">
            <label className="flex items-start gap-2 text-[11px] text-[#66838A] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={termsAgreed}
                onChange={(e) => setTermsAgreed(e.target.checked)}
                className="mt-0.5 w-3.5 h-3.5 rounded text-[#087F89] focus:ring-[#087F89] accent-[#087F89]"
              />
              <span>
                By creating an account, you agree to our{' '}
                <a href="#terms" onClick={(e) => { e.preventDefault(); alert('Terms of Service modal'); }} className="text-[#087F89] font-bold hover:underline">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#privacy" onClick={(e) => { e.preventDefault(); alert('Privacy Policy modal'); }} className="text-[#087F89] font-bold hover:underline">
                  Privacy Policy
                </a>.
              </span>
            </label>
          </div>

          {/* Submit Button matching 06.2_Sign_up.svg */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-13 py-3.5 bg-[#087F89] hover:bg-[#075E67] active:scale-98 text-white text-[14px] font-bold rounded-full shadow-lg shadow-[#087F89]/25 transition-all mt-4 flex items-center justify-center"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        {/* Footer Link to Sign In */}
        <div className="text-center mt-6 pt-4 border-t border-[#F0F7F8]">
          <p className="text-[13px] text-[#66838A]">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => onNavigate('sign-in')}
              className="text-[#087F89] font-bold hover:underline ml-1"
            >
              Sign In
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}

