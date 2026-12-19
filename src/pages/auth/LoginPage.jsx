import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  UserCog,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { usePlatform } from '../../context/PlatformContext';
import { validatePassword, validateSrmEmail } from '../../utils/validation';
import srmCampusBackdrop from '../../assets/images/srm-campus-lake.jpg';

const ROLE_OPTIONS = [
  {
    key: 'student',
    label: 'Student',
    icon: GraduationCap,
    heading: 'Student Sign In',
    description:
      'Access practice sessions S4–S5, S9–S10, and S14–S15, numerical problems, and formula references.',
    placeholder: 'regno@srmist.edu.in',
    redirectTo: '/student',
  },
  {
    key: 'faculty',
    label: 'Faculty',
    icon: BookOpen,
    heading: 'Faculty Sign In',
    description:
      'Author questions, publish practice activities, upload study PDFs, and manage assessments.',
    placeholder: 'faculty.name@srmist.edu.in',
    redirectTo: '/faculty',
  },
  {
    key: 'admin',
    label: 'Admin',
    icon: UserCog,
    heading: 'Administrator Sign In',
    description:
      'Manage university user accounts, subject catalogs, role permissions, and platform policies.',
    placeholder: 'admin@srmist.edu.in',
    redirectTo: '/admin',
  },
];

