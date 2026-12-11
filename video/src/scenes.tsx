import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FONT_SANS = 'Inter, "Segoe UI", system-ui, -apple-system, sans-serif';
const FONT_MONO = '"Cascadia Code", "Consolas", monospace';

const COLORS = {
  bg: "#f8fafc",
  ink: "#0f172a",
  muted: "#475569",
  subtle: "#64748b",
  border: "#cbd5e1",
  blue: "#2563eb",
  blueSoft: "#eff6ff",
  red: "#dc2626",
  redSoft: "#fef2f2",
  emerald: "#059669",
  emeraldSoft: "#ecfdf5",
  amber: "#d97706",
  amberSoft: "#fffbeb",
  indigo: "#4f46e5",
};

const BlueprintBackdrop: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <AbsoluteFill
    style={{
      backgroundColor: dark ? "#0f172a" : COLORS.bg,
      backgroundImage: dark
        ? "radial-gradient(rgba(148,163,184,0.16) 1.5px, transparent 1.5px)"
        : "radial-gradient(rgba(148,163,184,0.28) 1.5px, transparent 1.5px)",
      backgroundSize: "28px 28px",
    }}
  />
);

const TopHeaderPill: React.FC<{ badge: string; step: string }> = ({ badge, step }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div
        style={{
          backgroundColor: COLORS.ink,
          color: "#ffffff",
          borderRadius: 10,
          padding: "8px 16px",
          fontWeight: 800,
          fontSize: 22,
          letterSpacing: "-0.02em",
          fontFamily: FONT_SANS,
        }}
      >
        FaultLine
      </div>
      <div
        style={{
          backgroundColor: COLORS.blueSoft,
          color: COLORS.blue,
          border: "1.5px solid #bfdbfe",
          borderRadius: 999,
          padding: "6px 16px",
          fontSize: 18,
          fontWeight: 700,
          fontFamily: FONT_MONO,
        }}
      >
        {badge}
      </div>
    </div>
    <div
      style={{
        fontSize: 18,
        fontWeight: 700,
        color: COLORS.subtle,
        fontFamily: FONT_MONO,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }}
    >
      {step}
    </div>
  </div>
);

const BrowserFrame: React.FC<{
  src: string;
  url: string;
  zoomFrom?: number;
  zoomTo?: number;
  origin?: string;
}> = ({ src, url, zoomFrom = 1.0, zoomTo = 1.05, origin = "center top" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 18,
        border: `1.5px solid ${COLORS.border}`,
        backgroundColor: "#ffffff",
        boxShadow: "0 24px 60px rgba(15, 23, 42, 0.14)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          height: 40,
          backgroundColor: "#f1f5f9",
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", gap: 7 }}>
          <span style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#fca5a5" }} />
          <span style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#fcd34d" }} />
          <span style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#6ee7b7" }} />
        </div>
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: 7,
            padding: "3px 14px",
            fontSize: 14,
            color: COLORS.muted,
            fontFamily: FONT_MONO,
          }}
        >
          {url}
        </div>
      </div>
      <div style={{ flex: 1, overflow: "hidden", position: "relative", backgroundColor: "#f8fafc" }}>
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "top center",
            transform: `scale(${scale})`,
            transformOrigin: origin,
          }}
        />
      </div>
    </div>
  );
};

