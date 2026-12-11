import { DAG_NODES, DIAGNOSTIC_PROBES, MISCONCEPTIONS, NODE_MAP, type DiagnosticProbe } from './dag.ts';
import {
  answerProbe,
  classifyNodeStatus,
  createInitialState,
  getActiveMisconceptions,
  rankNextProbes,
} from './inference.ts';

export interface PolicyMetrics {
  policyName: string;
  studentsSimulated: number;
  rootLocalizationAccuracyPct: number;
  avgQuestionsToDiagnose: number;
  falseMasteryCatchRatePct: number;
}

export interface BenchmarkReport {
  seed: number;
  cohortSize: number;
  generatedAtIso: string;
  policies: PolicyMetrics[];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface SyntheticStudent {
  domain: string;
  rootNodeId: string;
  misconceptionId: string;
  surfaceMemorizer: boolean;
}

function generateStudents(cohortSize: number, rand: () => number): SyntheticStudent[] {
  const students: SyntheticStudent[] = [];
  for (let i = 0; i < cohortSize; i += 1) {
    const m = MISCONCEPTIONS[Math.floor(rand() * MISCONCEPTIONS.length)];
    const domain = NODE_MAP.get(m.nodeId)?.domain ?? 'probability';
    students.push({
      domain,
      rootNodeId: m.rootPrereqId,
      misconceptionId: m.id,
      // 72% of students have memorized routine surface formulas ("grade inflation" cohort)
      surfaceMemorizer: rand() < 0.72,
    });
  }
  return students;
}

function simulateAnswer(student: SyntheticStudent, probe: DiagnosticProbe, rand: () => number): string {
  const targetNode = NODE_MAP.get(probe.targetNodeId);
  const sameDomain = targetNode?.domain === student.domain;
  const correctOpt = probe.options.find((o) => o.isCorrect)!;
  const wrongOpts = probe.options.filter((o) => !o.isCorrect);

  if (!sameDomain) {
    // Mastered unrelated domains except 6% random slip
    return rand() < 0.94 ? correctOpt.id : wrongOpts[0].id;
  }

  const rootLayer = NODE_MAP.get(student.rootNodeId)?.layer ?? 0;
  const targetLayer = targetNode?.layer ?? 0;
  const impacted = targetLayer >= rootLayer;

  if (!impacted) {
    return rand() < 0.92 ? correctOpt.id : wrongOpts[0].id;
  }

  if (probe.kind === 'surface' && student.surfaceMemorizer) {
    // Surface-A student passes routine memorized prompts 84% of the time despite root fault
    return rand() < 0.84 ? correctOpt.id : wrongOpts[0].id;
  }

  // On diagnostic probes touching the impacted chain, student mostly hits their injected misconception (85%)
  const matchingWrong = wrongOpts.find((o) => o.misconceptionId === student.misconceptionId) ?? wrongOpts[0];
  return rand() < 0.14 ? correctOpt.id : matchingWrong.id;
}

function runFaultLinePolicy(students: SyntheticStudent[], rand: () => number): PolicyMetrics {
  let localized = 0;
  let totalQuestions = 0;
  let surfaceMemCount = 0;
  let surfaceMemCaught = 0;

  for (const s of students) {
    if (s.surfaceMemorizer) surfaceMemCount += 1;
    let state = createInitialState();
    let qCount = 0;
    const maxQ = 8;

    while (qCount < maxQ) {
      const ranked = rankNextProbes(state, s.domain as 'probability' | 'calculus' | 'algorithms');
      if (ranked.length === 0) break;
      const pick = ranked[0].probe;
      const optId = simulateAnswer(s, pick, rand);
      state = answerProbe(state, pick, optId);
      qCount += 1;

      // Stop early once we have isolated a failing node whose direct parent is either absent (layer 0) or verified
      const domainFailingNodes = DAG_NODES.filter(
        (n) =>
          n.domain === s.domain &&
          ((state.diagnosticFails[n.id] ?? 0) > 0 || classifyNodeStatus(n.id, state) === 'root_fault')
      ).sort((a, b) => a.layer - b.layer);

      if (domainFailingNodes.length > 0) {
        const earliest = domainFailingNodes[0];
        const parentId = earliest.parents[0];
        if (!parentId || (state.diagnosticPasses[parentId] ?? 0) > 0) {
          break;
        }
      }
    }

    totalQuestions += qCount;
    const domainFailing = DAG_NODES.filter(
      (n) =>
        n.domain === s.domain &&
        ((state.diagnosticFails[n.id] ?? 0) > 0 || classifyNodeStatus(n.id, state) === 'root_fault')
    ).sort((a, b) => a.layer - b.layer);
    const topFault = getActiveMisconceptions(state, 0.35)[0];
    const predictedRoot = domainFailing[0]?.id ?? topFault?.rootPrereqId;

    if (predictedRoot === s.rootNodeId) localized += 1;
    if (s.surfaceMemorizer && (topFault !== undefined || domainFailing.length > 0)) surfaceMemCaught += 1;
  }

  return {
    policyName: 'FaultLine Entropy-DAG',
    studentsSimulated: students.length,
    rootLocalizationAccuracyPct: Number(((localized / students.length) * 100).toFixed(1)),
    avgQuestionsToDiagnose: Number((totalQuestions / students.length).toFixed(2)),
    falseMasteryCatchRatePct: Number(((surfaceMemCaught / Math.max(1, surfaceMemCount)) * 100).toFixed(1)),
  };
}

function runFlatMasteryPolicy(students: SyntheticStudent[], rand: () => number): PolicyMetrics {
  let localized = 0;
  let totalQuestions = 0;
  let surfaceMemCount = 0;
  let surfaceMemCaught = 0;

  for (const s of students) {
    if (s.surfaceMemorizer) surfaceMemCount += 1;
    const domainProbes = DIAGNOSTIC_PROBES.filter((p) => NODE_MAP.get(p.targetNodeId)?.domain === s.domain);
    // Flat quiz walks sequentially starting with surface checks first without backward DAG propagation
    const ordered = [
      ...domainProbes.filter((p) => p.kind === 'surface'),
      ...domainProbes.filter((p) => p.kind === 'diagnostic'),
    ];
    let firstFailedNode: string | null = null;
    let passedAllSurface = true;
    let qCount = 0;

    for (const p of ordered) {
      if (qCount >= 8) break;
      const ans = simulateAnswer(s, p, rand);
      qCount += 1;
      const ok = p.options.find((o) => o.id === ans)?.isCorrect ?? false;
      if (!ok) {
        if (firstFailedNode === null) firstFailedNode = p.targetNodeId;
        if (p.kind === 'surface') passedAllSurface = false;
      }
    }

    totalQuestions += qCount;
    // Without backward propagation, flat mastery blames the node asked (not the upstream root!)
    if (firstFailedNode === s.rootNodeId) localized += 1;
    if (s.surfaceMemorizer && !passedAllSurface) surfaceMemCaught += 1;
  }

  return {
    policyName: 'Flat Mastery Quiz (No DAG)',
    studentsSimulated: students.length,
    rootLocalizationAccuracyPct: Number(((localized / students.length) * 100).toFixed(1)),
    avgQuestionsToDiagnose: Number((totalQuestions / students.length).toFixed(2)),
    falseMasteryCatchRatePct: Number(((surfaceMemCaught / Math.max(1, surfaceMemCount)) * 100).toFixed(1)),
  };
}

function runRandomPolicy(students: SyntheticStudent[], rand: () => number): PolicyMetrics {
  let localized = 0;
  let totalQuestions = 0;
  let surfaceMemCount = 0;
  let surfaceMemCaught = 0;

  for (const s of students) {
    if (s.surfaceMemorizer) surfaceMemCount += 1;
    const pool = [...DIAGNOSTIC_PROBES];
    let firstFailedNode: string | null = null;
    let caught = false;
    const budget = 8;

    for (let i = 0; i < budget && pool.length > 0; i += 1) {
      const idx = Math.floor(rand() * pool.length);
      const p = pool.splice(idx, 1)[0];
      const ans = simulateAnswer(s, p, rand);
      const ok = p.options.find((o) => o.id === ans)?.isCorrect ?? false;
      if (!ok) {
        if (firstFailedNode === null) firstFailedNode = p.targetNodeId;
        caught = true;
      }
    }

    totalQuestions += budget;
    if (firstFailedNode === s.rootNodeId) localized += 1;
    if (s.surfaceMemorizer && caught) surfaceMemCaught += 1;
  }

  return {
    policyName: 'Random Unstructured Quiz',
    studentsSimulated: students.length,
    rootLocalizationAccuracyPct: Number(((localized / students.length) * 100).toFixed(1)),
    avgQuestionsToDiagnose: Number((totalQuestions / students.length).toFixed(2)),
    falseMasteryCatchRatePct: Number(((surfaceMemCaught / Math.max(1, surfaceMemCount)) * 100).toFixed(1)),
  };
}

export function runCohortBenchmark(cohortSize = 500, seed = 20261211): BenchmarkReport {
  const rand = mulberry32(seed);
  const students = generateStudents(cohortSize, rand);
  return {
    seed,
    cohortSize,
    generatedAtIso: new Date().toISOString(),
    policies: [
      runFaultLinePolicy(students, rand),
      runFlatMasteryPolicy(students, rand),
      runRandomPolicy(students, rand),
    ],
  };
}
