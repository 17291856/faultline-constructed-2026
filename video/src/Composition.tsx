import React from "react";
import { AbsoluteFill, Composition, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import {
  BenchmarkScene,
  ClosingScene,
  CounterexampleScene,
  CrossDomainScene,
  DiagnosticDagScene,
  HookScene,
} from "./scenes";
import cues from "./cues.json";

const T = 15;
const FPS = 30;
// Scene lengths sized to the narration (+ breathing room).
const LEN = [300, 540, 600, 360, 600, 270];
const STARTS = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0) - i * T);
export const TOTAL = LEN.reduce((a, b) => a + b, 0) - (LEN.length - 1) * T;
const VOICE_DELAY = 9;

const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  let text: string | null = null;
  STARTS.forEach((s, i) => {
    const list = (cues as Record<string, { start: number; end: number; text: string }[]>)[String(i + 1)];
    for (const c of list) {
      const a = s + VOICE_DELAY + Math.round(c.start * FPS);
      const b = s + VOICE_DELAY + Math.round(c.end * FPS) + 6;
      if (frame >= a && frame < b) text = c.text;
    }
  });
  if (!text) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 26 }}>
      <div
        style={{
          maxWidth: 1600,
          backgroundColor: "rgba(15, 23, 42, 0.92)",
          color: "#ffffff",
          fontFamily: 'Inter, "Segoe UI", system-ui, sans-serif',
          fontSize: 36,
          fontWeight: 600,
          lineHeight: 1.3,
          padding: "12px 28px",
          borderRadius: 12,
          textAlign: "center",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

export const FaultLineDemo: React.FC = () => (
  <AbsoluteFill>
    <Audio
      src={staticFile("music/pad.wav")}
      volume={(f) =>
        interpolate(f, [0, 30, TOTAL - 60, TOTAL], [0, 0.05, 0.05, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
    {STARTS.map((s, i) => (
      <Sequence key={i} from={s + VOICE_DELAY} durationInFrames={LEN[i]}>
        <Audio src={staticFile(`voice/s${i + 1}.mp3`)} volume={1} />
      </Sequence>
    ))}
    <TransitionSeries>
      <TransitionSeries.Sequence name="Hook" durationInFrames={LEN[0]}>
        <HookScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence name="DiagnosticDAG" durationInFrames={LEN[1]}>
        <DiagnosticDagScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence name="CounterexampleRepair" durationInFrames={LEN[2]}>
        <CounterexampleScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence name="CrossDomainSTEM" durationInFrames={LEN[3]}>
        <CrossDomainScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence name="Benchmark500" durationInFrames={LEN[4]}>
        <BenchmarkScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence name="Closing" durationInFrames={LEN[5]}>
        <ClosingScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Subtitles />
  </AbsoluteFill>
);

export const FaultLineComposition: React.FC = () => (
  <Composition
    id="FaultLineDemo"
    component={FaultLineDemo}
    durationInFrames={TOTAL}
    fps={FPS}
    width={1920}
    height={1080}
  />
);