// Scene 1: Hook / Problem (270 frames = 9.0s)
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame: frame - 8, fps, config: { damping: 18 } });
  const statIn = spring({ frame: frame - 55, fps, config: { damping: 16 } });
  const subIn = spring({ frame: frame - 95, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ fontFamily: FONT_SANS, padding: "56px 76px" }}>
      <BlueprintBackdrop dark />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "100%",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              backgroundColor: "rgba(37, 99, 235, 0.22)",
              border: "1.5px solid rgba(96, 165, 250, 0.55)",
              color: "#93c5fd",
              borderRadius: 999,
              padding: "8px 20px",
              fontSize: 20,
              fontWeight: 700,
              fontFamily: FONT_MONO,
            }}
          >
            ConstructEd 2026 &bull; Understand &amp; Diagnose
          </div>
          <div style={{ color: "#94a3b8", fontSize: 19, fontFamily: FONT_MONO }}>
            100% Client-Side &bull; Zero API Keys
          </div>
        </div>

        <div
          style={{
            opacity: cardIn,
            transform: `translateY(${(1 - cardIn) * 24}px)`,
            display: "flex",
            flexDirection: "column",
            gap: 28,
          }}
        >
          <div
            style={{
              fontSize: 74,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#f8fafc",
              maxWidth: 1460,
            }}
          >
            Aces the <span style={{ color: "#34d399" }}>formula quiz</span>.
            <br />
            Still falls for a <span style={{ color: "#f87171" }}>5-to-1</span> base-rate trap.
          </div>

          <div
            style={{
              fontSize: 32,
              lineHeight: 1.4,
              color: "#cbd5e1",
              maxWidth: 1320,
              opacity: subIn,
              transform: `translateY(${(1 - subIn) * 16}px)`,
            }}
          >
            Memorized procedures mask broken mental models. Standard flat quizzes measure surface recall—missing the upstream prerequisite fault.
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 24,
            opacity: statIn,
            transform: `translateY(${(1 - statIn) * 20}px)`,
          }}
        >
          {[
            { label: "FaultLine Solution", value: "12-Node Bayesian DAG", accent: "#60a5fa" },
            { label: "Question Selection", value: "Max Shannon Info Gain", accent: "#34d399" },
            { label: "Misconception Repair", value: "Counterexample Sandboxes", accent: "#fbbf24" },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                backgroundColor: "rgba(30, 41, 59, 0.85)",
                border: "1.5px solid rgba(148, 163, 184, 0.25)",
                borderRadius: 16,
                padding: "22px 26px",
              }}
            >
              <div style={{ fontSize: 18, color: "#94a3b8", fontWeight: 600 }}>{item.label}</div>
              <div style={{ fontSize: 28, color: item.accent, fontWeight: 800, marginTop: 6 }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Scene 2: Diagnostic DAG (360 frames = 12.0s)
export const DiagnosticDagScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const panelIn = spring({ frame: frame - 10, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ fontFamily: FONT_SANS, padding: "40px 56px" }}>
      <BlueprintBackdrop />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 22,
          height: "100%",
        }}
      >
        <TopHeaderPill badge="Bayesian Prerequisite DAG" step="01 / Localize Root Fault" />

        <div style={{ display: "grid", gridTemplateColumns: "1.48fr 0.72fr", gap: 28, flex: 1, minHeight: 0 }}>
          <BrowserFrame
            src="shots/01-diagnostic-dag.png"
            url="localhost / diagnose"
            zoomFrom={1.0}
            zoomTo={1.04}
          />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 18,
              opacity: panelIn,
              transform: `translateX(${(1 - panelIn) * 20}px)`,
            }}
          >
            <div
              style={{
                backgroundColor: "#ffffff",
                border: `1.5px solid ${COLORS.border}`,
                borderRadius: 16,
                padding: "24px 26px",
                boxShadow: "0 10px 30px rgba(15,23,42,0.06)",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.red, fontFamily: FONT_MONO }}>
                BACKWARD PROPAGATION
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, color: COLORS.ink, marginTop: 8, lineHeight: 1.2 }}>
                Trace symptom down to the root prerequisite
              </div>
              <p style={{ fontSize: 20, color: COLORS.muted, lineHeight: 1.45, marginTop: 12, marginBottom: 0 }}>
                Student passes surface plug-and-chug Bayes items, then fails a 1% rare-disease screening paradox at node P3.
              </p>
            </div>

            <div
              style={{
                backgroundColor: COLORS.redSoft,
                border: "1.5px solid #fecaca",
                borderRadius: 16,
                padding: "20px 24px",
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800, color: COLORS.red, fontFamily: FONT_MONO }}>
                P3 &rarr; P2 &rarr; P1
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.ink, marginTop: 6 }}>
                Root Localized: P1 Proportions
              </div>
              <div style={{ fontSize: 18, color: "#7f1d1d", marginTop: 4 }}>
                Triggered [M03] Base-Rate Neglect (39% confidence)
              </div>
            </div>

            <div
              style={{
                backgroundColor: COLORS.blueSoft,
                border: "1.5px solid #bfdbfe",
                borderRadius: 16,
                padding: "20px 24px",
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800, color: COLORS.blue, fontFamily: FONT_MONO }}>
                ACTIVE ENTROPY SELECTION
              </div>
              <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.ink, marginTop: 6 }}>
                Picks highest-information probe next
              </div>
              <div style={{ fontSize: 18, color: "#1e3a8a", marginTop: 4 }}>
                Avg 2.52 questions vs 8.0 in flat quizzes
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Scene 3: Counterexample Repair (360 frames = 12.0s)
export const CounterexampleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: frame - 12, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ fontFamily: FONT_SANS, padding: "40px 56px" }}>
      <BlueprintBackdrop />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 22,
          height: "100%",
        }}
      >
        <TopHeaderPill badge="Interactive Counterexample" step="02 / Confront & Verify Transfer" />

        <div style={{ display: "grid", gridTemplateColumns: "0.72fr 1.48fr", gap: 28, flex: 1, minHeight: 0 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 18,
              opacity: cardIn,
              transform: `translateX(${(cardIn - 1) * 20}px)`,
            }}
          >
            <div
              style={{
                backgroundColor: "#ffffff",
                border: `1.5px solid ${COLORS.border}`,
                borderRadius: 16,
                padding: "24px 26px",
                boxShadow: "0 10px 30px rgba(15,23,42,0.06)",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.indigo, fontFamily: FONT_MONO }}>
                CONCEPTUAL CONFLICT
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, color: COLORS.ink, marginTop: 8, lineHeight: 1.2 }}>
                Break the illusion with a 1,000-person grid
              </div>
              <p style={{ fontSize: 20, color: COLORS.muted, lineHeight: 1.45, marginTop: 12, marginBottom: 0 }}>
                At 1% prevalence and 99% sensitivity, 5% false alarms on 990 healthy people create 50 false alarms vs 10 true cases.
              </p>
            </div>

            <div
              style={{
                backgroundColor: COLORS.amberSoft,
                border: "1.5px solid #fde68a",
                borderRadius: 16,
                padding: "20px 24px",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.amber, fontFamily: FONT_MONO }}>
                TRUE POSTERIOR P(DISEASE | +)
              </div>
              <div style={{ fontSize: 44, fontWeight: 800, color: COLORS.ink, marginTop: 4 }}>16.7%</div>
              <div style={{ fontSize: 18, color: "#78350f" }}>10 true positives / 60 total alarms</div>
            </div>

            <div
              style={{
                backgroundColor: COLORS.emeraldSoft,
                border: "1.5px solid #a7f3d0",
                borderRadius: 16,
                padding: "20px 24px",
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800, color: COLORS.emerald, fontFamily: FONT_MONO }}>
                NOVEL TRANSFER CHECK
              </div>
              <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.ink, marginTop: 6 }}>
                Fraud-alert problem unlocks DAG repair
              </div>
              <div style={{ fontSize: 18, color: "#065f46", marginTop: 4 }}>
                No memorized template &rarr; DAG Pillar Verified
              </div>
            </div>
          </div>

          <BrowserFrame
            src="shots/02-repair-sandbox.png"
            url="localhost / repair / base-rate"
            zoomFrom={1.01}
            zoomTo={1.05}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Scene 4: Cross-Domain STEM Sandboxes (300 frames = 10.0s)
