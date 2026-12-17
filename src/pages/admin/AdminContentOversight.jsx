import React, { useState } from 'react';
import { Database, Search } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function AdminContentOversight() {
  const { questions } = usePlatform();
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState('all');

  const filtered = questions.filter((q) => {
    if (statusTab !== 'all' && q.status !== statusTab) return false;
    if (search && !`${q.id} ${q.title}`.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Content Moderation"
        title="Content Management"
        description="Inspect published, draft, and flagged educational materials across all EEE subjects."
      />

      <div className="flex flex-col gap-3 rounded-xl border border-[#E9E3D9] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'published', 'draft', 'archived'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusTab(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                statusTab === st
                  ? 'bg-[#BE5103] text-white'
                  : 'bg-[#FAF8F4] text-[#70777D] hover:text-[#20262B]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#70777D]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter content..."
            className="w-full sm:w-56 rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] py-1.5 pl-8.5 pr-3 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          illustration="circuit"
          icon={Database}
          title="No content records available yet"
          description="Faculty-authored questions, diagrams, and PDF resources will appear here once submitted to the backend."
        />
      ) : null}
    </div>
  );
}
