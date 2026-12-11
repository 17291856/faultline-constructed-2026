# AGENTS.md — FaultLine (ConstructEd 2026)

## Project Overview
- **Competition**: ConstructEd 2026 (`https://constructed-2026.devpost.com/`, Devpost, Student-only, 13+, Online, `$500` cash: `$250 / $150 / $100`)
- **Deadline**: Dec 28, 2026 11:45 PM CST / Dec 29 13:45 Taipei
- **Judging Rubric**:
  1. Clarity & Significance of Educational Problem — **30%**
  2. Creativity & Originality — **25%**
  3. Quality of Solution or Prototype — **25%**
  4. Depth of Evaluation & Planning — **20%**
- **AI Policy**: Coding agents (Claude Code / Codex / Antigravity) explicitly permitted and welcomed; disclose transparently in submission.

## Product Concept: FaultLine
**FaultLine** exposes *hidden prerequisite misconceptions behind high surface scores*. Instead of grading students by percentage right/wrong, FaultLine models student mastery as a **12-node Bayesian Prerequisite DAG** with **18 named cognitive faults** (`M01`–`M18`), selects the **highest-information-gain probe** at each step, localizes the **upstream root misconception**, repairs it using **3 interactive counterexample sandboxes** (not text hints), and proves true transfer with a novel check.

## Repo Layout
```text
constructed-2026-faultline/
├── AGENTS.md
├── PRD.md
├── FACTS.md                 # Strictly sourced metrics from tests & 500-student benchmark
├── DEVPOST_SUBMISSION.md    # ConstructEd 2026 write-up + AI disclosure
├── README.md
├── assets/screenshots/      # Real 1920x1080 captured UI screens
├── app/                     # Vite + React + TypeScript + Tailwind CSS static web app
│   ├── src/engine/          # Pure TypeScript DAG, Bayesian inference, entropy selector, Monte Carlo benchmark
│   └── src/components/      # ConceptGraph SVG, DiagnosticPanel, 3 RepairSandboxes, EvaluationLab
└── video/                   # Remotion 4.0 project rendering 1080p demo video -> out/faultline-demo.mp4
```

## Tech Stack & Zero-Key Architecture
- **Frontend**: Vite + React + TypeScript + Tailwind CSS (100% static client-side, zero API keys, zero login gate so Devpost judges can test immediately).
- **Video**: Remotion 4.0 (`@remotion/cli`, `@remotion/transitions`) composing real screenshots and benchmark metrics.
- **Verification**:
  - `node --experimental-strip-types --test src/engine/__tests__/engine.test.ts` (from `app/`)
  - `npx tsc --noEmit` & `npm run build` (from `app/`)
  - Live `ego-browser` audit against `vite preview` before rendering video & publishing.
