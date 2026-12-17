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
import { BarChart3 } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function StudentPerformance() {
  const { sessions, questions, studentProgress } = usePlatform();

  const scoreHistory = studentProgress.scoreHistory || [];
  const attemptedIds = studentProgress.attemptedQuestionIds || [];
  const hasAnalytics = scoreHistory.length > 0 || attemptedIds.length > 0;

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

  return (
    <div>
      <PageHeader
        eyebrow="Analytics"
        title="My Progress"
        description="Score trends, session completion, and topic accuracy once real attempts are recorded."
      />

      {!hasAnalytics ? (
        <EmptyState
          illustration="waveform"
          icon={BarChart3}
          title="No progress data yet"
          description="Progress charts, accuracy trends, and session coverage bars will activate automatically once you complete practice questions or assessments."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#E9E3D9] bg-white p-5">
            <h2 className="text-sm font-bold text-[#20262B]">Score Progression (%)</h2>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoreHistory} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E9E3D9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#70777D' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#70777D' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      borderColor: '#E9E3D9',
                      fontSize: 12,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Score (%)"
                    stroke="#BE5103"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#069494', strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-[#E9E3D9] bg-white p-5">
            <h2 className="text-sm font-bold text-[#20262B]">
              Session Attempted vs Available
            </h2>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sessionPerformance}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E9E3D9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#70777D' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#70777D' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      borderColor: '#E9E3D9',
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="attempted"
                    name="Attempted"
                    fill="#069494"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="available"
                    name="Available"
                    fill="#BE5103"
                    radius={[4, 4, 0, 0]}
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
