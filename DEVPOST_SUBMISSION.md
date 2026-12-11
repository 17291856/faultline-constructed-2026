# Devpost fields (ready to paste; NOT yet submitted)

**Title:** FaultLine
**Tagline:** Trace a passing grade back to the hidden prerequisite misconception, then repair it.
**Track:** Understand and Diagnose (+ App/Software Development)

## Inspiration
Students can ace formula questions while holding a broken mental model, such as base-rate neglect. Flat quizzes can't see it.

## What it does
A 12-node Bayesian prerequisite DAG across Probability, Calculus and Algorithms. Wrong answers propagate backward to a root prerequisite and one of 18 named misconceptions. Probes are chosen by Shannon information gain. Three interactive counterexample sandboxes repair the misconception, and a novel transfer question must be passed before a node becomes Verified.

## How we built it
TypeScript + React 19 + Vite, fully client-side, no API keys. Inference engine, DAG data and a seeded Monte Carlo simulator are plain TypeScript with 5 passing tests. Demo video made with Remotion.

## Evaluation
Seeded 500-synthetic-student benchmark (seed 20261211): FaultLine 77.8% root-cause accuracy, 2.52 average questions, 99.7% false-mastery catch; flat quiz 62.6% / 8 / 49.2%; random quiz 23% / 8 / 79.4%. Synthetic students come from our own model, so this is not evidence about real learners.

## Challenges
Making backward fault propagation stay interpretable; designing counterexamples that can't be passed by memorized templates.

## What's next
Classroom pilot with real students, more domains, teacher dashboard, calibrating priors on real response data.

## Built with
TypeScript, React, Vite, Tailwind, Remotion

## AI disclosure
Built with an AI coding agent (Antigravity), permitted and encouraged to disclose by the contest rules.

## Links to fill before submit
- Demo video: video/out/faultline-demo.mp4 (needs Ivan's review, then upload to YouTube/Vimeo)
- GitHub repo URL: TBD
- Live prototype URL: TBD
