#!/usr/bin/env python3
"""
Antigravity PreToolUse Hard Guard for Blender Rendering (.agent/tools/hook_blender_guard.py)
Enforces .agent/rules/05-blender-colab.md Section 7 with ZERO always-on context overhead:
  1. Blocks writing/editing any bpy render script that omits blender_exposure_gate
     (split_world_camera_lighting / Is Camera Ray + auto_expose_foreground) or hardcodes
     unseparated bright World / positive exposure.
  2. Blocks running Blender via run_command on any non-compliant .py render script.

Escape hatch for non-final clay/geometry QA scripts: include `# exposure-gate: skip`
in the first 30 lines of the script.
"""
import json
import os
import re
import shlex
import sys


def allow():
    print(json.dumps({"decision": "allow"}))
    sys.exit(0)


def deny(reason: str):
    print(json.dumps({"decision": "deny", "reason": reason}, ensure_ascii=False))
    sys.exit(0)


def audit_blender_source(code: str, label: str):
    """Return list of violation strings if code is a bpy render script violating 05 §7."""
    # Only enforce on Python scripts that both import bpy and render frames
    if not re.search(r"\bimport\s+bpy\b|\bfrom\s+bpy\b", code):
        return []
    if "bpy.ops.render.render" not in code:
        return []

    # Explicit escape hatch for clay/wireframe/utility scripts
    head = "\n".join(code.splitlines()[:30])
    if "exposure-gate: skip" in head:
        return []

    violations = []
    has_gate_import = "blender_exposure_gate" in code
    has_world_split = (
        "split_world_camera_lighting" in code
        or ("ShaderNodeLightPath" in code and "Is Camera Ray" in code)
    )
    has_auto_expose = (
        "auto_expose_foreground" in code
        or "measure_rgba_array" in code
        or "measure_png" in code
    )

    if not has_world_split:
        violations.append(
            "缺少 World 背景与照明分离（未调用 split_world_camera_lighting 或 ShaderNodeLightPath -> Is Camera Ray）"
        )
    if not has_auto_expose:
        violations.append(
            "缺少前景像素自动测光校准/曝光硬闸（未调用 blender_exposure_gate.auto_expose_foreground）"
        )
    if not has_gate_import and not (has_world_split and has_auto_expose):
        violations.append("未引入 .agent/tools/blender_exposure_gate.py")

    # Catch blatantly hardcoded positive exposure when auto_expose is absent
    if not has_auto_expose:
        m_exp = re.search(r"view_settings\.exposure\s*=\s*([0-9]+\.?[0-9]*)", code)
        if m_exp and float(m_exp.group(1)) > 0.05:
            violations.append(f"硬编码正曝光 exposure={m_exp.group(1)} > 0.05（极易过曝发白）")

    # Catch high world strength without Is Camera Ray isolation
    if not has_world_split:
        for m_str in re.finditer(
            r'bg\.inputs\[\s*["\']Strength["\']\s*\]\.default_value\s*=\s*([0-9]+\.?[0-9]*)',
            code,
        ):
            if float(m_str.group(1)) > 0.35:
                violations.append(
                    f"未隔离 Camera Ray 却设置高亮 World Strength={m_str.group(1)} > 0.35（会把前景洗白）"
                )

    return violations


def format_deny_msg(label: str, violations: list) -> str:
    bullet = "\n".join(f"  - {v}" for v in violations)
    return (
        f"[Blender 防过曝硬闸拦截] 目标脚本 `{label}` 未通过 05 规则第七节体检：\n"
        f"{bullet}\n"
        f"处理方式：\n"
        f"  1. 先读取 `.agent/rules/05-blender-colab.md` 第七节；\n"
        f"  2. 在脚本中引入 `.agent/tools/blender_exposure_gate.py`，渲染前调用 "
        f"`split_world_camera_lighting(scene.world, env_strength=0.20)` 与 `auto_expose_foreground(scene)`；\n"
        f"  3. 若确为纯白模/几何结构检查脚本，请在文件前 30 行加 `# exposure-gate: skip (原因)` 后重试。"
    )


def extract_python_scripts_from_cmd(cmd: str, cwd: str) -> list:
    """Extract .py paths passed to Blender via --python / -P (expanding simple VAR=val assignments)."""
    if not re.search(r"(?i)\bblender\b", cmd):
        return []
    # Collect simple shell variable assignments like SCRIPT="/path/to/a.py"
    env_vars = {}
    for m in re.finditer(r'(?:^|[;\n\s])([A-Za-z_][A-Za-z0-9_]*)=("([^"]*)"|\'([^\']*)\'|([^\s;&|]+))', cmd):
        val = m.group(3) if m.group(3) is not None else (m.group(4) if m.group(4) is not None else m.group(5))
        env_vars[m.group(1)] = val

    def expand_vars(s: str) -> str:
        def repl(m):
            k = m.group(1) or m.group(2)
            return env_vars.get(k, m.group(0))
        return re.sub(r'\$\{([A-Za-z_][A-Za-z0-9_]*)\}|\$([A-Za-z_][A-Za-z0-9_]*)', repl, s)

    expanded = expand_vars(cmd)
    paths = []
    for m in re.finditer(r'(?:--python|-P)\s+("([^"]+)"|\'([^\']+)\'|([^\s;&|]+))', expanded):
        raw = m.group(2) or m.group(3) or m.group(4)
        if not raw or not raw.endswith(".py"):
            continue
        p = raw if os.path.isabs(raw) else os.path.normpath(os.path.join(cwd, raw))
        paths.append(p)
    return paths


def main():
    try:
        payload = json.load(sys.stdin)
    except Exception:
        allow()

    tc = payload.get("toolCall") or {}
    tname = (tc.get("name") or "").lower()
    args = tc.get("args") or {}
    cwd = payload.get("cwd") or os.getcwd()

    # Case 1: write_file / edit_file
    if tname in ("write_file", "write_to_file", "edit_file", "replace_file_content"):
        path = args.get("Path") or args.get("TargetFile") or ""
        if not path.endswith(".py"):
            allow()
        # Never block editing the guard/gate tools themselves or archive
        norm = path.replace("\\", "/")
        if "/.agent/tools/" in norm or "/.agents/tools/" in norm or "/_archive/" in norm:
            allow()

        code = ""
        if tname in ("write_file", "write_to_file"):
            code = args.get("Content") or args.get("CodeContent") or ""
        else:
            # Simulate edit against current file on disk
            if os.path.exists(path):
                try:
                    cur = open(path, encoding="utf-8", errors="ignore").read()
                    target = args.get("Target") or args.get("TargetContent") or ""
                    repl = args.get("Replacement") or args.get("ReplacementContent") or ""
                    code = cur.replace(target, repl) if target else cur
                except Exception:
                    allow()
            else:
                code = args.get("Replacement") or args.get("ReplacementContent") or ""

        violations = audit_blender_source(code, os.path.basename(path))
        if violations:
            deny(format_deny_msg(path, violations))
        allow()

    # Case 2: run_command invoking Blender --python <script.py>
    if tname == "run_command":
        cmd = args.get("CommandLine") or ""
        scripts = extract_python_scripts_from_cmd(cmd, cwd)
        for sp in scripts:
            if not os.path.exists(sp):
                continue
            try:
                code = open(sp, encoding="utf-8", errors="ignore").read()
            except Exception:
                continue
            violations = audit_blender_source(code, sp)
            if violations:
                deny(format_deny_msg(sp, violations))
        allow()

    allow()


if __name__ == "__main__":
    main()
