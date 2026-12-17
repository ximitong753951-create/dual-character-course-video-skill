#!/usr/bin/env python3
"""
Blender Foreground Exposure Gate & Auto-Expose Utility (.agent/tools/blender_exposure_gate.py)
Enforces .agent/rules/05-blender-colab.md Section 7:
  - Clipping rate (foreground luma > 0.95) <= 2.0%
  - Foreground median luma in [0.42, 0.62]
  - Dynamic contrast (P95 - P10) >= 0.35

Two ways to use:
  1. Standalone CLI check on any rendered RGBA PNG:
     python3 .agent/tools/blender_exposure_gate.py check <rgba_image.png>
  2. Inside any Blender bpy script (before final render):
     from blender_exposure_gate import split_world_camera_lighting, auto_expose_foreground
     split_world_camera_lighting(scene.world, env_strength=0.20)
     stats = auto_expose_foreground(scene, target_median=0.52)
"""
import json, math, os, sys, tempfile
import numpy as np


def measure_rgba_array(rgba_01: np.ndarray, alpha_thresh: float = 0.5) -> dict:
    """Measure Rec.709 sRGB luma statistics on foreground (alpha > alpha_thresh) pixels."""
    if rgba_01.shape[-1] == 4:
        mask = rgba_01[:, :, 3] > alpha_thresh
        rgb = rgba_01[:, :, :3][mask]
    else:
        rgb = rgba_01[:, :, :3].reshape(-1, 3)
    if len(rgb) < 64:
        return {"ok": False, "error": "foreground_too_small", "fg_pixels": int(len(rgb))}

    luma = 0.2126 * rgb[:, 0] + 0.7152 * rgb[:, 1] + 0.0722 * rgb[:, 2]
    median = float(np.median(luma))
    p10 = float(np.percentile(luma, 10))
    p90 = float(np.percentile(luma, 90))
    p95 = float(np.percentile(luma, 95))
    clip_rate = float(np.mean(luma > 0.95))
    contrast = p95 - p10

    reasons = []
    if clip_rate > 0.02:
        reasons.append(f"clip_rate={clip_rate:.3%} > 2.0%")
    if median > 0.62:
        reasons.append(f"median={median:.3f} > 0.62 (overexposed)")
    elif median < 0.42:
        reasons.append(f"median={median:.3f} < 0.42 (underexposed)")
    if contrast < 0.35:
        reasons.append(f"contrast(P95-P10)={contrast:.3f} < 0.35 (flat lighting)")

    return {
        "ok": len(reasons) == 0,
        "fg_pixels": int(len(rgb)),
        "median": round(median, 4),
        "p10": round(p10, 4),
        "p90": round(p90, 4),
        "p95": round(p95, 4),
        "contrast": round(contrast, 4),
        "clip_rate": round(clip_rate, 5),
        "reasons": reasons,
    }


def measure_png(path: str) -> dict:
    from PIL import Image
    im = Image.open(path).convert("RGBA")
    arr = np.asarray(im, dtype=np.float32) / 255.0
    return measure_rgba_array(arr)


def split_world_camera_lighting(world, env_strength: float = 0.20, env_color=(0.85, 0.88, 0.95, 1.0)):
    """
    Rewire an existing Blender World node tree with Light Path -> Is Camera Ray so the
    bright visible backdrop never floods and washes out foreground subjects.
    """
    if world is None or not world.use_nodes:
        return
    nt = world.node_tree
    out = next((n for n in nt.nodes if n.type == 'OUTPUT_WORLD'), None)
    if out is None or not out.inputs["Surface"].is_linked:
        return
    cam_bg_sock = out.inputs["Surface"].links[0].from_socket

    lp = nt.nodes.new("ShaderNodeLightPath")
    env_bg = nt.nodes.new("ShaderNodeBackground")
    env_bg.inputs["Color"].default_value = env_color
    env_bg.inputs["Strength"].default_value = min(0.22, float(env_strength))

    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(env_bg.outputs["Background"], mix.inputs[1])  # non-camera rays (lighting)
    nt.links.new(cam_bg_sock, mix.inputs[2])                   # camera rays (backdrop)
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])


def auto_expose_foreground(scene, target_median: float = 0.52, max_iters: int = 4, probe_res: int = 360) -> dict:
    """
    Inside Blender bpy: renders fast low-sample transparent foreground probes and iteratively
    adjusts scene.view_settings.exposure until the foreground passes the exposure gate.
    Restores all render resolution/sample/transparency settings before returning.
    """
    import bpy

    saved = (
        scene.render.resolution_x,
        scene.render.resolution_y,
        scene.render.resolution_percentage,
        scene.render.film_transparent,
        scene.render.image_settings.file_format,
        scene.render.image_settings.color_mode,
        scene.render.filepath,
        getattr(scene.eevee, "taa_render_samples", None),
        getattr(scene.cycles, "samples", None),
    )

    tmp_png = os.path.join(tempfile.gettempdir(), "_blender_exposure_probe.png")
    last_stats = {}
    try:
        aspect = saved[0] / max(1, saved[1])
        scene.render.resolution_x = int(round(probe_res * aspect))
        scene.render.resolution_y = int(probe_res)
        scene.render.resolution_percentage = 100
        scene.render.film_transparent = True
        scene.render.image_settings.file_format = 'PNG'
        scene.render.image_settings.color_mode = 'RGBA'
        scene.render.filepath = tmp_png
        if hasattr(scene.eevee, "taa_render_samples"):
            scene.eevee.taa_render_samples = 4
        if hasattr(scene.cycles, "samples"):
            scene.cycles.samples = 8

        for it in range(max_iters):
            bpy.ops.render.render(write_still=True)
            img = bpy.data.images.load(tmp_png, check_existing=False)
            w, h = img.size[0], img.size[1]
            arr = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))
            bpy.data.images.remove(img)
            stats = measure_rgba_array(arr)
            stats["exposure"] = round(float(scene.view_settings.exposure), 3)
            stats["iter"] = it + 1
            last_stats = stats
            if stats.get("error"):
                break
            if stats["ok"] and abs(stats["median"] - target_median) < 0.05:
                break
            # Adjust EV gently (linearized approximation: ~2.2 gamma)
            cur = max(0.05, stats["median"])
            delta_ev = math.log2(target_median / cur) * 1.4
            if stats["clip_rate"] > 0.02:
                delta_ev = min(delta_ev, -0.35)
            delta_ev = max(-1.5, min(1.5, delta_ev))
            scene.view_settings.exposure = float(scene.view_settings.exposure) + delta_ev
    finally:
        (scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage,
         scene.render.film_transparent, scene.render.image_settings.file_format,
         scene.render.image_settings.color_mode, scene.render.filepath,
         eevee_s, cyc_s) = saved
        if eevee_s is not None and hasattr(scene.eevee, "taa_render_samples"):
            scene.eevee.taa_render_samples = eevee_s
        if cyc_s is not None and hasattr(scene.cycles, "samples"):
            scene.cycles.samples = cyc_s
        if os.path.exists(tmp_png):
            try: os.remove(tmp_png)
            except OSError: pass

    print("[EXPOSURE_GATE]", json.dumps(last_stats, ensure_ascii=False), flush=True)
    return last_stats


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "check":
        res = measure_png(sys.argv[2])
        print(json.dumps(res, ensure_ascii=False, indent=2))
        sys.exit(0 if res["ok"] else 1)
    print("Usage: python3 blender_exposure_gate.py check <rgba_image.png>")
    sys.exit(2)
