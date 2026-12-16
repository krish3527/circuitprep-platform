import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, AlertTriangle, BarChart3, TrendingUp, Users } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyStudentPerformance() {
  const { users, activities, questions, assessments } = usePlatform();

  const studentCount = users.filter((u) => u.role === 'student').length;
  const totalAttempts = questions.reduce((sum, q) => sum + (q.attemptCount || 0), 0);
  const avgAssessmentScore = assessments.length
    ? Math.round(
        assessments.reduce((sum, a) => sum + (a.avgScorePercent || 0), 0) / assessments.length
      )
    : 0;

  const activityChartData = activities
    .map((act) => {
      const actQuestions = questions.filter(
        (q) => q.activityId === act.id && (q.attemptCount || 0) > 0
      );
      if (actQuestions.length === 0) return null;
      const avgErr = Math.round(
        actQuestions.reduce((s, q) => s + (q.incorrectRate || 0), 0) / actQuestions.length
      );
      return {
        code: act.code,
        avgScore: Math.max(0, 100 - avgErr),
      };
    })
    .filter(Boolean);

  const hardQuestions = [...questions]
    .filter((q) => q.status === 'published' && (q.attemptCount || 0) > 0)
    .sort((a, b) => (b.incorrectRate || 0) - (a.incorrectRate || 0))
    .slice(0, 6);

  return (
    <div>
      <PageHeader
        title="Student Performance Insights"
        description="Participation metrics, activity-wise accuracy, and frequently missed concepts."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Students Participating"
          value={studentCount}
          hint="Registered students"
          icon={Users}
        />
        <StatCard
          label="Total Question Attempts"
          value={totalAttempts}
          icon={Activity}
          accent
        />
        <StatCard
          label="Class Average Score"
          value={assessments.length > 0 ? `${avgAssessmentScore}%` : '—'}
          icon={TrendingUp}
          accent
        />
        <StatCard
          label="High-Error Topics"
          value={hardQuestions.filter((q) => (q.incorrectRate || 0) >= 30).length}
          hint="Incorrect rate ≥ 30%"
          icon={AlertTriangle}
        />
      </div>

      {activityChartData.length === 0 && hardQuestions.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No student performance data yet."
          description="Activity-wise charts and question error breakdowns will populate once students complete published questions and assessments."
        />
      ) : (
        <div className="space-y-6">
          {activityChartData.length > 0 && (
            <div className="rounded-lg border border-[#E5E9EF] bg-white p-5">
              <h2 className="text-sm font-semibold text-[#14283F]">
                Activity-Wise Average Accuracy (%)
              </h2>
              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activityChartData}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" />
                    <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#687586' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#687586' }} />
                    <Tooltip
                      contentStyle={{ borderRadius: 6, borderColor: '#E5E9EF', fontSize: 12 }}
                    />
                    <Bar
                      dataKey="avgScore"
                      name="Average Accuracy (%)"
                      fill="#14283F"
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {hardQuestions.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
              <div className="border-b border-[#E5E9EF] bg-[#F7F8FA] px-5 py-3">
                <h2 className="text-sm font-semibold text-[#14283F]">
                  Questions Needing Additional Practice
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E9EF] text-[11px] font-semibold uppercase text-[#687586]">
                      <th className="py-2.5 pl-4 pr-3">ID</th>
                      <th className="py-2.5 px-3">Question</th>
                      <th className="py-2.5 px-3">Format</th>
                      <th className="py-2.5 px-3">Attempts</th>
                      <th className="py-2.5 px-3">Incorrect Rate</th>
                      <th className="py-2.5 pl-3 pr-4">Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E9EF]">
                    {hardQuestions.map((q) => (
                      <tr key={q.id} className="hover:bg-[#F7F8FA]/70">
                        <td className="py-3 pl-4 pr-3 font-mono font-semibold text-[#14283F]">
                          {q.id}
                        </td>
                        <td className="py-3 px-3 font-medium text-[#14283F]">{q.title}</td>
                        <td className="py-3 px-3">
                          <StatusBadge label={q.type} />
                        </td>
                        <td className="py-3 px-3 tabular-nums">{q.attemptCount}</td>
                        <td className="py-3 px-3 tabular-nums font-semibold text-[#14283F]">
                          {q.incorrectRate}%
                        </td>
                        <td className="py-3 pl-3 pr-4">
                          <StatusBadge
                            label={(q.incorrectRate || 0) >= 35 ? 'High Priority' : 'Monitor'}
                            variant={(q.incorrectRate || 0) >= 35 ? 'hard' : 'medium'}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
