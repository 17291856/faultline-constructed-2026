import {
  DAG_NODES,
  DIAGNOSTIC_PROBES,
  MISCONCEPTIONS,
  MISCONCEPTION_MAP,
  NODE_MAP,
  type DiagnosticProbe,
  type DomainId,
  type Misconception,
  type SandboxId,
} from './dag.ts';

export type NodeStatus = 'verified' | 'fragile' | 'root_fault' | 'unknown';

export interface DiagnosisEvent {
  probeId: string;
  probeTitle: string;
  targetNodeId: string;
  optionId: string;
  isCorrect: boolean;
  misconceptionId?: string;
  explanation: string;
  propagatedNodes: string[];
  infoGainBits: number;
}

export interface DiagnosticState {
  mastery: Record<string, number>;
  misconceptionRisk: Record<string, number>;
  answeredProbeIds: string[];
  surfacePasses: Record<string, number>;
  diagnosticPasses: Record<string, number>;
  diagnosticFails: Record<string, number>;
  repairedSandboxes: Record<SandboxId, boolean>;
  history: DiagnosisEvent[];
}

export interface RankedProbe {
  probe: DiagnosticProbe;
  infoGainBits: number;
  reason: string;
}

const clampProb = (p: number) => Math.max(0.02, Math.min(0.98, p));

export function binaryEntropy(p: number): number {
  const c = clampProb(p);
  return -(c * Math.log2(c) + (1 - c) * Math.log2(1 - c));
}

export function bayesUpdate(prior: number, isCorrect: boolean, pCorrectIfMastered: number, pCorrectIfUnmastered: number): number {
  const p = clampProb(prior);
  const likelihoodTrue = isCorrect ? pCorrectIfMastered : 1 - pCorrectIfMastered;
  const likelihoodFalse = isCorrect ? pCorrectIfUnmastered : 1 - pCorrectIfUnmastered;
  const num = p * likelihoodTrue;
  const den = num + (1 - p) * likelihoodFalse;
  return clampProb(den === 0 ? p : num / den);
}

function discriminationFor(probe: DiagnosticProbe): { pKnown: number; pUnknown: number } {
  if (probe.kind === 'surface') {
    // Routine worksheet questions have a high surface-memorization pass rate even when unmastered.
    return { pKnown: 0.9, pUnknown: 0.58 };
  }
  return { pKnown: 0.92, pUnknown: 0.12 };
}

export function createInitialState(): DiagnosticState {
  const mastery: Record<string, number> = {};
  const surfacePasses: Record<string, number> = {};
  const diagnosticPasses: Record<string, number> = {};
  const diagnosticFails: Record<string, number> = {};
  for (const node of DAG_NODES) {
    mastery[node.id] = 0.5;
    surfacePasses[node.id] = 0;
    diagnosticPasses[node.id] = 0;
    diagnosticFails[node.id] = 0;
  }
  const misconceptionRisk: Record<string, number> = {};
  for (const m of MISCONCEPTIONS) {
    misconceptionRisk[m.id] = 0.08;
  }
  return {
    mastery,
    misconceptionRisk,
    answeredProbeIds: [],
    surfacePasses,
    diagnosticPasses,
    diagnosticFails,
    repairedSandboxes: {
      'base-rate': false,
      calculus: false,
      'big-o': false,
    },
    history: [],
  };
}

function getAncestorsToRoot(startId: string, rootId: string): string[] {
  const visited = new Set<string>();
  const path: string[] = [];
  let cur: string | undefined = startId;
  while (cur && !visited.has(cur)) {
    visited.add(cur);
    path.push(cur);
    if (cur === rootId) break;
    const node = NODE_MAP.get(cur);
    cur = node?.parents[0];
  }
  return path;
}

export function computeProbeInfoGain(state: DiagnosticState, probe: DiagnosticProbe): number {
  const targetPrior = state.mastery[probe.targetNodeId] ?? 0.5;
  const { pKnown, pUnknown } = discriminationFor(probe);

  const pPass = targetPrior * pKnown + (1 - targetPrior) * pUnknown;
  const postPass = bayesUpdate(targetPrior, true, pKnown, pUnknown);
  const postFail = bayesUpdate(targetPrior, false, pKnown, pUnknown);
  const expectedPostEntropy = pPass * binaryEntropy(postPass) + (1 - pPass) * binaryEntropy(postFail);
  let ig = Math.max(0, binaryEntropy(targetPrior) - expectedPostEntropy);

  // Bonus information value if upstream parent uncertainty is high (diagnostic bridge effect)
  const node = NODE_MAP.get(probe.targetNodeId);
  const parentId = node?.parents[0];
  if (parentId) {
    const parentUncertainty = binaryEntropy(state.mastery[parentId] ?? 0.5);
    ig += 0.28 * parentUncertainty * (probe.kind === 'diagnostic' ? 1 : 0.35);
  }
  // Upstream root-cause tracing: if a child node failed diagnostically and this probe tests its unverified parent, prioritize it!
  if (probe.kind === 'diagnostic') {
    const hasFailedChild = DAG_NODES.some(
      (child) =>
        child.parents.includes(probe.targetNodeId) &&
        ((state.diagnosticFails[child.id] ?? 0) > 0 || (state.mastery[child.id] ?? 0.5) < 0.42)
    );
    if (hasFailedChild && (state.diagnosticPasses[probe.targetNodeId] ?? 0) === 0) {
      ig += 0.65;
    }
    // Prefer high-layer diagnostic probes on first pass when no faults are found yet (binary-search style bisection!)
    if (state.history.length === 0 && (node?.layer ?? 0) === 2) {
      ig += 0.22;
    }
  }
  // Penalize redundant surface-only probe if surface pass already recorded
  if (probe.kind === 'surface' && (state.surfacePasses[probe.targetNodeId] ?? 0) > 0) {
    ig *= 0.25;
  }
  return Number(ig.toFixed(4));
}

