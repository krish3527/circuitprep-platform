import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Play, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function StudentBookmarks() {
  const { questions, activities, sessions, studentProgress, toggleBookmark } = usePlatform();
  const bookmarkedIds = studentProgress.bookmarkedQuestionIds || [];
  const bookmarkedQuestions = questions.filter((q) => bookmarkedIds.includes(q.id));

  return (
    <div>
      <PageHeader
        title="My Bookmarks"
        description="Saved questions flagged for revision before practical lab assessments."
      />

      {bookmarkedQuestions.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarked questions yet"
          description="Bookmark tricky circuit diagrams or numerical problems during practice to revisit them here."
          action={
            <Link
              to="/student/questions"
              className="rounded-md bg-[#16866A] px-4 py-2 text-xs font-medium text-white"
            >
              Browse Question Bank
            </Link>
          }
        />
      ) : (
        <div className="divide-y divide-[#E5E9EF] overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          {bookmarkedQuestions.map((q) => {
            const act = activities.find((a) => a.id === q.activityId);
            const ses = sessions.find((s) => s.id === q.sessionId);
            return (
              <div
                key={q.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#16866A]">
                      {q.id}
                    </span>
                    <span className="text-xs font-medium text-[#24364B]">
                      {ses?.code} · {act?.code}
                    </span>
                    <StatusBadge label={q.type} />
                    <StatusBadge label={q.difficulty} />
                  </div>
                  <h3 className="text-sm font-semibold text-[#14283F]">{q.title}</h3>
                  <p className="text-xs text-[#687586]">{q.description}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(q.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E5E9EF] bg-white px-3 py-1.5 text-xs font-medium text-[#687586] hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                  <Link
                    to={`/student/activities/${q.activityId}`}
                    className="inline-flex items-center gap-1 rounded-md bg-[#16866A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#126D56]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Practice
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
