import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  Lock,
  Mail,
  Shield,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { CircuitTracePattern } from '../../components/circuit/CircuitVisuals';
import { usePlatform } from '../../context/PlatformContext';
import { validatePassword, validateSrmEmail } from '../../utils/validation';
import srmCampusBackdrop from '../../assets/images/srm-campus-lake.jpg';

const ROLE_OPTIONS = [
  {
    key: 'student',
    label: 'Student',
    icon: GraduationCap,
    heading: 'Student Workspace Sign In',
    description:
      'Practice Electric Circuit Analysis sessions S4–S5, S9–S10, and S14–S15 with formula guides and progress tracking.',
    placeholder: 'regno@srmist.edu.in',
    redirectTo: '/student',
  },
  {
    key: 'faculty',
    label: 'Faculty',
    icon: BookOpen,
    heading: 'Faculty Authoring Sign In',
    description:
      'Manage subjects, author multi-format questions, upload circuit diagrams, and review class performance.',
    placeholder: 'faculty.name@srmist.edu.in',
    redirectTo: '/faculty',
  },
  {
    key: 'admin',
    label: 'Admin',
    icon: Shield,
    heading: 'Administrator Portal Sign In',
    description:
      'Govern university users, subject catalogs, role permissions, and institutional platform configuration.',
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

  const handleSignInSubmit = (e) => {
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

    const result = signIn({
      email: emailCheck.normalized,
      password,
      role,
      rememberMe,
    });

    if (result.authenticated) {
      navigate(currentRole.redirectTo, { replace: true });
      return;
    }

    setApiNotice(result.message);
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
      `Recovery request validated for ${check.normalized}. Connect FastAPI mail service to dispatch reset instructions.`
    );
  };

  const handlePreviewPortal = (targetRole) => {
    enterWorkspacePreview(targetRole);
    const dest = ROLE_OPTIONS.find((r) => r.key === targetRole)?.redirectTo || '/student';
    navigate(dest);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#20262B] text-white flex flex-col justify-between">
      {/* Full-Screen Synchronized SRM University Campus Backdrop */}
      <div className="fixed inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={srmCampusBackdrop}
          alt="SRM University Campus Building and Lake"
          className="h-full w-full object-cover object-[22%_center] saturate-[1.06] contrast-[1.03] animate-campus-zoom"
        />

        {/* Calibrated multi-stop scrim: preserves iconic SRM building & warm sky while ensuring crisp typography */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(108deg, rgba(20, 25, 30, 0.72) 0%, rgba(28, 34, 39, 0.44) 44%, rgba(20, 25, 30, 0.62) 100%)',
          }}
        />
        {/* Bottom-up warm dark grounding + brand-synchronized Burnt Orange / Golden / Deep Teal edge glow */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(20, 25, 30, 0.48) 0%, transparent 28%, transparent 65%, rgba(20, 25, 30, 0.78) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 14% 25%, rgba(190, 81, 3, 0.22) 0%, transparent 45%), radial-gradient(circle at 84% 72%, rgba(6, 148, 148, 0.20) 0%, transparent 48%), radial-gradient(circle at 52% 20%, rgba(255, 206, 27, 0.12) 0%, transparent 40%)',
          }}
        />

        {/* Subtle Circuit Traces */}
        <CircuitTracePattern
          tone="dark"
          className="absolute top-6 left-4 w-[500px] opacity-65 hidden lg:block"
        />
        <CircuitTracePattern
          tone="dark"
          className="absolute bottom-8 right-6 w-[460px] rotate-180 opacity-55 hidden lg:block"
        />
      </div>

      {/* Top Institutional Header Strip */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <BrandLogo dark subtitle="Learn. Practice. Master." />
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#20262B]/65 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md shadow-sm">
          <span className="h-2 w-2 rounded-full bg-[#FFCE1B]" />
          <span>EEE Department | SRM Institute of Science and Technology</span>
        </div>
      </header>

      {/* Main Split Login Composition Synchronized Over Campus Backdrop */}
      <main className="relative z-10 mx-auto my-auto w-full max-w-7xl px-5 py-4 sm:px-8 lg:py-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Institutional Intro */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-5"
          >
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#FFCE1B]/40 bg-[#20262B]/65 px-3 py-1.5 text-xs font-semibold text-[#FFF4D8] backdrop-blur-md">
              <Cpu className="h-3.5 w-3.5 text-[#FFCE1B]" />
              <span>Academic Engineering Practice Suite</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
                Master Electrical Circuits with{' '}
                <span className="text-[#FFCE1B]">Structured Practice</span>
              </h1>
              <p className="max-w-xl rounded-xl border border-white/10 bg-[#20262B]/45 p-4 text-sm text-white/95 backdrop-blur-sm sm:text-base leading-relaxed">
                CircuitPrep helps EEE students practise electrical circuit concepts,
                strengthen problem-solving accuracy across syllabus sessions, and access
                faculty-curated formulas, schematics, and study resources.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-1 max-w-xl">
              <div className="rounded-xl border border-white/20 bg-[#20262B]/60 p-3.5 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#FFCE1B]">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Session Blocks</span>
                </div>
                <p className="mt-1 text-[11px] text-white/85">
                  Organized around S4–S5, S9–S10 &amp; S14–S15 practice tracks
                </p>
              </div>
              <div className="rounded-xl border border-white/20 bg-[#20262B]/60 p-3.5 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#7FE0D8]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Faculty Curated</span>
                </div>
                <p className="mt-1 text-[11px] text-white/85">
                  Direct access to department notes, diagrams &amp; numericals
                </p>
              </div>
              <div className="rounded-xl border border-white/20 bg-[#20262B]/60 p-3.5 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#FFF4D8]">
                  <Shield className="h-3.5 w-3.5 text-[#FFCE1B]" />
                  <span>SRMIST Verified</span>
                </div>
                <p className="mt-1 text-[11px] text-white/85">
                  Restricted to official @srmist.edu.in academic accounts
                </p>
              </div>
            </div>
          </motion.section>

          {/* Right Synchronized Warm-Glass Login Credentials Card */}
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-6 flex justify-center lg:justify-end"
          >
            <div
              className="w-full max-w-[460px] overflow-hidden rounded-2xl border border-white/65 bg-[#FAF8F4]/92 text-[#20262B] shadow-[0_24px_60px_rgba(20,25,30,0.48)] backdrop-blur-xl"
              role="dialog"
              aria-labelledby="login-card-heading"
            >
              {/* Synchronized Burnt Orange -> Golden Yellow -> Deep Teal top brand strip */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#BE5103] via-[#FFCE1B] to-[#069494]" />

              <div className="p-6 sm:p-8">
                {!forgotMode ? (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#BE5103]">
                          Portal Authentication
                        </p>
                        <h2
                          id="login-card-heading"
                          className="mt-1 text-xl font-bold tracking-tight text-[#20262B]"
                        >
                          {currentRole.heading}
                        </h2>
                      </div>
                      <span className="rounded-md border border-[#E9E3D9] bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#70777D]">
                        @srmist.edu.in
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-[#70777D] leading-relaxed">
                      {currentRole.description}
                    </p>

                    {/* Segmented Role Tabs */}
                    <div
                      className="mt-5 grid grid-cols-3 gap-1.5 rounded-xl border border-[#E9E3D9] bg-white/85 p-1"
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
                            className={`relative flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BE5103] ${
                              selected ? 'text-white' : 'text-[#70777D] hover:text-[#20262B]'
                            }`}
                          >
                            {selected && (
                              <motion.span
                                layoutId="activeRolePill"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#BE5103] to-[#B7410E] shadow-xs"
                              />
                            )}
                            <span className="relative z-10 flex items-center gap-1.5">
                              <Icon className="h-3.5 w-3.5" />
                              <span>{opt.label}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Validation / Backend Feedback */}
                    <AnimatePresence mode="wait">
                      {errorMsg && (
                        <motion.div
                          key="err"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          role="alert"
                          className="mt-4 flex items-start gap-2 rounded-lg border border-[#B7410E]/30 bg-[#FFF4D8] px-3.5 py-2.5 text-xs font-medium text-[#B7410E]"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{errorMsg}</span>
                        </motion.div>
                      )}

                      {apiNotice && (
                        <motion.div
                          key="ok"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          role="status"
                          className="mt-4 flex items-start gap-2 rounded-lg border border-[#069494]/30 bg-[#E6F4F2] px-3.5 py-2.5 text-xs font-medium text-[#20262B]"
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
                            className="w-full rounded-lg border border-[#E9E3D9] bg-white py-2.5 pl-9.5 pr-3 text-sm text-[#20262B] placeholder:text-[#70777D]/60 transition-colors focus:border-[#BE5103] focus:outline-none focus:ring-3 focus:ring-[#BE5103]/15"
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
                            className="w-full rounded-lg border border-[#E9E3D9] bg-white py-2.5 pl-9.5 pr-10 text-sm text-[#20262B] placeholder:text-[#70777D]/60 transition-colors focus:border-[#BE5103] focus:outline-none focus:ring-3 focus:ring-[#BE5103]/15"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#70777D] hover:bg-[#FAF8F4] hover:text-[#20262B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#069494]"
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
                          className="font-semibold text-[#069494] hover:underline focus:outline-none"
                        >
                          Forgot password?
                        </button>
                      </div>

                      <motion.button
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.99 }}
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#BE5103] to-[#B7410E] py-2.5 text-sm font-semibold text-white shadow-sm transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCE1B]"
                      >
                        <span>Sign In as {currentRole.label}</span>
                        <ArrowRight className="h-4 w-4" />
                      </motion.button>
                    </form>

                    {/* Workspace UI Preview */}
                    <div className="mt-5 border-t border-[#E9E3D9] pt-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#70777D]">
                          <Sparkles className="h-3 w-3 text-[#BE5103]" />
                          Inspect Workspace UI (Empty State)
                        </span>
                        <span className="text-[10px] text-[#70777D]">No fake auth</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {ROLE_OPTIONS.map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => handlePreviewPortal(opt.key)}
                            className="rounded-lg border border-[#E9E3D9] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#20262B] transition-colors hover:border-[#069494] hover:bg-[#E6F4F2] hover:text-[#069494]"
                          >
                            {opt.label} UI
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
                        email address. Password recovery will connect to the FastAPI mail
                        service.
                      </p>
                    </div>

                    {resetError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-[#B7410E]/30 bg-[#FFF4D8] px-3 py-2.5 text-xs font-medium text-[#B7410E]"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{resetError}</span>
                      </div>
                    )}

                    {resetNotice && (
                      <div
                        role="status"
                        className="flex items-start gap-2 rounded-lg border border-[#069494]/30 bg-[#E6F4F2] px-3 py-2.5 text-xs font-medium text-[#20262B]"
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
                          className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white px-3 py-2.5 text-sm text-[#20262B] focus:border-[#BE5103] focus:outline-none focus:ring-3 focus:ring-[#BE5103]/15"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-[#069494] py-2.5 text-sm font-semibold text-white hover:bg-[#057d7d]"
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

      {/* Bottom Institutional Bar */}
      <footer className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-4 text-[11px] text-white/85 sm:px-8">
        <span>CircuitPrep · Learn. Practice. Master.</span>
        <span>Department of EEE · SRM Institute of Science and Technology</span>
      </footer>
    </div>
  );
}
