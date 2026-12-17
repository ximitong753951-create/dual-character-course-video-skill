#!/usr/bin/env python3
"""
Dual-Character Episode Script Redline Linter (scripts/lint_script.py)
Pure Python standard library; checks an episode script against references/02-script-writing.md:
  1. Forbidden meta-talk / filler phrases (e.g. 大白话 / 接地气 / 专业黑话 / 下节课见)
  2. Cross-episode recap leaks (breaks 100% standalone episode rule)
  3. Multiple 【keyword】 highlights on a single dialogue line (max 1 per line)
  4. Dialogue stats: Chinese char count, estimated runtime, REACT marker count

Usage:
  python3 scripts/lint_script.py examples/demo-episode/03_SCRIPT_1.1.md
"""
import argparse
import re
import sys
from pathlib import Path

FORBIDDEN_META = ["大白话", "接地气", "专业黑话", "下节课见"]
RECAP_LEAK_RE = re.compile(
    r"(上节课咱们讲过|上节课讲过|上节咱们说过|前面已经配好了|其实在\s*\d+\.\d+(?:\.\d+)?\s*提过)"
)
STAGE_BRACKET_RE = re.compile(
    r"【(画面|音效|动作|开场|转场|字幕|注|提示|板书|示例|镜头|BGM|SFX|REACT|屏幕[^】]*)[^】]*】"
)
SPEAKER_BRACKET_RE = re.compile(r"^\s*[-*]?\s*\*\*【[^】]+】\*\*")


def lint_script(path: Path):
    text = path.read_text(encoding="utf-8")
    lines = text.splitlines()

    errors = []
    warnings = []

    # 1. Forbidden meta-talk / filler
    for w in FORBIDDEN_META:
        hits = [i for i, l in enumerate(lines, 1) if w in l]
        if hits:
            errors.append(f"Forbidden meta-talk/filler `{w}` on line(s): {hits[:5]}")

    # 2. Cross-episode recap leaks
    for i, l in enumerate(lines, 1):
        m = RECAP_LEAK_RE.search(l)
        if m:
            errors.append(f"L{i}: Cross-episode recap leak `{m.group(1)}` (episodes must be 100% standalone)")

    # 3. Single dialogue line having > 1 keyword 【...】
    in_code = False
    dialogue_chars = 0
    react_count = 0
    for i, l in enumerate(lines, 1):
        s = l.strip()
        if s.startswith("```"):
            in_code = not in_code
            continue
        if in_code or not s or s.startswith("#") or s.startswith(">") or s.startswith("|"):
            continue

        if "REACT" in s:
            react_count += 1

        # Remove speaker label & stage brackets before checking 【keyword】
        cleaned = SPEAKER_BRACKET_RE.sub("", s)
        cleaned = STAGE_BRACKET_RE.sub("", cleaned)
        kws = re.findall(r"【([^】]{1,24})】", cleaned)
        if len(kws) > 1:
            errors.append(f"L{i}: Multiple 【keywords】 on one line ({', '.join(kws)}); max 1 per line")

        if SPEAKER_BRACKET_RE.match(s):
            spoken = re.sub(r"[^\u4e00-\u9fffA-Za-z0-9]", "", cleaned)
            dialogue_chars += len(spoken)

    est_sec = dialogue_chars / 5.2 if dialogue_chars else 0.0
    if react_count == 0:
        warnings.append("No `REACT` reaction markers found (recommended: 1 every 10-20s).")

    return errors, warnings, dialogue_chars, est_sec, react_count


def main():
    parser = argparse.ArgumentParser(description="Lint a dual-character episode script against redlines")
    parser.add_argument("script", type=Path, help="Path to episode script markdown file")
    args = parser.parse_args()

    if not args.script.exists():
        print(f"ERROR: File not found: {args.script}", file=sys.stderr)
        sys.exit(2)

    errors, warnings, chars, est_sec, reacts = lint_script(args.script)
    print(f"\n=== Script Lint Report: {args.script.name} ===")
    print(f"  Spoken chars : ~{chars} chars (est. ~{est_sec/60:.1f} min @ ~5.2 chars/sec)")
    print(f"  REACT markers: {reacts}")

    for w in warnings:
        print(f"  [WARN] {w}")
    for e in errors:
        print(f"  [FAIL] {e}")

    print("-" * 56)
    if errors:
        print(f"RESULT: FAILED ({len(errors)} redline violation(s))\n")
        sys.exit(1)
    print("RESULT: PASSED (0 redline violations)\n")
    sys.exit(0)


if __name__ == "__main__":
    main()
