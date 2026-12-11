# Product Requirements Document — FaultLine (ConstructEd 2026)

## What Is This?
**FaultLine** is a prerequisite-aware diagnostic and counterexample repair engine that exposes hidden conceptual faults masked by inflated surface grades and repairs them with interactive visual counterexamples plus transfer verification.

## Target User
- University & high-school STEM students who can memorize formulas for an "A" on routine homework yet collapse on novel, cross-concept problems, plus instructors wanting root-cause diagnostics instead of raw percent scores.

## Core Flow (Input -> Process -> Output)
- **INPUT**: Student selects a domain or demo persona (or starts blank) and answers diagnostic probes (each distractor mapped to a cognitive misconception ID + upstream prerequisite).
- **PROCESS**:
  1. Bayesian belief updater updates target node mastery and accumulates evidence for specific misconceptions (`M01`–`M18`).
  2. Backward DAG fault propagation lowers upstream prerequisite mastery when downstream errors implicate an earlier concept.
  3. Shannon Information Gain ($I(N; Q)$) ranks remaining probes and picks the most informative next question.
  4. When a root fault is localized, FaultLine routes the student to an **interactive counterexample sandbox** that visually breaks the misconception, then runs a **novel transfer check**.
- **OUTPUT**: Live 12-node Prerequisite DAG showing Verified vs. Fragile vs. Root Fault nodes, misconception explanation, repaired mastery state after passing transfer, and a live 500-student Monte Carlo evaluation benchmark comparing FaultLine against Flat Mastery Quiz and Random Quiz.

## Core Features (MVP)
1. **12-Node Bayesian Prerequisite DAG**: Covers 3 university-readiness STEM pillars (**Probability & Base Rates**, **Calculus & Change**, **Algorithms & Growth**) with 18 named misconceptions and 24 diagnostic probes + 12 transfer checks.
2. **Entropy-Driven Adaptive Probe Engine**: Live Information Gain ranking (`bits`), misconception evidence bars, and backward fault propagation trace.
3. **3 Interactive Counterexample Repair Sandboxes**:
   - *1,000-Dot Base-Rate Grid* (prevalence vs. sensitivity/specificity visual grid breaking base-rate neglect).
   - *Curve vs. Derivative Lab* (live SVG $f(x)$ + tangent slope scrubber + $f'(x)$ readout breaking sign/value confusion).
   - *Big-O Crossover Plotter* (interactive $c_1 n \log n$ vs. $c_2 n^2$ crossover curves breaking constant-factor confusion).
4. **Live 500-Student Evaluation Lab**: Deterministic seeded simulation running in-browser, measuring Root-Cause Localization Accuracy, Avg Questions to Diagnosis, and False-Mastery Catch Rate, with downloadable JSON report.

## Pages / Screens
| View | Purpose | Key Elements |
| --- | --- | --- |
| `Diagnostic Lab` | Diagnose hidden root faults | Interactive 12-node SVG DAG, Demo Persona presets, adaptive probe card with IG (bits) badge, live propagation log |
| `Counterexample Repair` | Break & verify misconceptions | Switchable 3 interactive sandboxes + novel transfer verification gate updating node to Verified |
| `Evaluation Benchmark` | Prove diagnostic efficiency | Configurable 500-student simulator, SVG bar comparison across 3 policies, reproducible JSON export |

## Backend Needed?
- **No backend needed.** Pure client-side TypeScript engine + static site (zero API keys, zero latency, zero judge friction).

## What This Is NOT
- Not a ChatGPT homework wrapper or generic multiple-choice flashcard app.
- Not a mock dashboard with hardcoded evaluation numbers (the 500-student Monte Carlo simulation executes live in-browser and in automated unit tests).
