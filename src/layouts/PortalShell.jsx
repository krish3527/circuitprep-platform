import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { usePlatform } from '../context/PlatformContext';

export function PortalShell({ portalLabel, navSections, navItems }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { currentUser, logout } = usePlatform();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (currentUser?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const sections = navSections || [{ label: null, items: navItems || [] }];

  const SidebarContent = ({ mobile = false }) => {
    const isCompact = !mobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-[#14283F] text-white">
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
              className="rounded p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                className="rounded p-1.5 text-white/75 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16866A]"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {!isCompact && (
          <div className="border-b border-white/10 px-4 py-2.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
              {portalLabel}
            </span>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4" aria-label={portalLabel}>
          {sections.map((section, sIdx) => (
            <div key={section.label || sIdx}>
              {section.label && !isCompact && (
                <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-white/55">
                  {section.label}
                </div>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      title={isCompact ? item.label : undefined}
                      onClick={() => mobile && setDrawerOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center rounded-md py-2 text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16866A] ${
                          isCompact ? 'justify-center px-2' : 'justify-between px-3'
                        } ${
                          isActive
                            ? 'bg-[#16866A] text-white'
                            : 'text-white/85 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                        {!isCompact && <span className="truncate">{item.label}</span>}
                      </span>
                      {!isCompact && item.badge !== undefined && item.badge !== null && (
                        <span className="ml-2 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-2.5 space-y-1">
          {!mobile && isCompact && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="flex w-full items-center justify-center rounded-md py-2 text-white/80 hover:bg-white/10 hover:text-white"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title={isCompact ? 'Logout' : undefined}
            className={`flex w-full items-center rounded-md py-2 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white ${
              isCompact ? 'justify-center px-2' : 'gap-2.5 px-3'
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {!isCompact && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F7F8FA] text-[#14283F]">
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col border-r border-[#14283F] transition-[width] duration-150 ${
          collapsed ? 'lg:w-[72px]' : 'lg:w-64'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#14283F]/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] flex-1 shadow-xl">
            <SidebarContent mobile />
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div
        className={`flex flex-1 flex-col min-w-0 transition-[padding] duration-150 ${
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
        }`}
      >
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E5E9EF] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-md border border-[#E5E9EF] p-2 text-[#14283F] hover:bg-[#F7F8FA] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#687586]">
              <span className="font-semibold text-[#14283F]">CircuitPrep</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span>{portalLabel}</span>
            </div>
            <div className="sm:hidden text-sm font-semibold text-[#14283F] truncate">
              {portalLabel}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentUser && (
              <>
                <div className="hidden md:block text-right">
                  <p className="text-xs font-semibold text-[#14283F] leading-tight">
                    {currentUser.name}
                  </p>
                  <p className="text-[11px] text-[#687586]">{currentUser.email}</p>
                </div>
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E9EF] bg-[#14283F] text-xs font-semibold text-white"
                  title={currentUser.email}
                >
                  {initials}
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1360px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
