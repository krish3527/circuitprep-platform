import React from 'react';

const RELEASE_MODES = [
  {
    value: 'immediate',
    label: 'Release results immediately after submission',
    help: 'Students view their score right after submitting the quiz.',
  },
  {
    value: 'scheduled',
    label: 'Release results after a scheduled date',
    help: 'Scores stay hidden until the scheduled release date and time.',
  },
  {
    value: 'manual',
    label: 'Faculty-controlled manual result release',
    help: 'Results remain withheld until faculty explicitly publish grades.',
  },
];

export function ResultReleaseSettings({ form, onChange }) {
  return (
    <div className="space-y-5">
      <div className="border-b border-[#E9E3D9] pb-3">
        <h3 className="text-sm font-bold text-[#20262B]">Result Release &amp; Review Rules</h3>
        <p className="mt-0.5 text-xs text-[#70777D]">
          Specify when grades are visible and whether students can inspect solutions.
        </p>
      </div>

      <div className="space-y-2.5">
        <span className="block text-xs font-semibold text-[#20262B]">
          Score Release Timing
        </span>
        {RELEASE_MODES.map((mode) => {
          const selected = form.resultReleaseMode === mode.value;
          return (
            <label
              key={mode.value}
              className={`flex cursor-pointer items-start gap-3 rounded-md border p-3.5 transition-colors ${
                selected
                  ? 'border-[#069494] bg-[#E6F4F2]/50'
                  : 'border-[#E9E3D9] bg-white hover:bg-[#FAF8F4]'
              }`}
            >
              <input
                type="radio"
                name="resultReleaseMode"
                value={mode.value}
                checked={selected}
                onChange={() => onChange({ resultReleaseMode: mode.value })}
                className="mt-0.5 accent-[#069494]"
              />
              <div>
                <div className="text-xs font-semibold text-[#20262B]">{mode.label}</div>
                <p className="mt-0.5 text-[11px] text-[#70777D]">{mode.help}</p>
              </div>
            </label>
          );
        })}
      </div>

      {form.resultReleaseMode === 'scheduled' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border border-[#E9E3D9] bg-[#FAF8F4] p-4">
          <div>
            <label htmlFor="rel-date" className="block text-xs font-semibold text-[#20262B]">
              Result Release Date
            </label>
            <input
              id="rel-date"
              type="date"
              value={form.releaseDate}
              onChange={(e) => onChange({ releaseDate: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="rel-time" className="block text-xs font-semibold text-[#20262B]">
              Result Release Time
            </label>
            <input
              id="rel-time"
              type="time"
              value={form.releaseTime}
              onChange={(e) => onChange({ releaseTime: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-white px-3 py-2 text-xs"
            />
          </div>
        </div>
      )}

      <div className="divide-y divide-[#E9E3D9] border border-[#E9E3D9] bg-[#FAF8F4]">
        <label className="flex items-start justify-between gap-4 px-4 py-3 cursor-pointer">
          <div>
            <div className="text-xs font-semibold text-[#20262B]">
              Show Correct Answers After Submission
            </div>
            <p className="text-[11px] text-[#70777D]">
              Display expected options or numerical values during post-submission review.
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.showCorrectAnswers}
            onChange={(e) => onChange({ showCorrectAnswers: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[#069494]"
          />
        </label>

        <label className="flex items-start justify-between gap-4 px-4 py-3 cursor-pointer">
          <div>
            <div className="text-xs font-semibold text-[#20262B]">
              Show Step-by-Step Explanations
            </div>
            <p className="text-[11px] text-[#70777D]">
              Reveal worked solution steps alongside feedback after result release.
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.showExplanations}
            onChange={(e) => onChange({ showExplanations: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[#069494]"
          />
        </label>
      </div>
    </div>
  );
}