export const CrossDomainScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const topIn = spring({ frame: frame - 8, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ fontFamily: FONT_SANS, padding: "40px 56px" }}>
      <BlueprintBackdrop />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          height: "100%",
        }}
      >
        <TopHeaderPill badge="3 STEM Pillars • 18 Misconceptions" step="03 / Calculus & Big-O Generalization" />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 18,
            opacity: topIn,
            transform: `translateY(${(1 - topIn) * 14}px)`,
          }}
        >
          {[
            {
              pillar: "Probability & Base Rates",
              trap: "False-positive base-rate neglect behind plug-and-chug Bayes",
              lab: "1,000-Dot Posterior Grid",
            },
            {
              pillar: "Calculus & Change",
              trap: "Confusing below-axis f(x) < 0 with negative slope f'(x) < 0",
              lab: "Interactive Curve vs. Slope Lab",
            },
            {
              pillar: "Algorithms & Growth",
              trap: "Assuming O(n log n) always beats O(n^2) at small n",
              lab: "Constant-Factor Crossover Plotter",
            },
          ].map((c) => (
            <div
              key={c.pillar}
              style={{
                backgroundColor: "#ffffff",
                border: `1.5px solid ${COLORS.border}`,
                borderRadius: 14,
                padding: "18px 20px",
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.blue, fontFamily: FONT_MONO }}>{c.lab}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.ink, marginTop: 4 }}>{c.pillar}</div>
              <div style={{ fontSize: 16, color: COLORS.muted, marginTop: 6, lineHeight: 1.35 }}>{c.trap}</div>
            </div>
          ))}
        </div>

        <div style={{ flex: 1, minHeight: 0 }}>
          <BrowserFrame
            src="shots/03-calculus-repair.png"
            url="localhost / repair / calculus"
            zoomFrom={1.0}
            zoomTo={1.05}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Scene 5: 500-Student Evaluation Benchmark (360 frames = 12.0s)
