import json, subprocess, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
out = root / "public" / "voice"
out.mkdir(parents=True, exist_ok=True)

lines = {
  1: "A student can ace the formula quiz, and still hold a broken mental model. Flat quizzes only see the surface score.",
  2: "FaultLine models prerequisites as a twelve-node Bayesian graph. When a student fails a rare-disease question, the error propagates backward to the root fault: base-rate neglect. Each next question is chosen for maximum information gain.",
  3: "To repair it, the student faces a counterexample: one thousand people, one percent prevalence. Fifty false alarms against ten true cases, so the real chance is only sixteen point seven percent. A new transfer problem must be solved before the node is verified.",
  4: "The same loop covers calculus and algorithms: eighteen misconceptions, three interactive labs, all running in the browser with no A P I keys.",
  5: "We evaluate on five hundred simulated students. FaultLine catches ninety-nine point seven percent of false mastery, in two point five two questions on average, versus eight for a flat quiz. These are simulated learners, so a classroom pilot is next.",
  6: "FaultLine. Diagnose the prerequisite root, and never trust surface scores alone.",
}
meta = {}
for k, text in lines.items():
    mp3 = out / f"s{k}.mp3"
    vtt = out / f"s{k}.vtt"
    subprocess.run([sys.executable, "-m", "edge_tts", "--voice", "en-US-AriaNeural", "--rate=-4%",
                    "--text", text, "--write-media", str(mp3), "--write-subtitles", str(vtt)], check=True)
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)],
                       capture_output=True, text=True, check=True).stdout.strip()
    meta[k] = {"text": text, "dur": float(d)}
    print(k, d)
(out / "meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
