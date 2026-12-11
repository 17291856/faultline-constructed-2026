import React from "react";
import { AbsoluteFill, Composition, interpolate, staticFile } from "remotion";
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

const T = 15;

export const FaultLineDemo: React.FC = () => (
  <AbsoluteFill>
    <Audio
      src={staticFile("music/pad.wav")}
      volume={(f) =>
        interpolate(f, [0, 30, 1740, 1800], [0, 0.08, 0.08, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
    <TransitionSeries>
      <TransitionSeries.Sequence name="Hook" durationInFrames={270}>
        <HookScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence name="DiagnosticDAG" durationInFrames={360}>
        <DiagnosticDagScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence name="CounterexampleRepair" durationInFrames={360}>
        <CounterexampleScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence name="CrossDomainSTEM" durationInFrames={300}>
        <CrossDomainScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence name="Benchmark500" durationInFrames={360}>
        <BenchmarkScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence name="Closing" durationInFrames={225}>
        <ClosingScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);

export const FaultLineComposition: React.FC = () => (
  <Composition
    id="FaultLineDemo"
    component={FaultLineDemo}
    durationInFrames={1800}
    fps={30}
    width={1920}
    height={1080}
  />
);
