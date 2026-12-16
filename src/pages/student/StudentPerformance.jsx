import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, CheckCircle2, Target, TrendingUp } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function StudentPerformance() {
  const { sessions, activities, questions, studentProgress } = usePlatform();

  const scoreHistory = studentProgress.scoreHistory || [];
  const completedIds = studentProgress.completedActivityIds || [];
  const attemptedIds = studentProgress.attemptedQuestionIds || [];

  const sessionPerformance = sessions.map((ses) => {
    const totalQ = questions.filter(
      (q) => q.sessionId === ses.id && q.status === 'published'
    ).length;
    const attemptedQ = questions.filter(
      (q) => q.sessionId === ses.id && attemptedIds.includes(q.id)
    ).length;
    return {
      name: ses.code,
      attempted: attemptedQ,
      available: totalQ,
    };
  });

  const hasAnalytics = scoreHistory.length > 0 || attemptedIds.length > 0;
  const latestScore = scoreHistory[scoreHistory.length - 1]?.score;

  return (
    <div>
      <PageHeader
        title="Performance Analytics"
        description="Track score progression, questions attempted across sessions, and completion status."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Latest Assessment Accuracy"
          value={latestScore !== undefined ? `${latestScore}%` : '—'}
          hint={hasAnalytics ? 'From recorded attempts' : 'No attempts recorded yet'}
          icon={TrendingUp}
          accent
        />
        <StatCard
          label="Questions Attempted"
          value={attemptedIds.length}
          hint={`Out of ${questions.filter((q) => q.status === 'published').length} published`}
          icon={CheckCircle2}
        />
        <StatCard
          label="Activities Completed"
          value={`${completedIds.length} / ${activities.length}`}
          hint="Activities marked completed"
          icon={Target}
          accent
        />
      </div>

      {!hasAnalytics ? (
        <EmptyState
          icon={BarChart3}
          title="No assessment attempts yet."
          description="Charts and topic performance metrics will appear here once you complete practice activities or assessments."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-[#E5E9EF] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#14283F]">Scores Over Time (%)</h2>
            <p className="mt-0.5 text-xs text-[#687586]">
              Recorded practice and assessment accuracy trend
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoreHistory} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#687586' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#687586' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 6,
                      borderColor: '#E5E9EF',
                      fontSize: 12,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Score (%)"
                    stroke="#16866A"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#14283F', strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-lg border border-[#E5E9EF] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#14283F]">
              Session-Wise Attempted vs Available Questions
            </h2>
            <p className="mt-0.5 text-xs text-[#687586]">
              Coverage across S4–S5, S9–S10, and S14–S15
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sessionPerformance}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#687586' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#687586' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 6,
                      borderColor: '#E5E9EF',
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="attempted"
                    name="Attempted"
                    fill="#16866A"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="available"
                    name="Available"
                    fill="#14283F"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
