import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import { DOMAIN_META, MISCONCEPTION_MAP, NODE_MAP, type DomainId, type SandboxId } from '../engine/dag.ts';
import {
  getActiveMisconceptions,
  rankNextProbes,
  type DiagnosticState,
} from '../engine/inference.ts';

interface DiagnosticPanelProps {
  state: DiagnosticState;
  activeDomain: DomainId | 'all';
  selectedNodeId: string | null;
  onDomainChange: (d: DomainId | 'all') => void;
  onAnswerProbe: (probeId: string, optionId: string) => void;
  onLaunchRepair: (sandboxId: SandboxId) => void;
}

export const DiagnosticPanel: React.FC<DiagnosticPanelProps> = ({
  state,
  activeDomain,
  selectedNodeId,
  onDomainChange,
  onAnswerProbe,
  onLaunchRepair,
}) => {
  const ranked = rankNextProbes(state, activeDomain);
  // If user clicked a node, surface its unanswered probe first if available, else entropy pick
  const nodePreferred = selectedNodeId
    ? ranked.find((r) => r.probe.targetNodeId === selectedNodeId)
    : undefined;
  const activeRanked = nodePreferred ?? ranked[0];
  const activeMisconceptions = getActiveMisconceptions(state, 0.35);
  const topFault = activeMisconceptions[0];
  const lastEvent = state.history[state.history.length - 1];
  const selectedNode = selectedNodeId ? NODE_MAP.get(selectedNodeId) : null;

  return (
    <div className="space-y-4">
      {/* Domain Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['all', 'probability', 'calculus', 'algorithms'] as const).map((dom) => (
          <button
            key={dom}
            onClick={() => onDomainChange(dom)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              activeDomain === dom
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {dom === 'all' ? 'All 3 STEM Pillars' : DOMAIN_META[dom].label}
          </button>
        ))}
      </div>

      {/* Selected node inspector if clicked */}
      {selectedNode && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs flex items-center justify-between gap-3">
          <div>
            <span className="font-mono font-bold text-slate-900 mr-2">{selectedNode.id}</span>
            <span className="font-semibold text-slate-900">{selectedNode.title}</span>
            <p className="text-slate-500 mt-0.5">{selectedNode.description}</p>
          </div>
          <button
            onClick={() => onLaunchRepair(selectedNode.sandboxId)}
            className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
          >
            Open Sandbox <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Active Root Misconception Alert */}
      {topFault && (
        <div className="rounded-xl border border-red-200 bg-red-50/90 p-4 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded bg-red-600 text-white">
                    Root Fault Localized: {topFault.rootPrereqId}
                  </span>
                  <span className="text-xs font-semibold text-red-800">
                    {Math.round(topFault.risk * 100)}% Posterior Confidence
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 mt-1">
                  [{topFault.id}] {topFault.name}
                </h3>
                <p className="text-xs text-slate-700 mt-1">{topFault.diagnosisText}</p>
                <p className="text-xs text-red-700/90 mt-1">
                  <strong>Why traditional grades miss it:</strong> {topFault.surfaceTrap}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => onLaunchRepair(topFault.sandboxId)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2.5 transition shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            Repair via Interactive Counterexample ({DOMAIN_META[NODE_MAP.get(topFault.nodeId)!.domain].sandboxName})
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Last Probe Feedback */}
      {lastEvent && (
        <div
          className={`rounded-xl border p-3.5 text-xs ${
            lastEvent.isCorrect
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
              : 'border-amber-200 bg-amber-50/70 text-amber-950'
          }`}
        >
          <div className="flex items-center justify-between gap-2 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              {lastEvent.isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              )}
              Last Step ({lastEvent.targetNodeId} • {lastEvent.probeTitle})
            </span>
            <span className="font-mono text-[11px] text-slate-600">
              Propagated: {lastEvent.propagatedNodes.join(' → ')}
            </span>
          </div>
          <p className="mt-1 text-slate-700">{lastEvent.explanation}</p>
          {lastEvent.misconceptionId && (
            <p className="mt-1 font-medium text-red-700">
              Triggered Misconception: {lastEvent.misconceptionId} —{' '}
              {MISCONCEPTION_MAP.get(lastEvent.misconceptionId)?.name}
            </p>
          )}
        </div>
      )}

      {/* Next Adaptive Probe Card */}
      {activeRanked ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded uppercase ${
                  activeRanked.probe.kind === 'diagnostic'
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {activeRanked.probe.kind === 'diagnostic' ? 'Diagnostic Probe' : 'Surface Recall'}
              </span>
              <span className="text-xs font-mono font-semibold text-slate-600">
                Node {activeRanked.probe.targetNodeId}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
              IG = {activeRanked.infoGainBits.toFixed(3)} bits
            </span>
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Why chosen: {activeRanked.reason}</span>
            </div>
            <h3 className="text-base font-semibold text-slate-900 leading-snug">
              {activeRanked.probe.prompt}
            </h3>
          </div>

          <div className="space-y-2">
            {activeRanked.probe.options.map((opt, idx) => (
              <button
                key={opt.id}
                onClick={() => onAnswerProbe(activeRanked.probe.id, opt.id)}
                className="w-full text-left rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 px-4 py-3 text-sm text-slate-800 transition flex items-start gap-3 group"
              >
                <span className="font-mono text-xs font-bold text-slate-400 group-hover:text-blue-600 mt-0.5">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <span>{opt.text}</span>
              </button>
            ))}
          </div>

          {/* Runner-up probes */}
          {ranked.length > 1 && (
            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-medium text-slate-600">Next entropy candidates:</span>
              {ranked.slice(1, 4).map((r) => (
                <span key={r.probe.id} className="font-mono">
                  {r.probe.targetNodeId} ({r.probe.kind === 'diagnostic' ? 'diag' : 'surf'}: {r.infoGainBits.toFixed(2)}b)
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
          All probes in this domain scope are complete. Review node statuses or test your intuition in the Repair Sandboxes & Evaluation Benchmark.
        </div>
      )}
    </div>
  );
};
