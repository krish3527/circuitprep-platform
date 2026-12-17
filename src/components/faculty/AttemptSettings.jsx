import React from 'react';

export function AttemptSettings({ form, onChange }) {
  return (
    <div className="space-y-5">
      <div className="border-b border-[#E9E3D9] pb-3">
        <h3 className="text-sm font-bold text-[#20262B]">Attempt &amp; Randomization Rules</h3>
        <p className="mt-0.5 text-xs text-[#70777D]">
          Control attempt limits, quiz duration, retakes, and question/option ordering.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="att-max" className="block text-xs font-semibold text-[#20262B]">
            Maximum Attempts Allowed
          </label>
          <input
            id="att-max"
            type="number"
            min={1}
            max={20}
            value={form.maxAttempts}
            onChange={(e) => onChange({ maxAttempts: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-[#E9E3D9] px-3 py-2 font-mono text-xs"
          />
          <p className="mt-1 text-[11px] text-[#70777D]">
            Minimum 1 attempt required. Applies per student account.
          </p>
        </div>

        <div>
          <label htmlFor="att-time" className="block text-xs font-semibold text-[#20262B]">
            Time Limit (Minutes)
          </label>
          <input
            id="att-time"
            type="number"
            min={5}
            max={180}
            value={form.timeLimitMinutes}
            onChange={(e) => onChange({ timeLimitMinutes: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-[#E9E3D9] px-3 py-2 font-mono text-xs"
          />
          <p className="mt-1 text-[11px] text-[#70777D]">
            Timer begins when the student opens the quiz attempt.
          </p>
        </div>
      </div>

      <div className="divide-y divide-[#E9E3D9] border border-[#E9E3D9] bg-[#FAF8F4]">
        <label className="flex items-start justify-between gap-4 px-4 py-3 cursor-pointer">
          <div>
            <div className="text-xs font-semibold text-[#20262B]">Allow Student Retakes</div>
            <p className="text-[11px] text-[#70777D]">
              Permit students to re-attempt the quiz up to the maximum attempt limit.
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.allowRetake}
            onChange={(e) => onChange({ allowRetake: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[#BE5103]"
          />
        </label>

        <label className="flex items-start justify-between gap-4 px-4 py-3 cursor-pointer">
          <div>
            <div className="text-xs font-semibold text-[#20262B]">Shuffle Question Order</div>
            <p className="text-[11px] text-[#70777D]">
              Randomize the order of questions for each student attempt.
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.shuffleQuestions}
            onChange={(e) => onChange({ shuffleQuestions: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[#BE5103]"
          />
        </label>

        <label className="flex items-start justify-between gap-4 px-4 py-3 cursor-pointer">
          <div>
            <div className="text-xs font-semibold text-[#20262B]">Shuffle Answer Options</div>
            <p className="text-[11px] text-[#70777D]">
              Randomize A–D choice sequences for Multiple Choice questions.
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.shuffleOptions}
            onChange={(e) => onChange({ shuffleOptions: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[#BE5103]"
          />
        </label>
      </div>
    </div>
  );
}
