import React from 'react';

export function QuizScheduler({
  form,
  onChange,
  subjects = [],
  sessions = [],
}) {
  const filteredSessions = sessions.filter(
    (s) => !s.subjectId || s.subjectId === form.subjectId
  );

  return (
    <div className="space-y-4">
      <div className="border-b border-[#E9E3D9] pb-3">
        <h3 className="text-sm font-bold text-[#20262B]">Quiz Scheduling</h3>
        <p className="mt-0.5 text-xs text-[#70777D]">
          Define the quiz title, curriculum session, and active availability window.
        </p>
      </div>

      <div>
        <label htmlFor="qz-title" className="block text-xs font-semibold text-[#20262B]">
          Quiz Title
        </label>
        <input
          id="qz-title"
          type="text"
          value={form.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="e.g. Unit I Circuit Laws Evaluation Quiz"
          className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-white px-3.5 py-2 text-sm text-[#20262B] focus:border-[#BE5103] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="qz-desc" className="block text-xs font-semibold text-[#20262B]">
          Description &amp; Student Instructions
        </label>
        <textarea
          id="qz-desc"
          rows={2}
          value={form.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Summarize topics covered and calculator/unit rules..."
          className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-white p-3 text-xs text-[#20262B] focus:border-[#BE5103] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="qz-sub" className="block text-xs font-semibold text-[#20262B]">
            Subject
          </label>
          <select
            id="qz-sub"
            value={form.subjectId}
            onChange={(e) => onChange({ subjectId: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="qz-ses" className="block text-xs font-semibold text-[#20262B]">
            Practice Session
          </label>
          <select
            id="qz-ses"
            value={form.sessionId}
            onChange={(e) => onChange({ sessionId: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs"
          >
            {filteredSessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="qz-status" className="block text-xs font-semibold text-[#20262B]">
            Scheduling Status
          </label>
          <select
            id="qz-status"
            value={form.schedulingStatus}
            onChange={(e) => onChange({ schedulingStatus: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs"
          >
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#E9E3D9] pt-4">
        <div>
          <label htmlFor="qz-sdate" className="block text-xs font-semibold text-[#20262B]">
            Start Date
          </label>
          <input
            id="qz-sdate"
            type="date"
            value={form.startDate}
            onChange={(e) => onChange({ startDate: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-[#E9E3D9] px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label htmlFor="qz-stime" className="block text-xs font-semibold text-[#20262B]">
            Start Time
          </label>
          <input
            id="qz-stime"
            type="time"
            value={form.startTime}
            onChange={(e) => onChange({ startTime: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-[#E9E3D9] px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label htmlFor="qz-edate" className="block text-xs font-semibold text-[#20262B]">
            End Date
          </label>
          <input
            id="qz-edate"
            type="date"
            value={form.endDate}
            onChange={(e) => onChange({ endDate: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-[#E9E3D9] px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label htmlFor="qz-etime" className="block text-xs font-semibold text-[#20262B]">
            End Time
          </label>
          <input
            id="qz-etime"
            type="time"
            value={form.endTime}
            onChange={(e) => onChange({ endTime: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-[#E9E3D9] px-3 py-2 text-xs"
          />
        </div>
      </div>
      <p className="text-[11px] text-[#70777D]">
        Students can begin attempts only between the configured start and end date/time.
      </p>
    </div>
  );
}
