import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Shield,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { usePlatform } from '../../context/PlatformContext';
import { validatePassword, validateSrmEmail } from '../../utils/validation';

const ROLE_OPTIONS = [
  {
    key: 'student',
    label: 'Student',
    icon: GraduationCap,
    portalHeading: 'Student Sign In',
    portalDescription:
      'Access your practice sessions, activity sheets, and personal progress tracking.',
    emailPlaceholder: 'regno@srmist.edu.in',
    redirectTo: '/student',
  },
  {
    key: 'faculty',
    label: 'Faculty',
    icon: BookOpen,
    portalHeading: 'Faculty Sign In',
    portalDescription:
      'Manage practice activities, question banks, learning resources, and class analytics.',
    emailPlaceholder: 'faculty.name@srmist.edu.in',
    redirectTo: '/faculty',
  },
  {
    key: 'admin',
    label: 'Admin',
    icon: Shield,
    portalHeading: 'Admin Sign In',
    portalDescription:
      'Oversee registered users, academic subjects, content moderation, and system policies.',
    emailPlaceholder: 'admin@srmist.edu.in',
    redirectTo: '/admin',
  },
];

const DEMO_EMAILS = {
  student: 'student@srmist.edu.in',
  faculty: 'faculty@srmist.edu.in',
  admin: 'admin@srmist.edu.in',
};

