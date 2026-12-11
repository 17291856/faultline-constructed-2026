import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sliders, Sparkles } from 'lucide-react';
import { TRANSFER_PROBES, type SandboxId } from '../engine/dag.ts';
import type { DiagnosticState } from '../engine/inference.ts';

interface RepairSandboxProps {
  activeSandbox: SandboxId;
  state: DiagnosticState;
  onSelectSandbox: (s: SandboxId) => void;
  onTransferPassed: (s: SandboxId) => void;
}

const BaseRateSandbox: React.FC = () => {
  const [prevalencePct, setPrevalencePct] = useState(1); // 1% = 10 of 1,000
  const [sensitivityPct, setSensitivityPct] = useState(99);
  const [falsePositivePct, setFalsePositivePct] = useState(5);

  const stats = useMemo(() => {
    const total = 1000;
    const sick = Math.max(1, Math.round((total * prevalencePct) / 100));
    const healthy = total - sick;
    const tp = Math.round((sick * sensitivityPct) / 100);
    const fn = sick - tp;
    const fp = Math.round((healthy * falsePositivePct) / 100);
    const tn = healthy - fp;
    const totalPos = tp + fp;
    const ppv = totalPos > 0 ? (tp / totalPos) * 100 : 0;
    return { sick, healthy, tp, fn, fp, tn, totalPos, ppv };
  }, [prevalencePct, sensitivityPct, falsePositivePct]);

  // Build 1000 dots ordered: TP (crimson/emerald), FN (amber), FP (rose outline/pink), TN (slate-200)
  const dots = useMemo(() => {
    const arr: Array<'tp' | 'fn' | 'fp' | 'tn'> = [];
    for (let i = 0; i < stats.tp; i += 1) arr.push('tp');
    for (let i = 0; i < stats.fn; i += 1) arr.push('fn');
    for (let i = 0; i < stats.fp; i += 1) arr.push('fp');
    while (arr.length < 1000) arr.push('tn');
    return arr;
  }, [stats]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Counterexample 1: The 1,000-Person Base-Rate Grid
          </h3>
          <p className="text-xs text-slate-600">
            Drag prevalence down to 1% with a &ldquo;99% accurate&rdquo; test—watch false alarms outnumber real cases 5-to-1.
          </p>
        </div>
        <button
          onClick={() => {
            setPrevalencePct(1);
            setSensitivityPct(99);
            setFalsePositivePct(5);
          }}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg px-2.5 py-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset 1% Paradox
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-4 bg-slate-50 rounded-xl p-4 border border-slate-200">
          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>Disease Prevalence (Base Rate)</span>
              <span className="font-mono font-bold text-blue-700">{prevalencePct}% ({stats.sick}/1000)</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={30}
              step={0.5}
              value={prevalencePct}
              onChange={(e) => setPrevalencePct(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>Test Sensitivity P(+ | Disease)</span>
              <span className="font-mono font-bold text-emerald-700">{sensitivityPct}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={100}
              step={1}
              value={sensitivityPct}
              onChange={(e) => setSensitivityPct(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>False-Positive Rate P(+ | Healthy)</span>
              <span className="font-mono font-bold text-amber-700">{falsePositivePct}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={25}
              step={1}
              value={falsePositivePct}
              onChange={(e) => setFalsePositivePct(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </label>

          <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-1.5">
            <div className="text-xs text-slate-500 uppercase font-semibold tracking-wide">
              True Posterior P(Disease | +)
            </div>
            <div className="text-3xl font-mono font-extrabold text-slate-900">
              {stats.ppv.toFixed(1)}%
            </div>
            <p className="text-xs text-slate-600">
              Out of <strong>{stats.totalPos}</strong> positive alarms: <span className="text-emerald-700 font-semibold">{stats.tp} true positives</span> vs.{' '}
              <span className="text-rose-600 font-semibold">{stats.fp} false alarms</span>.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex flex-wrap gap-3 text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" /> True Positive ({stats.tp})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> False Alarm ({stats.fp})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" /> Missed ({stats.fn})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-200" /> Healthy Negative ({stats.tn})
            </span>
          </div>
          <div className="grid gap-[2px]" style={{ gridTemplateColumns: 'repeat(40, minmax(0, 1fr))' }}>
            {dots.map((kind, i) => (
              <div
                key={i}
                className={`aspect-square rounded-[1px] ${
                  kind === 'tp'
                    ? 'bg-emerald-600'
                    : kind === 'fp'
                    ? 'bg-rose-500'
                    : kind === 'fn'
                    ? 'bg-amber-400'
                    : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const CalculusSandbox: React.FC = () => {
  // Curve f(x) = -0.35*(x-2)^2 + 1.5 -> rises before x=2, even when f(x) < 0!
  // Let's use f(x) = 0.25*x^3 - 0.9*x^2 + 0.2*x - 0.5 or clean parabola f(x) = 0.6*(x-3)^2 - 3 so at x=4: f(4)=-2.4 < 0 while f'(4)=+1.2 > 0!
  // Better: f(x) = -0.2*(x-4)^2 + 2.2 on [0, 6]:
  // f'(x) = -0.4*(x-4) -> decreasing line from +1.6 (at x=0) down to 0 (at x=4) and negative after 4!
  // Meanwhile on [0, 4], f'(x) is DECREASING yet POSITIVE, and f(0) = -1.0 < 0 while climbing! That exposes BOTH M08 and M10 at once!
  const [xVal, setXVal] = useState(1.2);
  const f = (x: number) => -0.25 * (x - 4) * (x - 4) + 2.4;
  const df = (x: number) => -0.5 * (x - 4);

  const fx = f(xVal);
  const dfx = df(xVal);

  const mapX = (x: number) => 45 + (x / 6) * 430;
  const mapY = (y: number) => 150 - y * 30;

  const fPath = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= 6; x += 0.1) {
      pts.push(`${x === 0 ? 'M' : 'L'} ${mapX(x).toFixed(1)} ${mapY(f(x)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const dfPath = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= 6; x += 0.1) {
      pts.push(`${x === 0 ? 'M' : 'L'} ${mapX(x).toFixed(1)} ${mapY(df(x)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  // Tangent line segment around xVal
  const xA = Math.max(0, xVal - 1.1);
  const xB = Math.min(6, xVal + 1.1);
  const yA = fx + dfx * (xA - xVal);
  const yB = fx + dfx * (xB - xVal);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900">
          Counterexample 2: Curve Height f(x) vs. Tangent Slope f&prime;(x)
        </h3>
        <p className="text-xs text-slate-600">
          Scrub <span className="font-mono">x</span> across <span className="font-mono">[0, 4]</span>: notice the dashed slope graph <span className="font-mono">f&prime;(x)</span> is falling—yet because <span className="font-mono">f&prime;(x) &gt; 0</span>, <span className="font-mono">f(x)</span> is STILL rising (even below the x-axis!).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-3">
          <svg viewBox="0 0 510 260" className="w-full h-auto">
            {/* Axes */}
            <line x1={45} y1={mapY(0)} x2={485} y2={mapY(0)} stroke="#94A3B8" strokeWidth={1.2} />
            <line x1={45} y1={20} x2={45} y2={240} stroke="#94A3B8" strokeWidth={1.2} />
            <text x={488} y={mapY(0) + 4} fontSize="11" fill="#64748B">x</text>
            <text x={36} y={24} fontSize="11" fill="#64748B">y</text>

            {/* Curves */}
            <path d={fPath} fill="none" stroke="#0F172A" strokeWidth={2.5} />
            <path d={dfPath} fill="none" stroke="#0D9488" strokeWidth={2} strokeDasharray="5 4" />

            {/* Tangent line */}
            <line
              x1={mapX(xA)}
              y1={mapY(yA)}
              x2={mapX(xB)}
              y2={mapY(yB)}
              stroke="#DC2626"
              strokeWidth={2}
            />

            {/* Vertical guide */}
            <line
              x1={mapX(xVal)}
              y1={20}
              x2={mapX(xVal)}
              y2={240}
              stroke="#CBD5E1"
              strokeDasharray="3 3"
            />
            <circle cx={mapX(xVal)} cy={mapY(fx)} r={5} fill="#0F172A" stroke="#FFFFFF" strokeWidth={1.5} />
            <circle cx={mapX(xVal)} cy={mapY(dfx)} r={5} fill="#0D9488" stroke="#FFFFFF" strokeWidth={1.5} />

            {/* Legend */}
            <rect x={315} y={12} width={165} height={50} rx={6} fill="#F8FAFC" stroke="#E2E8F0" />
            <line x1={325} y1={28} x2={348} y2={28} stroke="#0F172A" strokeWidth={2.5} />
            <text x={354} y={32} fontSize="11" fill="#0F172A">Value f(x)</text>
            <line x1={325} y1={47} x2={348} y2={47} stroke="#0D9488" strokeWidth={2} strokeDasharray="4 3" />
            <text x={354} y={51} fontSize="11" fill="#0D9488">Slope f&apos;(x)</text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-4 bg-slate-50 rounded-xl p-4 border border-slate-200">
          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>Inspect Point x</span>
              <span className="font-mono font-bold text-slate-900">x = {xVal.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={6}
              step={0.1}
              value={xVal}
              onChange={(e) => setXVal(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
          </label>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-white rounded-lg border border-slate-200 p-3">
              <div className="text-slate-500">Curve Height f(x)</div>
              <div className={`text-xl font-mono font-bold ${fx < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                {fx >= 0 ? `+${fx.toFixed(2)}` : fx.toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-500">{fx < 0 ? 'Below x-axis' : 'Above x-axis'}</div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-3">
              <div className="text-slate-500">Tangent Slope f&prime;(x)</div>
              <div className={`text-xl font-mono font-bold ${dfx > 0 ? 'text-emerald-700' : dfx < 0 ? 'text-rose-600' : 'text-amber-600'}`}>
                {dfx >= 0 ? `+${dfx.toFixed(2)}` : dfx.toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-500">
                {dfx > 0.05 ? 'f(x) is INCREASING' : dfx < -0.05 ? 'f(x) is DECREASING' : 'Turning point'}
              </div>
            </div>
          </div>

          <div className="text-xs bg-teal-50 border border-teal-200 text-teal-950 rounded-lg p-3">
            <strong>Key insight:</strong> Even at <span className="font-mono">x = 0.6</span> where <span className="font-mono">f(x) &lt; 0</span> AND <span className="font-mono">f&prime;(x)</span> is sloping downward, <span className="font-mono">f&prime;(x) = +1.70 &gt; 0</span> means <span className="font-mono">f(x)</span> is climbing upward.
          </div>
        </div>
      </div>
    </div>
  );
};

const BigOSandbox: React.FC = () => {
  const [c1, setC1] = useState(40); // c1 * n * log2(n)
  const [c2, setC2] = useState(2);  // c2 * n^2
  const [testN, setTestN] = useState(32);

  const algoA = (n: number) => Math.round(c1 * n * Math.log2(Math.max(2, n)));
  const algoB = (n: number) => Math.round(c2 * n * n);

  const crossoverN = useMemo(() => {
    for (let n = 4; n <= 2000; n += 1) {
      if (algoA(n) < algoB(n)) return n;
    }
    return null;
  }, [c1, c2]);

  const maxN = 300;
  const maxY = Math.max(algoA(maxN), algoB(maxN), 1000);
  const mapX = (n: number) => 50 + (n / maxN) * 430;
  const mapY = (y: number) => 225 - Math.min(1, y / maxY) * 195;

  const pathA = useMemo(() => {
    const pts: string[] = [];
    for (let n = 4; n <= maxN; n += 8) {
      pts.push(`${n === 4 ? 'M' : 'L'} ${mapX(n).toFixed(1)} ${mapY(algoA(n)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [c1, maxY]);

  const pathB = useMemo(() => {
    const pts: string[] = [];
    for (let n = 4; n <= maxN; n += 8) {
      pts.push(`${n === 4 ? 'M' : 'L'} ${mapX(n).toFixed(1)} ${mapY(algoB(n)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [c2, maxY]);

  const opsA = algoA(testN);
  const opsB = algoB(testN);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900">
          Counterexample 3: Big-O Crossover & Constant Factors
        </h3>
        <p className="text-xs text-slate-600">
          &ldquo;O(n log n) beats O(n&sup2;)&rdquo; only holds <em>after</em> the crossover point <span className="font-mono">n*</span>. Slide <span className="font-mono">n</span> below <span className="font-mono">n*</span> and watch quadratic run fewer operations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-3">
          <svg viewBox="0 0 510 255" className="w-full h-auto">
            <line x1={50} y1={225} x2={485} y2={225} stroke="#94A3B8" strokeWidth={1.2} />
            <line x1={50} y1={20} x2={50} y2={225} stroke="#94A3B8" strokeWidth={1.2} />
            <text x={485} y={240} fontSize="11" fill="#64748B">n</text>
            <text x={20} y={24} fontSize="11" fill="#64748B">ops</text>

            <path d={pathA} fill="none" stroke="#7C3AED" strokeWidth={2.5} />
            <path d={pathB} fill="none" stroke="#EA580C" strokeWidth={2.5} />

            {crossoverN && crossoverN <= maxN && (
              <g>
                <line x1={mapX(crossoverN)} y1={25} x2={mapX(crossoverN)} y2={225} stroke="#059669" strokeDasharray="4 3" />
                <text x={mapX(crossoverN) + 4} y={36} fontSize="11" fontWeight="700" fill="#059669">
                  n* = {crossoverN}
                </text>
              </g>
            )}

            <line x1={mapX(testN)} y1={25} x2={mapX(testN)} y2={225} stroke="#94A3B8" strokeDasharray="2 2" />
            <circle cx={mapX(testN)} cy={mapY(opsA)} r={4.5} fill="#7C3AED" />
            <circle cx={mapX(testN)} cy={mapY(opsB)} r={4.5} fill="#EA580C" />

            <rect x={280} y={12} width={198} height={50} rx={6} fill="#F8FAFC" stroke="#E2E8F0" />
            <line x1={290} y1={28} x2={312} y2={28} stroke="#7C3AED" strokeWidth={2.5} />
            <text x={318} y={32} fontSize="11" fill="#0F172A">c1 * n log2(n)</text>
            <line x1={290} y1={47} x2={312} y2={47} stroke="#EA580C" strokeWidth={2.5} />
            <text x={318} y={51} fontSize="11" fill="#0F172A">c2 * n^2</text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3.5 bg-slate-50 rounded-xl p-4 border border-slate-200">
          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>Test Input Size n</span>
              <span className="font-mono font-bold text-slate-900">n = {testN}</span>
            </div>
            <input
              type="range"
              min={8}
              max={300}
              step={4}
              value={testN}
              onChange={(e) => setTestN(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>O(n log n) Constant c1</span>
              <span className="font-mono font-bold text-violet-700">{c1}</span>
            </div>
            <input type="range" min={10} max={80} step={5} value={c1} onChange={(e) => setC1(Number(e.target.value))} className="w-full accent-violet-600" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>O(n&sup2;) Constant c2</span>
              <span className="font-mono font-bold text-orange-600">{c2}</span>
            </div>
            <input type="range" min={1} max={10} step={1} value={c2} onChange={(e) => setC2(Number(e.target.value))} className="w-full accent-orange-600" />
          </label>

          <div className="bg-white rounded-lg border border-slate-200 p-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-violet-700 font-semibold">{c1} n log2(n):</span>
              <span className="font-mono font-bold">{opsA.toLocaleString()} ops</span>
            </div>
            <div className="flex justify-between">
              <span className="text-orange-600 font-semibold">{c2} n&sup2;:</span>
              <span className="font-mono font-bold">{opsB.toLocaleString()} ops</span>
            </div>
            <div className="pt-1 border-t border-slate-100 font-semibold text-slate-800">
              Winner at n={testN}: {opsA < opsB ? 'O(n log n)' : 'O(n²) (smaller at this n!)'}{' '}
              {crossoverN ? `• Crossover n* = ${crossoverN}` : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RepairSandbox: React.FC<RepairSandboxProps> = ({
  activeSandbox,
  state,
  onSelectSandbox,
  onTransferPassed,
}) => {
  const [selectedOption, setSelectedOption] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});

  const transferProbe = TRANSFER_PROBES[activeSandbox];
  const isRepaired = state.repairedSandboxes[activeSandbox];

  const handleSubmitTransfer = () => {
    const pickedId = selectedOption[activeSandbox];
    const opt = transferProbe.options.find((o) => o.id === pickedId);
    if (!opt) return;
    if (opt.isCorrect) {
      setFeedback((prev) => ({ ...prev, [activeSandbox]: { ok: true, text: opt.explanation } }));
      onTransferPassed(activeSandbox);
    } else {
      setFeedback((prev) => ({ ...prev, [activeSandbox]: { ok: false, text: opt.explanation } }));
    }
  };

  return (
    <div className="space-y-5">
      {/* Sandbox Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['base-rate', '1. 1,000-Dot Base-Rate Grid'],
            ['calculus', '2. Curve vs. Derivative Lab'],
            ['big-o', '3. Big-O Crossover Plotter'],
          ] as Array<[SandboxId, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => onSelectSandbox(id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
              activeSandbox === id
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            {label}
            {state.repairedSandboxes[id] && (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            )}
          </button>
        ))}
      </div>

      {/* Active Sandbox */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-5">
        {activeSandbox === 'base-rate' && <BaseRateSandbox />}
        {activeSandbox === 'calculus' && <CalculusSandbox />}
        {activeSandbox === 'big-o' && <BigOSandbox />}
      </div>

      {/* Novel Transfer Check */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-800">
            <Sparkles className="w-4 h-4" />
            {transferProbe.title}
          </div>
          {isRepaired && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" /> DAG Pillar Verified
            </span>
          )}
        </div>

        <p className="text-sm font-medium text-slate-900">{transferProbe.prompt}</p>

        <div className="space-y-2">
          {transferProbe.options.map((opt) => (
            <label
              key={opt.id}
              className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs cursor-pointer transition ${
                selectedOption[activeSandbox] === opt.id
                  ? 'border-indigo-600 bg-white shadow-xs'
                  : 'border-indigo-200/70 bg-white/70 hover:bg-white'
              }`}
            >
              <input
                type="radio"
                name={`transfer-${activeSandbox}`}
                checked={selectedOption[activeSandbox] === opt.id}
                onChange={() => setSelectedOption((p) => ({ ...p, [activeSandbox]: opt.id }))}
                className="mt-0.5 accent-indigo-600"
              />
              <span className="text-slate-800">{opt.text}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleSubmitTransfer}
            disabled={!selectedOption[activeSandbox]}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-semibold px-4 py-2 transition"
          >
            Verify Transfer &amp; Repair DAG Node
          </button>
          {feedback[activeSandbox] && (
            <span
              className={`text-xs font-medium ${
                feedback[activeSandbox].ok ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {feedback[activeSandbox].text}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