export function LoginPage({ defaultRole = 'student' }) {
  const [role, setRole] = useState(defaultRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [apiNotice, setApiNotice] = useState('');

  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetNotice, setResetNotice] = useState('');

  const { signIn, activeRole, enterWorkspacePreview } = usePlatform();
  const navigate = useNavigate();

  useEffect(() => {
    setRole(defaultRole);
    setErrorMsg('');
    setApiNotice('');
  }, [defaultRole]);

  useEffect(() => {
    if (activeRole) {
      const target =
        ROLE_OPTIONS.find((r) => r.key === activeRole)?.redirectTo || '/student';
      navigate(target, { replace: true });
    }
  }, [activeRole, navigate]);

  const currentRole = ROLE_OPTIONS.find((r) => r.key === role) || ROLE_OPTIONS[0];

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setErrorMsg('');
    setApiNotice('');
    navigate(`/login/${nextRole}`, { replace: true });
  };

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setApiNotice('');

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

    const result = await signIn({
      email: emailCheck.normalized,
      password,
      role,
      rememberMe,
    });

    if (result?.authenticated) {
      navigate(currentRole.redirectTo, { replace: true });
      return;
    }

    setErrorMsg(result?.message || 'Sign in failed.');
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setResetError('');
    setResetNotice('');

    const check = validateSrmEmail(resetEmail);
    if (!check.valid) {
      setResetError(check.message);
      return;
    }

    setResetNotice(
      `Recovery request validated for ${check.normalized}. Connect the backend mail service to send reset instructions.`
    );
  };

  const handlePreviewPortal = (targetRole) => {
    enterWorkspacePreview(targetRole);
    const dest = ROLE_OPTIONS.find((r) => r.key === targetRole)?.redirectTo || '/student';
    navigate(dest);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#20262B] text-white flex flex-col justify-between">
      {/* Full-Screen SRM University Campus Backdrop */}
      <div className="fixed inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={srmCampusBackdrop}
          alt="SRM University Campus Building and Lake"
          className="h-full w-full object-cover object-[22%_center]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(108deg, rgba(22, 26, 30, 0.78) 0%, rgba(28, 33, 38, 0.46) 44%, rgba(22, 26, 30, 0.68) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(22, 26, 30, 0.48) 0%, transparent 25%, transparent 65%, rgba(22, 26, 30, 0.78) 100%)',
          }}
        />
      </div>

      {/* Top Institutional Masthead */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 border-b border-white/15 px-5 py-4 sm:px-8">
        <BrandLogo dark subtitle="Learn. Practice. Master." />
        <p className="text-xs font-medium tracking-wide text-white/90">
          EEE Department | SRM Institute of Science and Technology
        </p>
      </header>

      {/* Main Split Composition */}
      <main className="relative z-10 mx-auto my-auto w-full max-w-7xl px-5 py-6 sm:px-8 lg:py-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Editorial Academic Introduction (No pill badges, no floating card boxes) */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FFCE1B]">
                Electric Circuit Analysis · Practice Platform
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.14]">
                Practise electrical circuit concepts and strengthen your understanding.
              </h1>
              <p className="max-w-lg text-sm text-white/90 sm:text-base leading-relaxed">
                Access practice questions, numerical problems, circuit diagrams, and
                faculty learning materials organized across syllabus sessions.
              </p>
            </div>

            <div className="max-w-lg divide-y divide-white/15 border-y border-white/15 text-xs">
              <div className="flex items-baseline justify-between gap-4 py-3">
                <span className="font-semibold text-[#FFCE1B]">Practice Sessions</span>
                <span className="text-white/85 text-right">
                  Structured blocks for S4–S5, S9–S10, and S14–S15
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <span className="font-semibold text-[#E6F4F2]">Faculty Resources</span>
                <span className="text-white/85 text-right">
                  Lecture handouts, formula sheets, and schematics
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <span className="font-semibold text-[#FFF4D8]">University Access</span>
                <span className="text-white/85 text-right">
                  Official @srmist.edu.in domain validation
                </span>
              </div>
            </div>
          </motion.section>

          {/* Right Solid White Credentials Panel */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="lg:col-span-6 flex justify-center lg:justify-end"
          >
            <div
              className="w-full max-w-[450px] overflow-hidden rounded-xl border border-[#E9E3D9] bg-white text-[#20262B] shadow-[0_20px_50px_rgba(20,25,30,0.45)]"
              role="dialog"
              aria-labelledby="login-card-heading"
            >
              <div className="h-1.5 w-full bg-[#BE5103]" />

              <div className="p-6 sm:p-8">
                {!forgotMode ? (
                  <>
                    <div className="flex items-baseline justify-between gap-3 border-b border-[#E9E3D9] pb-4">
                      <div>
                        <h2
                          id="login-card-heading"
                          className="text-xl font-bold tracking-tight text-[#20262B]"
                        >
                          {currentRole.heading}
                        </h2>
                        <p className="mt-1 text-xs text-[#70777D] leading-relaxed">
                          {currentRole.description}
                        </p>
                      </div>
                    </div>

                    {/* Role Selection Tabs */}
                    <div
                      className="mt-5 grid grid-cols-3 gap-1 rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] p-1"
                      role="tablist"
                      aria-label="Select portal role"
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
                            onClick={() => handleRoleSwitch(opt.key)}
                            className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BE5103] ${
                              selected
                                ? 'bg-[#BE5103] text-white'
                                : 'text-[#70777D] hover:text-[#20262B]'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Validation / API Status */}
                    <AnimatePresence mode="wait">
                      {errorMsg && (
                        <motion.div
                          key="err"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          role="alert"
                          className="mt-4 flex items-start gap-2 rounded-md border border-[#B7410E]/35 bg-[#FFF4D8] px-3.5 py-2.5 text-xs font-medium text-[#B7410E]"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{errorMsg}</span>
                        </motion.div>
                      )}

                      {apiNotice && (
                        <motion.div
                          key="ok"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          role="status"
                          className="mt-4 flex items-start gap-2 rounded-md border border-[#069494]/35 bg-[#E6F4F2] px-3.5 py-2.5 text-xs font-medium text-[#20262B]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#069494]" />
                          <span>{apiNotice}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <form onSubmit={handleSignInSubmit} noValidate className="mt-5 space-y-4">
                      <div>
                        <label
                          htmlFor="srm-email"
                          className="block text-xs font-semibold text-[#20262B]"
                        >
                          Official SRM University Email
                        </label>
                        <div className="relative mt-1.5">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#70777D]" />
                          <input
                            id="srm-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (errorMsg) setErrorMsg('');
                              if (apiNotice) setApiNotice('');
                            }}
                            placeholder={currentRole.placeholder}
                            className="w-full rounded-md border border-[#E9E3D9] bg-white py-2.5 pl-9.5 pr-3 text-sm text-[#20262B] placeholder:text-[#70777D]/60 transition-colors focus:border-[#BE5103] focus:outline-none focus:ring-2 focus:ring-[#BE5103]/20"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="srm-password"
                          className="block text-xs font-semibold text-[#20262B]"
                        >
                          Password
                        </label>
                        <div className="relative mt-1.5">
                          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#70777D]" />
                          <input
                            id="srm-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (errorMsg) setErrorMsg('');
                              if (apiNotice) setApiNotice('');
                            }}
                            placeholder="Enter your password"
                            className="w-full rounded-md border border-[#E9E3D9] bg-white py-2.5 pl-9.5 pr-10 text-sm text-[#20262B] placeholder:text-[#70777D]/60 transition-colors focus:border-[#BE5103] focus:outline-none focus:ring-2 focus:ring-[#BE5103]/20"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#70777D] hover:bg-[#FAF8F4] hover:text-[#20262B]"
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
                        <label className="inline-flex cursor-pointer items-center gap-2 text-[#20262B] select-none">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="h-3.5 w-3.5 rounded border-[#E9E3D9] accent-[#BE5103]"
                          />
                          <span>Remember me</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotMode(true);
                            setResetEmail(email);
                            setResetError('');
                            setResetNotice('');
                          }}
                          className="font-semibold text-[#069494] hover:underline"
                        >
                          Forgot password?
                        </button>
                      </div>

                      <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 rounded-md bg-[#BE5103] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B7410E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCE1B]"
                      >
                        <span>Sign In</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </form>

                    {/* Clean Workspace Preview Links */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E9E3D9] pt-4 text-xs">
                      <span className="text-[#70777D]">Preview workspace layout:</span>
                      <div className="flex items-center gap-3 font-semibold text-[#069494]">
                        {ROLE_OPTIONS.map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => handlePreviewPortal(opt.key)}
                            className="hover:text-[#BE5103] hover:underline"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => setForgotMode(false)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#70777D] hover:text-[#20262B]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Back to Sign In
                    </button>

                    <div>
                      <h2 className="text-lg font-bold text-[#20262B]">
                        Reset University Password
                      </h2>
                      <p className="mt-1 text-xs text-[#70777D] leading-relaxed">
                        Enter your official <span className="font-mono">@srmist.edu.in</span>{' '}
                        email address to request password recovery.
                      </p>
                    </div>

                    {resetError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-md border border-[#B7410E]/35 bg-[#FFF4D8] px-3 py-2.5 text-xs font-medium text-[#B7410E]"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{resetError}</span>
                      </div>
                    )}

                    {resetNotice && (
                      <div
                        role="status"
                        className="flex items-start gap-2 rounded-md border border-[#069494]/35 bg-[#E6F4F2] px-3 py-2.5 text-xs font-medium text-[#20262B]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#069494]" />
                        <span>{resetNotice}</span>
                      </div>
                    )}

                    <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
                      <div>
                        <label
                          htmlFor="reset-email"
                          className="block text-xs font-semibold text-[#20262B]"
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
                            setResetNotice('');
                          }}
                          placeholder={currentRole.placeholder}
                          className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-white px-3 py-2.5 text-sm text-[#20262B] focus:border-[#BE5103] focus:outline-none focus:ring-2 focus:ring-[#BE5103]/20"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full rounded-md bg-[#069494] py-2.5 text-sm font-semibold text-white hover:bg-[#057d7d]"
                      >
                        Request Reset Link
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </motion.section>
        </div>
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 border-t border-white/15 px-5 py-3.5 text-[11px] text-white/80 sm:px-8">
        <span>CircuitPrep · Learn. Practice. Master.</span>
        <span>Department of EEE · SRM Institute of Science and Technology</span>
      </footer>
    </div>
  );
}