export function rankNextProbes(state: DiagnosticState, domainFilter?: DomainId | 'all'): RankedProbe[] {
  const answered = new Set(state.answeredProbeIds);
  const candidates = DIAGNOSTIC_PROBES.filter((p) => {
    if (answered.has(p.id)) return false;
    if (domainFilter && domainFilter !== 'all') {
      return NODE_MAP.get(p.targetNodeId)?.domain === domainFilter;
    }
    return true;
  });

  return candidates
    .map((probe) => {
      const ig = computeProbeInfoGain(state, probe);
      const node = NODE_MAP.get(probe.targetNodeId);
      const reason =
        probe.kind === 'diagnostic'
          ? `Highest conceptual split on ${probe.targetNodeId} (${node?.shortTitle}) + upstream prerequisite check`
          : `Baseline recall check on ${probe.targetNodeId} (${node?.shortTitle})`;
      return { probe, infoGainBits: ig, reason };
    })
    .sort((a, b) => b.infoGainBits - a.infoGainBits);
}

export function answerProbe(state: DiagnosticState, probe: DiagnosticProbe, optionId: string): DiagnosticState {
  const option = probe.options.find((o) => o.id === optionId);
  if (!option) return state;

  const next: DiagnosticState = {
    mastery: { ...state.mastery },
    misconceptionRisk: { ...state.misconceptionRisk },
    answeredProbeIds: state.answeredProbeIds.includes(probe.id)
      ? [...state.answeredProbeIds]
      : [...state.answeredProbeIds, probe.id],
    surfacePasses: { ...state.surfacePasses },
    diagnosticPasses: { ...state.diagnosticPasses },
    diagnosticFails: { ...state.diagnosticFails },
    repairedSandboxes: { ...state.repairedSandboxes },
    history: [...state.history],
  };

  const ig = computeProbeInfoGain(state, probe);
  const { pKnown, pUnknown } = discriminationFor(probe);
  const targetId = probe.targetNodeId;
  next.mastery[targetId] = bayesUpdate(next.mastery[targetId] ?? 0.5, option.isCorrect, pKnown, pUnknown);

  const propagatedNodes: string[] = [targetId];

  if (option.isCorrect) {
    if (probe.kind === 'surface') {
      next.surfacePasses[targetId] = (next.surfacePasses[targetId] ?? 0) + 1;
    } else {
      next.diagnosticPasses[targetId] = (next.diagnosticPasses[targetId] ?? 0) + 1;
      for (const m of MISCONCEPTIONS) {
        if (m.nodeId === targetId) {
          next.misconceptionRisk[m.id] = clampProb((next.misconceptionRisk[m.id] ?? 0.08) * 0.45);
        }
      }
      // Subtle upward reinforcement along direct parent if diagnostic probe passed
      const parentId = NODE_MAP.get(targetId)?.parents[0];
      if (parentId) {
        next.mastery[parentId] = clampProb((next.mastery[parentId] ?? 0.5) + 0.07);
        propagatedNodes.push(parentId);
      }
    }
  } else {
    if (probe.kind === 'diagnostic') {
      next.diagnosticFails[targetId] = (next.diagnosticFails[targetId] ?? 0) + 1;
    }
    const misconception = option.misconceptionId ? MISCONCEPTION_MAP.get(option.misconceptionId) : undefined;
    if (misconception) {
      next.misconceptionRisk[misconception.id] = bayesUpdate(
        next.misconceptionRisk[misconception.id] ?? 0.08,
        true,
        0.88,
        0.12
      );
      const chain = getAncestorsToRoot(targetId, misconception.rootPrereqId);
      for (let i = 1; i < chain.length; i += 1) {
        const ancestorId = chain[i];
        const isRoot = ancestorId === misconception.rootPrereqId;
        const penalty = isRoot ? 0.48 : 0.7;
        next.mastery[ancestorId] = clampProb((next.mastery[ancestorId] ?? 0.5) * penalty);
        propagatedNodes.push(ancestorId);
      }
    }
  }

  next.history.push({
    probeId: probe.id,
    probeTitle: probe.title,
    targetNodeId: targetId,
    optionId,
    isCorrect: option.isCorrect,
    misconceptionId: option.misconceptionId,
    explanation: option.explanation,
    propagatedNodes,
    infoGainBits: ig,
  });

  return next;
}

