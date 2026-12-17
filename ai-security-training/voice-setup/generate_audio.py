#!/usr/bin/env python3
"""
Generate the training's narration audio from an OpenAI voice.

Self-contained: reads the JSON scripts from this folder and writes mp3s
straight into the training's audio/ folder, ready to serve.

Usage from this folder:
    pip install openai
    # PowerShell:
    $env:OPENAI_API_KEY = "sk-..."
    # bash:
    export OPENAI_API_KEY=sk-...

    python generate_audio.py --dry-run             # see work, no cost
    python generate_audio.py --voice nova          # generate everything

Flags:
    --voice       OpenAI voice name (alloy, echo, nova, onyx, shimmer...)
                  or a custom voice id from your API dashboard
    --only        comma list of screens, e.g. --only intro,m1,m2
    --no-questions  skip the FAQ answers
    --force       regenerate files that already exist
    --dry-run     list the work without calling the API

Existing files are skipped unless --force, so re-running after editing one
script costs one clip, not 49.
"""

import argparse
import json
import os
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
# audio folder the training actually loads from
OUT = HERE.parent / "audio"

# Which deck slide scripts make up each screen's narration. Must match the
# mapping in build.py — don't edit without matching the HTML.
NARRATION_MAP = {
    "intro":   ["cover", "objectives"],
    "m0":      ["shift"],
    "m1":      ["m1", "m1-tracks"],
    "m2":      ["m2", "m2-tracks"],
    "m3":      ["m3", "m3-tracks"],
    "m4":      ["m4", "m4-tracks"],
    "s1":      ["habits"],
    "r1":      ["reporting"],
    "cp1":     ["cp1"],
    "cp2":     ["cp2"],
    "cp3":     ["cp3"],
    "cp4":     ["cp4"],
    "cp5":     ["cp5"],
    "a1":      ["check"],
    "results": ["results"],
    "sources": ["sources"],
}


def resolve(text, custom):
    mapping = {k: v["placeholder"] for k, v in custom.items() if isinstance(v, dict)}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: mapping.get(m.group(1), m.group(0)), text)


def collect(args):
    """Build the list of (filename, script) pairs to generate."""
    course = json.loads((HERE / "course-content.json").read_text(encoding="utf-8"))
    custom = course["customization"]
    narr = json.loads((HERE / "narration.json").read_text(encoding="utf-8"))
    questions = json.loads((HERE / "questions.json").read_text(encoding="utf-8"))

    only = set(args.only.split(",")) if args.only else None
    jobs = []

    for sid, slide_ids in NARRATION_MAP.items():
        if only and sid not in only:
            continue
        parts = []
        for i, slide in enumerate(slide_ids):
            entry = narr.get(slide)
            if not entry:
                continue
            parts.append(entry["body"])
            if i == len(slide_ids) - 1 and entry.get("bridge"):
                parts.append(entry["bridge"])
        script = resolve(" ".join(parts).strip(), custom)
        if script:
            jobs.append((f"{sid}.mp3", script))

    if not args.no_questions:
        for sid, qs in questions.items():
            if sid.startswith("_"):
                continue
            if only and sid not in only:
                continue
            for i, qa in enumerate(qs):
                jobs.append((f"{sid}-q{i + 1}.mp3", resolve(qa["a"], custom)))

    return jobs


def main():
    p = argparse.ArgumentParser(description="Generate narration audio for the training.")
    p.add_argument("--voice", default="nova",
                   help="Voice id or built-in name. Default: nova.")
    p.add_argument("--model", default="gpt-4o-mini-tts")
    p.add_argument("--only", help="comma-separated screen ids")
    p.add_argument("--no-questions", action="store_true")
    p.add_argument("--force", action="store_true", help="regenerate existing files")
    p.add_argument("--dry-run", action="store_true")
    args = p.parse_args()

    jobs = collect(args)
    OUT.mkdir(parents=True, exist_ok=True)

    pending = [(n, s) for n, s in jobs if args.force or not (OUT / n).exists()]
    skipped = len(jobs) - len(pending)
    words = sum(len(s.split()) for _, s in pending)

    print(f"\n  {len(jobs)} clips total, {skipped} already present, {len(pending)} to generate")
    print(f"  roughly {words:,} words \u2014 about {words / 150:.0f} minutes of audio")
    print(f"  output folder: {OUT}\n")

    if args.dry_run:
        for n, s in pending[:5]:
            print(f"  {n:24s} {len(s.split()):4d} words   {s[:60]}...")
        if len(pending) > 5:
            print(f"  ... and {len(pending) - 5} more")
        print()
        return 0

    if not pending:
        print("  Nothing to generate. Pass --force to regenerate existing files.\n")
        return 0

    try:
        from openai import OpenAI
    except ImportError:
        print("\n  The openai package is not installed. Run:\n     pip install openai\n")
        return 1

    if not os.environ.get("OPENAI_API_KEY"):
        print("\n  OPENAI_API_KEY is not set. In PowerShell:")
        print('     $env:OPENAI_API_KEY = "sk-..."')
        print("  In bash/zsh:")
        print("     export OPENAI_API_KEY=sk-...\n")
        return 1

    client = OpenAI()
    direction = (
        "Warm, unhurried, second person. An experienced colleague walking "
        "someone through this, not a compliance video. Let the sentences "
        "breathe. This is teaching, not an announcement."
    )

    failed = []
    for i, (name, script) in enumerate(pending, 1):
        print(f"  [{i}/{len(pending)}] {name}", end="", flush=True)
        try:
            with client.audio.speech.with_streaming_response.create(
                model=args.model,
                voice=args.voice,
                input=script,
                instructions=direction,
            ) as response:
                response.stream_to_file(OUT / name)
            print("  ok")
        except Exception as e:  # noqa: BLE001
            print(f"  FAILED: {e}")
            failed.append(name)

    print(f"\n  wrote {len(pending) - len(failed)} files to {OUT}")
    if failed:
        print(f"  {len(failed)} failed: {', '.join(failed)}")
        print("  Re-run to retry just those. Existing files are skipped.\n")
        return 1

    print("\n  Done. Commit and push to publish:")
    print("     cd ..")
    print("     git add audio")
    print('     git commit -m "Add narration audio"')
    print("     git push\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
