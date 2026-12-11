# FaultLine — find the hidden prerequisite behind a passing grade

ConstructEd 2026 · Track: **Understand and Diagnose** · 100% client-side, no API keys.

A student can pass the formula quiz and still hold a broken mental model (e.g. base-rate neglect). Flat quizzes only see the surface score. FaultLine models prerequisites as a **12-node Bayesian DAG** and traces a wrong answer *backward* to the root fault, then repairs it with an interactive counterexample and a novel transfer check.

![Diagnostic DAG](assets/screenshots/01-diagnostic-dag.png)
![Repair sandbox](assets/screenshots/02-repair-sandbox.png)
![Benchmark](assets/screenshots/04-benchmark-500.png)

## What it does
1. **Diagnose** – 24 probes across Probability, Calculus, Algorithms; next question chosen by Shannon information gain; failures propagate up the DAG to a root prerequisite and a named misconception (18 total).
2. **Repair** – 3 counterexample sandboxes (1,000-person base-rate grid, curve vs derivative, Big-O crossover). A *novel* transfer question must be answered correctly before the node is marked Verified.
3. **Evaluate** – seeded 500-student Monte Carlo benchmark runs in the browser.

## Benchmark (synthetic students, seed 20261211)
| Policy | Root-cause acc. | Avg Qs | False-mastery catch |
|---|---|---|---|
| FaultLine Entropy-DAG | 77.8% | 2.52 | 99.7% |
| Flat quiz (no DAG) | 62.6% | 8 | 49.2% |
| Random quiz | 23% | 8 | 79.4% |

Limitation: simulated learners from our own model, not a real-student study. Next step is a classroom pilot. See [FACTS.md](FACTS.md).

## Run
```
cd app
npm install
npm test
npm run dev
```
Demo video source: `video/` (Remotion). AI coding agent used; disclosed per contest rules.
