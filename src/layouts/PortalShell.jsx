import React, { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { usePlatform } from '../context/PlatformContext';

export function PortalShell({ portalLabel, navSections, accent = 'orange' }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const {
    authenticatedUser,
    isPreviewMode,
    notifications,
    themeMode,
    toggleThemeMode,
    exitWorkspace,
  } = usePlatform();

  const navigate = useNavigate();
  const location = useLocation();

  const allItems = useMemo(
    () => navSections.flatMap((sec) => sec.items || []),
    [navSections]
  );

  const currentItem = useMemo(() => {
    return (
      allItems.find((item) =>
        item.end
          ? location.pathname === item.to
          : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
      ) || allItems[0]
    );
  }, [allItems, location.pathname]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allItems.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 6);
  }, [allItems, searchQuery]);

  const handleExit = () => {
    exitWorkspace();
    navigate('/login');
  };

  const activeGradient =
    accent === 'teal'
      ? 'bg-[#069494] text-white shadow-xs'
      : 'bg-gradient-to-r from-[#BE5103] to-[#B7410E] text-white shadow-xs';

  const displayName = authenticatedUser?.name || 'Workspace Preview';
  const displaySub =
    authenticatedUser?.email || (isPreviewMode ? 'Unauthenticated Preview' : 'No Session');
  const initials = authenticatedUser?.name
    ? authenticatedUser.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join('')
    : 'CP';

  const SidebarInner = ({ mobile = false }) => {
    const isCompact = !mobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-[#20262B] text-white">
        {/* Top Brand + Collapse Control */}
        <div
          className={`flex h-16 items-center border-b border-white/10 ${
            isCompact ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <BrandLogo dark compact={isCompact} subtitle="Learn. Practice. Master." />
          {mobile ? (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Portal Role Strip */}
        {!isCompact && (
          <div className="flex items-center justify-between border-b border-white/10 bg-black/15 px-4 py-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFCE1B]">
              {portalLabel}
            </span>
            <span className="text-[10px] font-medium text-white/60">SRMIST EEE</span>
          </div>
        )}

        {/* Sectioned Navigation */}
        <nav
          className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5"
          aria-label={portalLabel}
        >
          {navSections.map((sec) => (
            <div key={sec.label}>
              {!isCompact && (
                <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-white/45">
                  {sec.label}
                </div>
              )}
              <div className="space-y-0.5">
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      title={isCompact ? item.label : undefined}
                      onClick={() => mobile && setDrawerOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center rounded-lg py-2 text-[13px] font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCE1B] ${
                          isCompact ? 'justify-center px-2' : 'justify-between px-3'
                        } ${
                          isActive
                            ? activeGradient
                            : 'text-white/80 hover:bg-white/8 hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-105 ${
                                isActive ? 'text-[#FFCE1B]' : 'text-white/70 group-hover:text-white'
                              }`}
                              strokeWidth={1.85}
                            />
                            {!isCompact && <span className="truncate">{item.label}</span>}
                          </span>
                          {!isCompact && isActive && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#FFCE1B]" />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom User Profile & Collapse/Sign-Out */}
        <div className="border-t border-white/10 p-3 space-y-2">
          {!mobile && isCompact && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="flex w-full items-center justify-center rounded-lg py-2 text-white/75 hover:bg-white/10 hover:text-white"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}

          {!isCompact && (
            <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#BE5103] text-xs font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{displayName}</p>
                <p className="truncate text-[10px] text-white/60">{displaySub}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleExit}
            title={isCompact ? 'Return to Login' : undefined}
            className={`flex w-full items-center rounded-lg py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white ${
              isCompact ? 'justify-center px-2' : 'gap-2.5 px-3'
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCompact && (
              <span>{authenticatedUser ? 'Sign Out' : 'Exit Preview to Login'}</span>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8F4] bg-circuit-grid text-[#20262B]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col border-r border-[#20262B] transition-[width] duration-200 ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-68'
        }`}
      >
        <SidebarInner />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#20262B]/60 backdrop-blur-[2px]"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 w-72 max-w-[85vw] flex-1 shadow-2xl"
            >
              <SidebarInner mobile />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div
        className={`flex flex-1 flex-col min-w-0 transition-[padding] duration-200 ${
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-68'
        }`}
      >
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E9E3D9] bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg border border-[#E9E3D9] p-2 text-[#20262B] hover:bg-[#FAF8F4] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-[#70777D]">
                <span>CircuitPrep</span>
                <ChevronRight className="h-3 w-3" />
                <span>{portalLabel}</span>
                {currentItem && (
                  <>
                    <ChevronRight className="h-3 w-3" />
                    <span className="text-[#BE5103] font-semibold">{currentItem.label}</span>
                  </>
                )}
              </div>
              <div className="text-sm font-bold text-[#20262B] truncate sm:hidden">
                {currentItem?.label || portalLabel}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Quick Workspace Section Search */}
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#70777D]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to section..."
                aria-label="Jump to workspace section"
                className="w-48 lg:w-56 rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] py-1.5 pl-8.5 pr-3 text-xs text-[#20262B] placeholder:text-[#70777D] focus:border-[#BE5103] focus:bg-white focus:outline-none"
              />
              {searchResults.length > 0 && (
                <div className="absolute right-0 mt-1.5 w-60 rounded-xl border border-[#E9E3D9] bg-white p-1.5 shadow-lg z-40">
                  {searchResults.map((res) => (
                    <button
                      key={res.to}
                      type="button"
                      onClick={() => {
                        navigate(res.to);
                        setSearchQuery('');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#20262B] hover:bg-[#FFF4D8] hover:text-[#BE5103]"
                    >
                      <res.icon className="h-3.5 w-3.5 text-[#069494]" />
                      <span>{res.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme-ready surface switch */}
            <button
              type="button"
              onClick={toggleThemeMode}
              className="rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] p-2 text-[#70777D] hover:text-[#20262B] transition-colors"
              title={`Theme architecture: ${themeMode === 'light' ? 'Light' : 'Dark-ready'}`}
              aria-label="Toggle theme readiness mode"
            >
              {themeMode === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4 text-[#BE5103]" />
              )}
            </button>

            {/* Notifications Dropdown (Zero fake notifications) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] p-2 text-[#70777D] hover:text-[#20262B] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#BE5103]" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-72 rounded-xl border border-[#E9E3D9] bg-white p-4 shadow-xl z-40"
                  >
                    <div className="flex items-center justify-between border-b border-[#E9E3D9] pb-2">
                      <span className="text-xs font-bold text-[#20262B]">Notifications</span>
                      <span className="text-[11px] text-[#70777D]">
                        {notifications.length} unread
                      </span>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-[#70777D]">
                        No notifications yet. Activity alerts will appear once backend events
                        are enabled.
                      </p>
                    ) : null}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E9E3D9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#20262B] hover:bg-[#FAF8F4]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#BE5103] text-[11px] font-bold text-white">
                  {initials}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate">{displayName}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#70777D]" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E9E3D9] bg-white p-2 shadow-xl z-40"
                  >
                    <div className="border-b border-[#E9E3D9] px-2.5 py-2 mb-1">
                      <p className="text-xs font-bold text-[#20262B] truncate">{displayName}</p>
                      <p className="text-[11px] text-[#70777D] truncate">{displaySub}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        const base = location.pathname.split('/')[1] || 'student';
                        navigate(`/${base}/profile`);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#20262B] hover:bg-[#FAF8F4]"
                    >
                      <User className="h-3.5 w-3.5 text-[#069494]" />
                      Profile &amp; Account
                    </button>
                    <button
                      type="button"
                      onClick={handleExit}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#B7410E] hover:bg-[#FFF4D8]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      {authenticatedUser ? 'Sign Out' : 'Return to Login'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content with Smooth Route Transition */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1380px] w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
