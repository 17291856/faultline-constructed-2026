import { useState } from 'react';
import { Activity, BarChart3, GitBranch, RotateCcw, Sliders } from 'lucide-react';
import { ConceptGraph } from './components/ConceptGraph.tsx';
import { DiagnosticPanel } from './components/DiagnosticPanel.tsx';
import { EvaluationLab } from './components/EvaluationLab.tsx';
import { RepairSandbox } from './components/RepairSandbox.tsx';
import { DIAGNOSTIC_PROBES, type DomainId, type SandboxId } from './engine/dag.ts';
import {
  answerProbe,
  applyTransferSuccess,
  buildDemoPersonaState,
  createInitialState,
  getActiveMisconceptions,
  getTopRecommendedSandbox,
  type DemoPersonaId,
  type DiagnosticState,
} from './engine/inference.ts';

type TabId = 'diagnose' | 'repair' | 'evaluate';

export function App() {
  const [tab, setTab] = useState<TabId>('diagnose');
  const [persona, setPersona] = useState<DemoPersonaId>('surface-a-prob');
  const [state, setState] = useState<DiagnosticState>(() => buildDemoPersonaState('surface-a-prob'));
  const [activeDomain, setActiveDomain] = useState<DomainId | 'all'>('probability');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('P1');
  const [activeSandbox, setActiveSandbox] = useState<SandboxId>('base-rate');

  const handleLoadPersona = (nextPersona: DemoPersonaId) => {
    setPersona(nextPersona);
    const nextState = buildDemoPersonaState(nextPersona);
    setState(nextState);
    if (nextPersona === 'surface-a-prob') {
      setActiveDomain('probability');
      setSelectedNodeId('P1');
      setActiveSandbox('base-rate');
    } else if (nextPersona === 'calc-sign-swapper') {
      setActiveDomain('calculus');
      setSelectedNodeId('C2');
      setActiveSandbox('calculus');
    } else if (nextPersona === 'algo-crossover') {
      setActiveDomain('algorithms');
      setSelectedNodeId('A2');
      setActiveSandbox('big-o');
    } else {
      setActiveDomain('all');
      setSelectedNodeId(null);
      setActiveSandbox('base-rate');
    }
  };

  const handleAnswerProbe = (probeId: string, optionId: string) => {
    const probe = DIAGNOSTIC_PROBES.find((p) => p.id === probeId);
    if (!probe) return;
    const nextState = answerProbe(state, probe, optionId);
    setState(nextState);
    setActiveSandbox(getTopRecommendedSandbox(nextState));
  };

  const handleLaunchRepair = (sandboxId: SandboxId) => {
    setActiveSandbox(sandboxId);
    setTab('repair');
  };

  const handleTransferPassed = (sandboxId: SandboxId) => {
    setState((prev) => applyTransferSuccess(prev, sandboxId));
  };

  const activeFaultCount = getActiveMisconceptions(state, 0.35).length;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Blueprint Bar */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <GitBranch className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-900">FaultLine</h1>
                <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  ConstructEd 2026
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Expose hidden prerequisite faults behind surface scores &bull; Repair via counterexample sandboxes
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-medium text-slate-600">Demo State:</label>
            <select
              value={persona}
              onChange={(e) => handleLoadPersona(e.target.value as DemoPersonaId)}
              className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
            >
              <option value="surface-a-prob">Surface-A Student (Base-Rate Fault)</option>
              <option value="calc-sign-swapper">Calculus Sign-Swapper</option>
              <option value="algo-crossover">Big-O Constant-Blind Student</option>
              <option value="fresh">Blank 12-Node Diagnostic</option>
            </select>
            <button
              onClick={() => {
                setPersona('fresh');
                setState(createInitialState());
                setSelectedNodeId(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 hover:bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600"
              title="Reset Diagnostic DAG"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 border-t border-slate-100">
          {(
            [
              ['diagnose', '1. Diagnostic Lab', Activity, activeFaultCount > 0 ? `${activeFaultCount} fault` : undefined],
              ['repair', '2. Counterexample Repair', Sliders, undefined],
              ['evaluate', '3. 500-Student Benchmark', BarChart3, undefined],
            ] as const
          ).map(([id, label, Icon, badge]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition ${
                tab === id
                  ? 'border-blue-600 text-blue-700 bg-blue-50/40'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
              {badge && (
                <span className="rounded-full bg-red-100 text-red-700 px-1.5 py-0.5 text-[10px] font-bold">
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        {tab === 'diagnose' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-7">
              <ConceptGraph
                state={state}
                selectedNodeId={selectedNodeId}
                onSelectNode={(id) => setSelectedNodeId(id)}
                activeDomain={activeDomain}
              />
            </div>
            <div className="xl:col-span-5">
              <DiagnosticPanel
                state={state}
                activeDomain={activeDomain}
                selectedNodeId={selectedNodeId}
                onDomainChange={setActiveDomain}
                onAnswerProbe={handleAnswerProbe}
                onLaunchRepair={handleLaunchRepair}
              />
            </div>
          </div>
        )}

        {tab === 'repair' && (
          <RepairSandbox
            activeSandbox={activeSandbox}
            state={state}
            onSelectSandbox={setActiveSandbox}
            onTransferPassed={handleTransferPassed}
          />
        )}

        {tab === 'evaluate' && <EvaluationLab />}
      </main>
    </div>
  );
}

export default App;
