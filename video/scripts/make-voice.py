import json, subprocess, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
out = root / "public" / "voice"
out.mkdir(parents=True, exist_ok=True)
VOICE = "en-US-AndrewMultilingualNeural"

lines = {
  1: "A student can ace the formula quiz, and still hold a broken mental model. FaultLine finds the prerequisite that is actually broken.",
  2: "Each question is chosen for maximum information gain. One wrong answer on a rare-disease problem, and the error propagates back through the graph, to the root fault: base-rate neglect.",
  3: "Instead of re-explaining the formula, FaultLine hands the student a counterexample. One thousand people, one percent prevalence. Fifty false alarms against ten real cases, so a positive test means only sixteen point seven percent.",
  4: "Then comes a brand-new transfer problem. Only when it is solved does the graph mark the pillar as verified.",
  5: "The same loop covers calculus and algorithms. Eighteen misconceptions, three interactive labs, all running in the browser.",
  6: "On five hundred simulated students, FaultLine catches ninety-nine point seven percent of false mastery, versus forty-nine point two for a flat quiz, in two point five two questions instead of eight.",
  7: "These are simulated learners, so a classroom pilot is next. FaultLine. Find the root, not just the score.",
}
meta = {}
for k, text in lines.items():
    mp3 = out / f"s{k}.mp3"
    vtt = out / f"s{k}.vtt"
    subprocess.run([sys.executable, "-m", "edge_tts", "--voice", VOICE, "--rate=+4%",
                    "--text", text, "--write-media", str(mp3), "--write-subtitles", str(vtt)], check=True)
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)],
                       capture_output=True, text=True, check=True).stdout.strip()
    meta[k] = {"text": text, "dur": float(d)}
    print(k, d)
(out / "meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
