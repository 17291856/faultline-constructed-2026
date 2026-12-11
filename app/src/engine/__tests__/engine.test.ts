import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAG_NODES, DIAGNOSTIC_PROBES, MISCONCEPTIONS, NODE_MAP, TRANSFER_PROBES } from '../dag.ts';
import {
  answerProbe,
  applyTransferSuccess,
  binaryEntropy,
  buildDemoPersonaState,
  classifyNodeStatus,
  createInitialState,
  getActiveMisconceptions,
  rankNextProbes,
} from '../inference.ts';
import { runCohortBenchmark } from '../benchmark.ts';

test('DAG structure is acyclic and all references resolve cleanly', () => {
  assert.equal(DAG_NODES.length, 12);
  assert.equal(MISCONCEPTIONS.length, 18);
  assert.equal(DIAGNOSTIC_PROBES.length, 24);

  for (const node of DAG_NODES) {
    for (const parentId of node.parents) {
      const parent = NODE_MAP.get(parentId);
      assert.ok(parent, `Missing parent ${parentId}`);
      assert.ok(parent.layer < node.layer, `DAG edge ${parentId} -> ${node.id} must strictly increase layer`);
    }
  }

  for (const m of MISCONCEPTIONS) {
    assert.ok(NODE_MAP.has(m.nodeId));
    assert.ok(NODE_MAP.has(m.rootPrereqId));
  }
});

test('Surface-A persona exposes hidden upstream root fault via backward propagation', () => {
  const state = buildDemoPersonaState('surface-a-prob');
  const active = getActiveMisconceptions(state, 0.35);
  assert.ok(active.length > 0, 'Expected active misconception after failing Q_P3_DIAG');
  assert.equal(active[0].id, 'M03');
  assert.equal(active[0].rootPrereqId, 'P1');
  assert.equal(classifyNodeStatus('P1', state), 'root_fault');
  assert.ok(state.mastery.P1 < 0.45, 'Upstream P1 mastery must drop via backward propagation');
});

test('Counterexample transfer check repairs misconception and upgrades nodes to verified', () => {
  const broken = buildDemoPersonaState('surface-a-prob');
  const repaired = applyTransferSuccess(broken, 'base-rate');
  assert.equal(repaired.repairedSandboxes['base-rate'], true);
  assert.equal(classifyNodeStatus('P1', repaired), 'verified');
  assert.equal(classifyNodeStatus('P3', repaired), 'verified');
  assert.equal(getActiveMisconceptions(repaired, 0.35).length, 0);
  assert.ok(TRANSFER_PROBES['base-rate'].options.some((o) => o.isCorrect));
});

test('Entropy-based probe selector favors high-uncertainty diagnostic probes and strictly shrinks candidate list', () => {
  const init = createInitialState();
  assert.equal(binaryEntropy(0.5), 1);
  const ranked1 = rankNextProbes(init, 'probability');
  assert.equal(ranked1.length, 8);
  assert.ok(ranked1[0].infoGainBits > ranked1[ranked1.length - 1].infoGainBits);

  const next = answerProbe(init, ranked1[0].probe, ranked1[0].probe.options[0].id);
  const ranked2 = rankNextProbes(next, 'probability');
  assert.equal(ranked2.length, 7);
});

test('500-student seeded Monte Carlo benchmark runs deterministically and FaultLine outperforms baselines', () => {
  const report1 = runCohortBenchmark(500, 20261211);
  const report2 = runCohortBenchmark(500, 20261211);

  assert.equal(report1.cohortSize, 500);
  assert.deepEqual(report1.policies, report2.policies);

  const [faultLine, flatQuiz, randomQuiz] = report1.policies;
  console.log('BENCHMARK_500:', JSON.stringify(report1.policies, null, 2));

  assert.ok(
    faultLine.rootLocalizationAccuracyPct > flatQuiz.rootLocalizationAccuracyPct,
    `Expected FaultLine (${faultLine.rootLocalizationAccuracyPct}%) > Flat (${flatQuiz.rootLocalizationAccuracyPct}%)`
  );
  assert.ok(
    faultLine.rootLocalizationAccuracyPct > randomQuiz.rootLocalizationAccuracyPct,
    `Expected FaultLine (${faultLine.rootLocalizationAccuracyPct}%) > Random (${randomQuiz.rootLocalizationAccuracyPct}%)`
  );
  assert.ok(
    faultLine.falseMasteryCatchRatePct > flatQuiz.falseMasteryCatchRatePct,
    `Expected FaultLine catch rate (${faultLine.falseMasteryCatchRatePct}%) > Flat (${flatQuiz.falseMasteryCatchRatePct}%)`
  );
});