export function applyTransferSuccess(state: DiagnosticState, sandboxId: SandboxId): DiagnosticState {
  const next: DiagnosticState = {
    mastery: { ...state.mastery },
    misconceptionRisk: { ...state.misconceptionRisk },
    answeredProbeIds: [...state.answeredProbeIds],
    surfacePasses: { ...state.surfacePasses },
    diagnosticPasses: { ...state.diagnosticPasses },
    diagnosticFails: { ...state.diagnosticFails },
    repairedSandboxes: { ...state.repairedSandboxes, [sandboxId]: true },
    history: [...state.history],
  };

  for (const node of DAG_NODES) {
    if (node.sandboxId === sandboxId) {
      next.mastery[node.id] = Math.max(next.mastery[node.id] ?? 0.5, 0.86);
      next.diagnosticPasses[node.id] = (next.diagnosticPasses[node.id] ?? 0) + 1;
      next.diagnosticFails[node.id] = 0;
    }
  }
  for (const m of MISCONCEPTIONS) {
    if (m.sandboxId === sandboxId) {
      next.misconceptionRisk[m.id] = 0.04;
    }
  }
  return next;
}

export function getActiveMisconceptions(state: DiagnosticState, threshold = 0.35): Array<Misconception & { risk: number }> {
  return MISCONCEPTIONS.map((m) => ({ ...m, risk: state.misconceptionRisk[m.id] ?? 0 }))
    .filter((m) => m.risk >= threshold)
    .sort((a, b) => b.risk - a.risk);
}

export function classifyNodeStatus(nodeId: string, state: DiagnosticState): NodeStatus {
  const m = state.mastery[nodeId] ?? 0.5;
  const active = getActiveMisconceptions(state, 0.35);
  const flaggedAsRoot = active.some((x) => x.rootPrereqId === nodeId);
  const flaggedOnNode = active.some((x) => x.nodeId === nodeId);
  const touched =
    state.history.some((h) => h.propagatedNodes.includes(nodeId)) ||
    (state.repairedSandboxes[NODE_MAP.get(nodeId)?.sandboxId ?? 'base-rate'] ?? false);

  if (flaggedAsRoot || (m < 0.42 && flaggedOnNode)) return 'root_fault';
  if (m >= 0.78 && !flaggedOnNode) return 'verified';
  if (touched || (state.surfacePasses[nodeId] ?? 0) > 0 || flaggedOnNode || m < 0.78) {
    if (!touched && Math.abs(m - 0.5) < 0.001) return 'unknown';
    return m < 0.42 ? 'root_fault' : 'fragile';
  }
  return 'unknown';
}

export function getTopRecommendedSandbox(state: DiagnosticState): SandboxId {
  const topFault = getActiveMisconceptions(state, 0.35)[0];
  if (topFault) return topFault.sandboxId;
  return 'base-rate';
}

export type DemoPersonaId = 'fresh' | 'surface-a-prob' | 'calc-sign-swapper' | 'algo-crossover';

export function buildDemoPersonaState(persona: DemoPersonaId): DiagnosticState {
  let state = createInitialState();
  if (persona === 'fresh') return state;

  const sequenceByPersona: Record<Exclude<DemoPersonaId, 'fresh'>, Array<[string, string]>> = {
    'surface-a-prob': [
      ['Q_P1_SURF', 'a'], // Correct routine percent
      ['Q_P2_SURF', 'a'], // Correct notation
      ['Q_P3_SURF', 'a'], // Correct Bayes formula recall
      ['Q_P3_DIAG', 'b'], // Fails rare-disease base rate (M03 -> root P1)
    ],
    'calc-sign-swapper': [
      ['Q_C1_SURF', 'a'], // Correct secant formula
      ['Q_C2_SURF', 'a'], // Correct power rule
      ['Q_C3_DIAG', 'b'], // Reads decreasing positive f'(x) as f decreasing (M10 -> root C2)
    ],
    'algo-crossover': [
      ['Q_A1_SURF', 'a'], // Correct sequential loop count
      ['Q_A2_SURF', 'a'], // Correct dominant term
      ['Q_A2_DIAG', 'b'], // Claims O(n log n) always beats O(n^2) even at n=20 (M15 -> root A2)
    ],
  };

  const probeById = new Map(DIAGNOSTIC_PROBES.map((p) => [p.id, p]));
  for (const [probeId, optionId] of sequenceByPersona[persona]) {
    const probe = probeById.get(probeId);
    if (probe) state = answerProbe(state, probe, optionId);
  }
  return state;
}
