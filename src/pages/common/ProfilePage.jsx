import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck, User } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function ProfilePage() {
  const { authenticatedUser, activeRole, exitWorkspace } = usePlatform();
  const navigate = useNavigate();

  const handleReturnLogin = () => {
    exitWorkspace();
    navigate('/login');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Account Information"
        title="Profile"
        description="Authenticated university user details and role session status."
      />

      {!authenticatedUser ? (
        <EmptyState
          illustration="users"
          icon={User}
          title="No authenticated user session"
          description={`You are currently inspecting the ${activeRole || ''} workspace UI in preview mode. Sign in with an official @srmist.edu.in account once backend authentication is connected.`}
          action={
            <button
              type="button"
              onClick={handleReturnLogin}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
            >
              <LogIn className="h-3.5 w-3.5" />
              Go to Sign In
            </button>
          }
        />
      ) : (
        <div className="rounded-2xl border border-[#E9E3D9] bg-white p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#BE5103] text-white font-bold">
              {authenticatedUser.name?.[0] || 'U'}
            </div>
            <div>
              <h2 className="text-base font-bold text-[#20262B]">{authenticatedUser.name}</h2>
              <p className="text-xs text-[#70777D]">{authenticatedUser.email}</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-md bg-[#E6F4F2] px-3 py-1 text-xs font-semibold text-[#069494]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Role: <span className="capitalize">{authenticatedUser.role}</span>
          </div>
        </div>
      )}
    </div>
  );
}
