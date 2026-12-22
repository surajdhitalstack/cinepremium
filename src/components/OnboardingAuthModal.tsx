import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Mail, Eye, EyeOff, Film, ArrowRight, Shield, AlertTriangle } from 'lucide-react';

interface OnboardingAuthModalProps {
  onSignIn: (user: { name: string; email: string; isAdmin?: boolean }) => void;
  onLater: () => void;
}

export default function OnboardingAuthModal({ onSignIn, onLater }: OnboardingAuthModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSignMode, setIsSignMode] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError('Please enter your email address or admin ID.');
      return;
    }

    if (isSignMode && !password) {
      setError('Please enter your security password.');
      return;
    }

    if (!isSignMode) {
      if (!name) {
        setError('Please enter your full name.');
        return;
      }
      if (cleanEmail.includes('@') === false) {
        setError('Please enter a valid email address.');
        return;
      }
    }

    try {
      if (isSignMode) {
        // Login (admin credentials verified securely on the server)
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Login failed');
          return;
        }
        localStorage.setItem('cinepremium_token', data.token);
        onSignIn(data.user);
      } else {
        // Register
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name.trim(), email: cleanEmail, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Registration failed');
          return;
        }
        localStorage.setItem('cinepremium_token', data.token);
        onSignIn(data.user);
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="brutalist-card-lg max-w-md w-full p-6 sm:p-8 space-y-6 relative overflow-hidden"
        id="onboarding-auth-modal-card"
      >
        {/* Header Section */}
        <div className="text-center space-y-2 border-b-4 border-black pb-4">
          <div className="mx-auto h-12 w-12 bg-black text-[#FFE600] border-3 border-black flex items-center justify-center shadow-[4px_4px_0_var(--shadow-color)]">
            <Film className="h-6 w-6 stroke-[2.5px]" />
          </div>

          <div className="space-y-0.5">
            <span className="bg-[#FFE600] text-black border-2 border-black px-2 py-0.5 font-mono text-[9px] font-black uppercase inline-block">
              BOX-OFFICE ACCESS
            </span>
            <h2 className="text-2xl font-black uppercase text-black font-display tracking-tight leading-none pt-1">
              CINE<span className="bg-[#FFE600] px-1 border-2 border-black ml-1">PREMIUM</span>
            </h2>
          </div>

          <p className="text-xs font-mono font-bold text-neutral-600">
            Sign in to unlock instant seat reservation, ledger receipts, and digital mobile access tokens.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs font-bold text-black" id="auth-login-form">
          {error && (
            <div className="border-3 border-black bg-[#FF0000] text-white p-3 font-mono text-xs font-black flex items-center gap-2 shadow-[4px_4px_0_var(--shadow-color)]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Full Name for signup */}
          {!isSignMode && (
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-black block">
                FULL NAME *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Samir Shrestha"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                className="w-full brutalist-input"
              />
            </div>
          )}

          {/* Email or Admin ID */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-black block">
              EMAIL ADDRESS OR ADMIN ID *
            </label>
            <div className="flex items-center">
              <input
                type="text"
                inputMode="email"
                autoCapitalize="none"
                required
                placeholder="samir@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className="w-full brutalist-input"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-black block">
              PASSWORD *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="w-full brutalist-input pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-black cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2 space-y-3">
            <button
              type="submit"
              className="w-full brutalist-btn brutalist-btn-yellow py-3.5 px-4 text-xs font-black shadow-[5px_5px_0_var(--shadow-color)] gap-2"
            >
              <span>{isSignMode ? 'AUTHENTICATE & ENTER' : 'CREATE ACCOUNT & SIGN IN'}</span>
              <ArrowRight className="h-4 w-4 stroke-[3px]" />
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setIsSignMode(!isSignMode);
                  setError('');
                }}
                className="text-[11px] font-mono font-black uppercase text-neutral-700 hover:text-black underline cursor-pointer"
              >
                {isSignMode ? "NEW USER? REGISTER ACCOUNT HERE" : "ALREADY REGISTERED? LOG IN"}
              </button>
            </div>
          </div>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-2 font-mono text-[10px] font-black uppercase text-neutral-400">
          <div className="flex-1 border-t-2 border-black" />
          <span>OR</span>
          <div className="flex-1 border-t-2 border-black" />
        </div>

        {/* Guest Access Button */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={onLater}
            className="w-full brutalist-btn brutalist-btn-white py-3 px-4 text-xs font-black"
          >
            CONTINUE AS GUEST
          </button>

          <div className="flex items-center justify-center gap-1.5 text-neutral-600 font-mono text-[9px] font-black uppercase">
            <Shield className="h-3.5 w-3.5 text-black" />
            <span>256-BIT ENCRYPTION ACTIVE</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