export const BenchmarkScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barProg = spring({ frame: frame - 18, fps, config: { damping: 20 } });

  const metrics = [
    {
      label: "False-Mastery Catch Rate",
      faultline: "99.7%",
      baseline: "49.2% Flat Quiz",
      pct: 99.7,
      basePct: 49.2,
      color: COLORS.emerald,
    },
    {
      label: "Root Fault Localization Accuracy",
      faultline: "77.8%",
      baseline: "62.6% Flat  /  23.0% Random",
      pct: 77.8,
      basePct: 62.6,
      color: COLORS.blue,
    },
    {
      label: "Diagnostic Question Efficiency",
      faultline: "2.52 avg Qs",
      baseline: "8.0 avg Qs (3.2x slower)",
      pct: 31.5,
      basePct: 100,
      color: COLORS.indigo,
    },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: FONT_SANS, padding: "40px 56px" }}>
      <BlueprintBackdrop />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 22,
          height: "100%",
        }}
      >
        <TopHeaderPill badge="Seeded Monte Carlo (N = 500, Seed 20261211)" step="04 / Reproducible Evaluation" />

        <div style={{ display: "grid", gridTemplateColumns: "1.32fr 0.88fr", gap: 28, flex: 1, minHeight: 0 }}>
          <BrowserFrame
            src="shots/04-benchmark-500.png"
            url="localhost / benchmark"
            zoomFrom={1.0}
            zoomTo={1.03}
          />

          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
            {metrics.map((m) => (
              <div
                key={m.label}
                style={{
                  backgroundColor: "#ffffff",
                  border: `1.5px solid ${COLORS.border}`,
                  borderRadius: 16,
                  padding: "22px 24px",
                  boxShadow: "0 10px 26px rgba(15,23,42,0.06)",
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.subtle }}>{m.label}</div>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: 6 }}>
                  <span style={{ fontSize: 40, fontWeight: 800, color: m.color }}>{m.faultline}</span>
                  <span style={{ fontSize: 16, fontWeight: 600, color: COLORS.muted, fontFamily: FONT_MONO }}>
                    vs {m.baseline}
                  </span>
                </div>
                <div
                  style={{
                    height: 12,
                    borderRadius: 99,
                    backgroundColor: "#e2e8f0",
                    marginTop: 14,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${m.pct * barProg}%`,
                      backgroundColor: m.color,
                      borderRadius: 99,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Scene 6: Closing Blueprint Card (225 frames = 7.5s)
export const ClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 6, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ fontFamily: FONT_SANS, padding: "64px 80px" }}>
      <BlueprintBackdrop dark />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: enter,
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignSelf: "flex-start",
            backgroundColor: "rgba(16, 185, 129, 0.16)",
            border: "1.5px solid rgba(52, 211, 153, 0.5)",
            color: "#6ee7b7",
            borderRadius: 999,
            padding: "8px 20px",
            fontSize: 20,
            fontWeight: 700,
            fontFamily: FONT_MONO,
          }}
        >
          Built for ConstructEd 2026 &bull; Open Source TypeScript + React 19
        </div>

        <div>
          <div style={{ fontSize: 78, fontWeight: 800, color: "#ffffff", letterSpacing: "-0.03em", lineHeight: 1.08 }}>
            FaultLine
          </div>
          <div style={{ fontSize: 38, fontWeight: 600, color: "#93c5fd", marginTop: 14 }}>
            Diagnose the prerequisite root—never trust surface scores alone.
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
          {[
            { k: "12 Nodes", v: "Prerequisite DAG" },
            { k: "24 Probes", v: "Entropy Ranked" },
            { k: "3 Sandboxes", v: "Counterexample Labs" },
            { k: "99.7% Catch", v: "500-Student Verified" },
          ].map((s) => (
            <div
              key={s.k}
              style={{
                backgroundColor: "rgba(30, 41, 59, 0.85)",
                border: "1.5px solid rgba(148, 163, 184, 0.25)",
                borderRadius: 14,
                padding: "20px 22px",
              }}
            >
              <div style={{ fontSize: 30, fontWeight: 800, color: "#f8fafc" }}>{s.k}</div>
              <div style={{ fontSize: 17, color: "#94a3b8", marginTop: 4 }}>{s.v}</div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
