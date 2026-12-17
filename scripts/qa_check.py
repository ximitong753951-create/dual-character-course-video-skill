#!/usr/bin/env python3
"""
Broadcast-Grade Video Delivery Hard-Gate Checker (scripts/qa_check.py)
Pure Python standard library wrapper around ffprobe + ffmpeg.

Checks:
  1. Video stream spec: H.264 High, CFR 30fps, yuv420p, BT.709 TV, bitrate (~10 Mbps), audio 48kHz stereo
  2. Audio loudness (EBU R128): Integrated LUFS (~ -18.0 LUFS) & True Peak (<= -1.8 dBFS)
  3. Abnormal black frame detection (blackdetect)

Usage:
  python3 scripts/qa_check.py path/to/final_video.mp4
  python3 scripts/qa_check.py path/to/final_video.mp4 --target-lufs -18.0 --min-mbps 8.5
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path


def run_capture(cmd):
    p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    return p.returncode, p.stdout, p.stderr


def parse_fps(frac: str) -> float:
    if not frac or frac == "0/0":
        return 0.0
    if "/" in frac:
        n, d = frac.split("/", 1)
        return float(n) / float(d) if float(d) else 0.0
    return float(frac)


def check_ffprobe(video_path: Path, min_mbps: float):
    rc, out, err = run_capture([
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", str(video_path),
    ])
    if rc != 0:
        return [("ffprobe", False, f"ffprobe failed: {err.strip()}")]

    data = json.loads(out)
    v_streams = [s for s in data.get("streams", []) if s.get("codec_type") == "video"]
    a_streams = [s for s in data.get("streams", []) if s.get("codec_type") == "audio"]
    fmt = data.get("format", {})

    results = []
    if not v_streams:
        return [("Video stream", False, "No video stream found")]

    vs = v_streams[0]
    w, h = vs.get("width", 0), vs.get("height", 0)
    codec = vs.get("codec_name", "")
    profile = vs.get("profile", "")
    pix_fmt = vs.get("pix_fmt", "")
    c_range = vs.get("color_range", "unknown")
    c_space = vs.get("color_space", "unknown")
    c_prim = vs.get("color_primaries", "unknown")
    c_trc = vs.get("color_transfer", "unknown")
    r_fps = parse_fps(vs.get("r_frame_rate", "0/1"))
    avg_fps = parse_fps(vs.get("avg_frame_rate", "0/1"))
    v_bps = int(vs.get("bit_rate") or fmt.get("bit_rate") or 0)
    v_mbps = v_bps / 1_000_000.0

    results.append(("Resolution", w >= 1080 and h >= 1080, f"{w}x{h}"))
    results.append(("Codec & Profile", codec == "h264" and "High" in profile, f"{codec} ({profile})"))
    results.append(("Frame Rate (CFR)", abs(r_fps - avg_fps) < 0.05 and r_fps > 0, f"r={r_fps:.3f}, avg={avg_fps:.3f}"))
    results.append(("Pixel Format", pix_fmt == "yuv420p", pix_fmt))
    color_ok = (c_range == "tv" and c_space == "bt709" and c_prim == "bt709" and c_trc == "bt709")
    results.append(("Color BT.709 TV", color_ok, f"range={c_range}, space={c_space}, prim={c_prim}, trc={c_trc}"))
    results.append(("Video Bitrate", v_mbps >= min_mbps, f"{v_mbps:.2f} Mbps (min {min_mbps:.1f})"))

    if a_streams:
        aus = a_streams[0]
        acodec = aus.get("codec_name", "")
        sr = int(aus.get("sample_rate") or 0)
        ch = int(aus.get("channels") or 0)
        results.append(("Audio Stream", acodec == "aac" and sr == 48000 and ch == 2, f"{acodec}, {sr}Hz, {ch}ch"))
        v_dur = float(vs.get("duration") or fmt.get("duration") or 0)
        a_dur = float(aus.get("duration") or fmt.get("duration") or 0)
        diff = abs(v_dur - a_dur)
        results.append(("A/V Duration Sync", diff <= 0.05, f"video={v_dur:.3f}s, audio={a_dur:.3f}s (diff={diff:.4f}s)"))
    else:
        results.append(("Audio Stream", False, "No audio stream found"))

    return results


def check_loudness(video_path: Path, target_lufs: float, max_tp: float):
    rc, _, err = run_capture([
        "ffmpeg", "-hide_banner", "-i", str(video_path),
        "-af", "ebur128=peak=true", "-f", "null", "-",
    ])
    if rc != 0:
        return [("EBU R128 Loudness", False, "ffmpeg ebur128 failed")]

    # Parse final Summary block
    m_i = re.findall(r"Integrated loudness:\s*\n\s*I:\s*([-\d.]+)\s*LUFS", err)
    m_tp = re.findall(r"True peak:\s*\n\s*Peak:\s*([-\d.]+)\s*dBFS", err)
    if not m_i or not m_tp:
        return [("EBU R128 Loudness", False, "Could not parse ebur128 summary")]

    i_val = float(m_i[-1])
    tp_val = float(m_tp[-1])
    i_ok = abs(i_val - target_lufs) <= 0.6
    tp_ok = tp_val <= max_tp
    return [
        ("Integrated Loudness", i_ok, f"{i_val:.1f} LUFS (target {target_lufs:.1f} +/-0.6)"),
        ("True Peak", tp_ok, f"{tp_val:.1f} dBFS (max {max_tp:.1f})"),
    ]


def check_blackframes(video_path: Path, min_black_dur: float):
    rc, _, err = run_capture([
        "ffmpeg", "-hide_banner", "-i", str(video_path),
        "-vf", f"blackdetect=d={min_black_dur}:pix_th=0.10", "-an", "-f", "null", "-",
    ])
    if rc != 0:
        return [("Black Frame Scan", False, "ffmpeg blackdetect failed")]

    blacks = re.findall(r"black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)", err)
    if not blacks:
        return [("Black Frame Scan", True, "0 black segments detected")]
    desc = ", ".join(f"{s}s-{e}s ({d}s)" for s, e, d in blacks[:5])
    return [("Black Frame Scan", False, f"{len(blacks)} segment(s): {desc}")]


def main():
    parser = argparse.ArgumentParser(description="Broadcast-grade video QA hard-gate checker")
    parser.add_argument("video", type=Path, help="Path to MP4 video file")
    parser.add_argument("--target-lufs", type=float, default=-18.0, help="Target integrated LUFS (default: -18.0)")
    parser.add_argument("--max-tp", type=float, default=-1.8, help="Max true peak dBFS (default: -1.8)")
    parser.add_argument("--min-mbps", type=float, default=8.5, help="Min video bitrate Mbps for 10M CBR (default: 8.5)")
    parser.add_argument("--black-dur", type=float, default=0.1, help="Min black segment duration in sec (default: 0.1)")
    args = parser.parse_args()

    if not args.video.exists():
        print(f"ERROR: File not found: {args.video}", file=sys.stderr)
        sys.exit(2)
    for tool in ("ffprobe", "ffmpeg"):
        if not shutil.which(tool):
            print(f"ERROR: `{tool}` not found in PATH.", file=sys.stderr)
            sys.exit(2)

    print(f"\n=== QA Hard-Gate Report: {args.video.name} ===")
    all_checks = []
    all_checks.extend(check_ffprobe(args.video, args.min_mbps))
    all_checks.extend(check_loudness(args.video, args.target_lufs, args.max_tp))
    all_checks.extend(check_blackframes(args.video, args.black_dur))

    failed = 0
    for name, ok, detail in all_checks:
        icon = "PASS" if ok else "FAIL"
        if not ok:
            failed += 1
        print(f"  [{icon}] {name:<22} | {detail}")

    print("-" * 64)
    if failed == 0:
        print("RESULT: ALL GATES PASSED (0 failures)\n")
        sys.exit(0)
    else:
        print(f"RESULT: {failed} GATE(S) FAILED — please fix before delivery.\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