export function LoginPage({ defaultRole = 'student' }) {
  const [role, setRole] = useState(defaultRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusFeedback, setStatusFeedback] = useState('');

  // Forgot password modal view inside the centered auth card
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetFeedback, setResetFeedback] = useState('');
  const [resetError, setResetError] = useState('');

  const { signIn, currentUser } = usePlatform();
  const navigate = useNavigate();

  useEffect(() => {
    setRole(defaultRole);
    setErrorMsg('');
    setStatusFeedback('');
  }, [defaultRole]);

  useEffect(() => {
    if (currentUser) {
      const target =
        ROLE_OPTIONS.find((r) => r.key === currentUser.role)?.redirectTo || '/student';
      navigate(target, { replace: true });
    }
  }, [currentUser, navigate]);

  const activeRole = ROLE_OPTIONS.find((r) => r.key === role) || ROLE_OPTIONS[0];

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setErrorMsg('');
    setStatusFeedback('');
    navigate(`/login/${nextRole}`, { replace: true });
  };

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusFeedback('');

    const emailCheck = validateSrmEmail(email);
    if (!emailCheck.valid) {
      setErrorMsg(emailCheck.message);
      return;
    }

    const passCheck = validatePassword(password);
    if (!passCheck.valid) {
      setErrorMsg(passCheck.message);
      return;
    }

    const result = signIn({
      email: emailCheck.normalized,
      password,
      role,
      rememberMe,
    });

    if (result.authenticated) {
      navigate(activeRole.redirectTo, { replace: true });
      return;
    }

    setStatusFeedback(result.message);
  };

  const handleDemoLogin = (targetRole = role) => {
    setErrorMsg('');
    setStatusFeedback('');
    const demoEmail = DEMO_EMAILS[targetRole] || DEMO_EMAILS.student;
    const result = signIn({
      email: demoEmail,
      password: 'demo-password',
      role: targetRole,
      rememberMe: true,
    });
    if (result.authenticated) {
      const target =
        ROLE_OPTIONS.find((r) => r.key === targetRole)?.redirectTo || '/student';
      navigate(target, { replace: true });
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setResetError('');
    setResetFeedback('');

    const check = validateSrmEmail(resetEmail);
    if (!check.valid) {
      setResetError(check.message);
      return;
    }

    setResetFeedback(
      `Password reset validation passed for ${check.normalized}. Backend email recovery will be enabled when API services are connected.`
    );
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F7F8FA] flex items-center justify-center p-4 sm:p-6">
      {/* Neutral dimmed overlay behind the login modal (no background image) */}
      <div
        className="pointer-events-none fixed inset-0 bg-[#14283F]/35"
        aria-hidden="true"
      />

      {/* Centered Login Modal */}
      <main
        className="relative z-10 w-full max-w-[460px] rounded-lg border border-[#E5E9EF] bg-white p-6 shadow-lg sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="circuitprep-login-title"
      >
        <div className="flex items-center justify-between border-b border-[#E5E9EF] pb-4">
          <BrandLogo subtitle="Learn. Practice. Master." />
          <span className="rounded border border-[#E5E9EF] bg-[#F7F8FA] px-2 py-0.5 font-mono text-[11px] font-medium text-[#687586]">
            @srmist.edu.in
          </span>
        </div>

        {!forgotMode ? (
          <>
            <div className="mt-5">
              <h1
                id="circuitprep-login-title"
                className="text-xl font-semibold tracking-tight text-[#14283F]"
              >
                Welcome to CircuitPrep
              </h1>
              <p className="mt-1 text-xs text-[#687586]">
                Sign in to access your learning and practice workspace.
              </p>
            </div>

            {/* Role Selection */}
            <div className="mt-5">
              <span className="block text-xs font-medium text-[#14283F] mb-2">
                Select Portal Role
              </span>
              <div
                className="grid grid-cols-3 gap-2"
                role="tablist"
                aria-label="Portal Role Selection"
              >
                {ROLE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = role === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => handleRoleChange(opt.key)}
                      className={`flex flex-col items-center justify-center gap-1.5 rounded-md border px-2.5 py-2.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16866A] ${
                        selected
                          ? 'border-[#16866A] bg-[#EEF7F4] text-[#14283F]'
                          : 'border-[#E5E9EF] bg-[#F7F8FA] text-[#687586] hover:border-[#14283F]/30 hover:text-[#14283F]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${selected ? 'text-[#16866A]' : 'text-[#687586]'}`}
                        strokeWidth={1.8}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Role Context */}
            <div className="mt-4 rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-3.5 py-2.5">
              <div className="text-xs font-semibold text-[#14283F]">
                {activeRole.portalHeading}
              </div>
              <p className="mt-0.5 text-[11px] text-[#687586] leading-relaxed">
                {activeRole.portalDescription}
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-md border border-[#14283F]/20 bg-[#F7F8FA] px-3 py-2.5 text-xs text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                <span>{errorMsg}</span>
              </div>
            )}

            {statusFeedback && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2 rounded-md border border-[#16866A]/35 bg-[#EEF7F4] px-3 py-2.5 text-xs text-[#14283F]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16866A]" />
                <span>{statusFeedback}</span>
              </div>
            )}

            <form onSubmit={handleSignInSubmit} noValidate className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-[#14283F]"
                >
                  Official SRM Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687586]" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg('');
                      if (statusFeedback) setStatusFeedback('');
                    }}
                    placeholder={activeRole.emailPlaceholder}
                    className="w-full rounded-md border border-[#E5E9EF] bg-white py-2.5 pl-9 pr-3 text-sm text-[#14283F] placeholder:text-[#687586]/60 focus:border-[#16866A] focus:outline-none focus:ring-2 focus:ring-[#16866A]/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-[#14283F]"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687586]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                      if (statusFeedback) setStatusFeedback('');
                    }}
                    placeholder="Enter your password"
                    className="w-full rounded-md border border-[#E5E9EF] bg-white py-2.5 pl-9 pr-10 text-sm text-[#14283F] placeholder:text-[#687586]/60 focus:border-[#16866A] focus:outline-none focus:ring-2 focus:ring-[#16866A]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#687586] hover:text-[#14283F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16866A]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[#14283F] select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#E5E9EF] accent-[#16866A]"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setResetEmail(email);
                    setResetError('');
                    setResetFeedback('');
                  }}
                  className="font-medium text-[#16866A] hover:text-[#126D56] focus:outline-none focus-visible:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                className="w-full rounded-md bg-[#16866A] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#126D56] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14283F] focus-visible:ring-offset-2"
              >
                Sign In as {activeRole.label}
              </button>
            </form>

            {/* Quick Demo Access for Portal Inspection */}
            <div className="mt-5 border-t border-[#E5E9EF] pt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-[#687586]">
                  Quick Demo Preview
                </span>
                <span className="font-mono text-[11px] text-[#687586]">
                  {DEMO_EMAILS[role]}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {ROLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleDemoLogin(opt.key)}
                    className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1.5 text-[11px] font-medium text-[#14283F] transition-colors hover:border-[#16866A] hover:bg-[#EEF7F4] hover:text-[#16866A]"
                  >
                    Demo {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* Forgot Password Modal View */
          <div className="mt-5 space-y-4">
            <button
              type="button"
              onClick={() => setForgotMode(false)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#687586] hover:text-[#14283F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </button>

            <div>
              <h1 className="text-lg font-semibold text-[#14283F]">Reset University Password</h1>
              <p className="mt-1 text-xs text-[#687586]">
                Enter your official SRM email address to initiate password recovery once
                backend mail services are connected.
              </p>
            </div>

            {resetError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#14283F]/20 bg-[#F7F8FA] px-3 py-2.5 text-xs text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{resetError}</span>
              </div>
            )}

            {resetFeedback && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-md border border-[#16866A]/35 bg-[#EEF7F4] px-3 py-2.5 text-xs text-[#14283F]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16866A]" />
                <span>{resetFeedback}</span>
              </div>
            )}

            <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-xs font-medium text-[#14283F]"
                >
                  Official SRM Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => {
                    setResetEmail(e.target.value);
                    setResetError('');
                    setResetFeedback('');
                  }}
                  placeholder={activeRole.emailPlaceholder}
                  className="mt-1.5 w-full rounded-md border border-[#E5E9EF] bg-white px-3 py-2.5 text-sm text-[#14283F] focus:border-[#16866A] focus:outline-none focus:ring-2 focus:ring-[#16866A]/20"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-md bg-[#16866A] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#126D56]"
              >
                Request Password Reset
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
