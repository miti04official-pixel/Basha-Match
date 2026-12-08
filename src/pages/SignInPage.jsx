import React, { useState } from 'react';
import HouseIllustration from '../components/HouseIllustration';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function SignInPage({ onNavigate }) {
  const { login, quickLoginAsDemo, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      setSuccess('Signed in successfully! Redirecting...');
      setTimeout(() => {
        onNavigate('home');
      }, 800);
    } else {
      setError(res.error || 'Invalid credentials. Please try again.');
    }
  };

  const handleDemoSignIn = async (role) => {
    setError('');
    const res = await quickLoginAsDemo(role);
    if (res.success) {
      setSuccess(`Signed in as demo ${role}!`);
      setTimeout(() => {
        onNavigate('home');
      }, 700);
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#C8F7F5] via-[#94E7EC] to-[#63D5DD] flex flex-col justify-center py-12 px-4 sm:px-6">
      
      {/* Decorative Background Elements from 06_sign_in.svg */}
      <div className="absolute top-20 left-10 w-96 h-96 bg-white/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 right-10 w-96 h-96 bg-white/20 rounded-full blur-3xl pointer-events-none" />

      {/* House Illustration on Left Background (opacity 0.45) */}
      <div className="hidden lg:block absolute left-8 bottom-12 w-80 opacity-40 pointer-events-none transform -rotate-1">
        <HouseIllustration className="w-full h-auto drop-shadow-lg" />
      </div>

      {/* House Illustration on Right Background (opacity 0.35) */}
      <div className="hidden lg:block absolute right-8 bottom-16 w-72 opacity-35 pointer-events-none transform scale-90 rotate-2">
        <HouseIllustration className="w-full h-auto drop-shadow-md" />
      </div>

      {/* Main Sign In Card matching 06_sign_in.svg (Width 540px, rx 28, filter sh) */}
      <div className="relative z-10 w-full max-w-[540px] mx-auto bg-white rounded-[28px] p-8 sm:p-12 shadow-2xl shadow-[#073F49]/15 border border-white/60">
        
        {/* Header */}
        <div className="text-center space-y-1.5 mb-8">
          <h1 className="text-3xl sm:text-[34px] font-extrabold text-[#073F49] tracking-tight">
            Welcome back
          </h1>
          <p className="text-[14px] text-[#5E8992]">
            Sign in to continue to BasaMatch.
          </p>
        </div>

        {/* Continue with Google button */}
        <button
          type="button"
          onClick={() => handleDemoSignIn('renter')}
          className="w-full h-14 bg-white border border-[#CBE7E9] hover:border-[#0B8996] hover:bg-[#F9FFFF] rounded-xl flex items-center justify-center gap-3 text-[14px] font-bold text-[#073F49] transition-all shadow-sm"
        >
          {/* Google 'G' icon */}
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
        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#D9EEEE]" />
          </div>
          <span className="relative bg-white px-3 text-[12px] text-[#A4BFC2] uppercase tracking-wider font-semibold">
            or sign in with email
          </span>
        </div>

        {/* Error / Success Notifications */}
        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-4 p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-[#0B8996]" />
            <span>{success}</span>
          </div>
        )}

        {/* Form Fields matching 06_sign_in.svg */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-[12px] font-bold text-[#073F49] block">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-[52px] bg-[#F9FFFF] border border-[#CBE7E9] focus:border-[#0B8996] focus:ring-2 focus:ring-[#0B8996]/20 rounded-xl px-4 text-[14px] text-[#073F49] placeholder:text-[#9AB5B9] focus:outline-none transition-all"
              required
            />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-bold text-[#073F49] block">
                Password
              </label>
              <button
                type="button"
                onClick={() => alert('Password reset link has been simulated. Check your registered email.')}
                className="text-[12px] font-bold text-[#0B8996] hover:underline"
              >
                Forgot password?
              </button>
            </div>
            
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-[52px] bg-[#F9FFFF] border border-[#CBE7E9] focus:border-[#0B8996] focus:ring-2 focus:ring-[#0B8996]/20 rounded-xl pl-4 pr-11 text-[14px] text-[#073F49] placeholder:text-[#9AB5B9] focus:outline-none transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9AB5B9] hover:text-[#0B8996]"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Sign In Solid Button (width 420, height 54, rx 27, fill #0B8996) */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-[54px] bg-[#0B8996] hover:bg-[#08737E] active:scale-98 text-white text-[14px] font-bold rounded-full shadow-lg shadow-[#0B8996]/25 transition-all mt-4 flex items-center justify-center"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Credentials Assistant */}
        <div className="mt-5 p-3 rounded-xl bg-[#F4FFFF] border border-[#CBE7E9] text-[12px] text-[#5E8992] flex items-center justify-between">
          <span>Quick fill:</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('demo@basamatch.com');
                setPassword('password123');
              }}
              className="text-[#0B8996] font-bold underline"
            >
              Demo Tenant
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                setEmail('owner@basamatch.com');
                setPassword('password123');
              }}
              className="text-[#0B8996] font-bold underline"
            >
              Demo Owner
            </button>
          </div>
        </div>

        {/* Sign Up Link Section matching 06_sign_in.svg */}
        <div className="text-center mt-7 space-y-3">
          <p className="text-[13px] text-[#5E8992]">New to BasaMatch?</p>
          <button
            type="button"
            onClick={() => onNavigate('sign-up')}
            className="w-60 h-12 rounded-full border-2 border-[#0B8996] text-[#0B8996] hover:bg-[#0B8996] hover:text-white text-[14px] font-bold transition-all mx-auto block shadow-sm"
          >
            Create an account
          </button>
        </div>

        {/* Footer Policy Text */}
        <p className="text-center text-[12px] text-[#5E8992] mt-8">
          Terms of Service • Privacy Policy
        </p>

      </div>
    </div>
  );
}

