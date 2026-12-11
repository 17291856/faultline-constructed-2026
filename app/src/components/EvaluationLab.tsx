import React, { useMemo, useState } from 'react';
import { BarChart3, Download, Play } from 'lucide-react';
import { runCohortBenchmark } from '../engine/benchmark.ts';

export const EvaluationLab: React.FC = () => {
  const [cohortSize, setCohortSize] = useState(500);
  const [seed, setSeed] = useState(20261211);
  const [runNonce, setRunNonce] = useState(0);

  const report = useMemo(() => {
    void runNonce;
    return runCohortBenchmark(cohortSize, seed);
  }, [cohortSize, seed, runNonce]);

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `faultline-benchmark-${report.cohortSize}-${report.seed}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              Live Seeded Monte Carlo Evaluation ({report.cohortSize} Synthetic Students)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Deterministic cohort simulation executed directly in-browser: 72% have memorized surface formulas (&ldquo;grade inflation&rdquo;) while carrying an injected upstream prerequisite misconception.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={cohortSize}
              onChange={(e) => setCohortSize(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
            >
              <option value={200}>200 Students</option>
              <option value={500}>500 Students</option>
              <option value={1000}>1,000 Students</option>
            </select>
            <input
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value) || 20261211)}
              className="w-28 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-mono text-slate-800"
              aria-label="Simulation seed"
            />
            <button
              onClick={() => setRunNonce((n) => n + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 text-xs font-semibold"
            >
              <Play className="w-3.5 h-3.5" /> Re-run Simulation
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>
          </div>
        </div>

        {/* Metrics Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wide text-[11px]">
                <th className="py-2.5 pr-4">Diagnostic Policy</th>
                <th className="py-2.5 px-4">Root-Cause Accuracy</th>
                <th className="py-2.5 px-4">Avg Questions to Diagnose</th>
                <th className="py-2.5 pl-4">Surface-A False-Mastery Catch Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.policies.map((p, idx) => (
                <tr key={p.policyName} className={idx === 0 ? 'bg-blue-50/50 font-semibold text-slate-900' : 'text-slate-700'}>
                  <td className="py-3 pr-4">{p.policyName}</td>
                  <td className="py-3 px-4 font-mono">{p.rootLocalizationAccuracyPct}%</td>
                  <td className="py-3 px-4 font-mono">{p.avgQuestionsToDiagnose}</td>
                  <td className="py-3 pl-4 font-mono">{p.falseMasteryCatchRatePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Visual Comparison Bars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {[
            {
              title: 'Root-Cause Localization Accuracy',
              unit: '%',
              max: 100,
              val: (p: typeof report.policies[0]) => p.rootLocalizationAccuracyPct,
            },
            {
              title: 'False-Mastery Catch Rate',
              unit: '%',
              max: 100,
              val: (p: typeof report.policies[0]) => p.falseMasteryCatchRatePct,
            },
            {
              title: 'Questions Needed (Lower is Better)',
              unit: ' Qs',
              max: 10,
              val: (p: typeof report.policies[0]) => p.avgQuestionsToDiagnose,
            },
          ].map((chart) => (
            <div key={chart.title} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
              <div className="text-xs font-semibold text-slate-800">{chart.title}</div>
              {report.policies.map((p, idx) => {
                const v = chart.val(p);
                const pct = Math.min(100, (v / chart.max) * 100);
                const barColor = idx === 0 ? 'bg-blue-600' : idx === 1 ? 'bg-amber-500' : 'bg-slate-400';
                return (
                  <div key={p.policyName} className="space-y-1 text-[11px]">
                    <div className="flex justify-between text-slate-700">
                      <span className="truncate pr-2">{p.policyName}</span>
                      <span className="font-mono font-bold">
                        {v}
                        {chart.unit}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
