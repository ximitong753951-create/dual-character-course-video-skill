# 示范案例 · 分阶段执行方案与广播级导出命令（Step 4 范例）

> 当角色卡、大纲、逐字脚本三要素定稿后，Agent 向用户汇报本方案，获同意后即可按步骤执行。

---

## 一、执行方案摘要（汇报给用户拍板）
- **画幅与帧率**：`4:3 1440×1080 @ 30fps CFR`（全系列统一浅色磨砂视觉母版）
- **本集主题点缀色**：光学蓝 `#0284C7`（浅底 `#E0F2FE` / 深调 `#0369A1`）
- **角色呈现**：每 12–18 秒穿插一次 180° 双演播室全幅反应镜头 + 全程左下/右下安全角实时 3D 演播小窗
- **音频与对齐**：本地 Whisper `small`（`word_timestamps=True`）生成 `timeline.json`；三层声场（居中人声 + 商用免版税 BGM 人声频段让位与侧链 + Freesound CC0 轻巧 SFX），校准至 **`I = -18.0 LUFS / TP ≤ -2.0 dBFS`**
- **质量门禁**：全帧渲染前过五重机器门禁 + 抽帧审片表；成片后过 `ffprobe` / `ebur128` / `blackdetect` 三项硬检 + 24 格实渲染接触表
- **交付清单**：终版 `.mp4`、词级 `.srt`、五平台独立封面 PNG、`CREDITS.md` 商用署名清单

---

## 二、广播级防二压单次直出命令示例

```bash
ffmpeg -y \
  -framerate 30 -i out/frames/%05d.png \
  -i out/master_mix_18lufs.wav \
  -vf "scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p" \
  -c:v libx264 -profile:v high -level:v 4.1 -preset medium \
  -b:v 10M -minrate 10M -maxrate 10M -bufsize 10M \
  -g 60 -keyint_min 60 -sc_threshold 0 \
  -x264-params "nal-hrd=cbr:force-cfr=1:colorprim=bt709:transfer=bt709:colormatrix=bt709:aq-mode=2:deblock=-1,-1" \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -ar 48000 -ac 2 -b:a 128k \
  -movflags +faststart \
  out/1.1_final_1440x1080_cbr10m.mp4
```

---

## 三、交付前必跑三项技术硬检

```bash
# 1) 规格与时长核验
ffprobe -v error -show_format -show_streams out/1.1_final_1440x1080_cbr10m.mp4

# 2) 集成响度与真峰值核验（目标 I ≈ -18.0 LUFS / TP ≤ -2.0 dBFS）
ffmpeg -i out/1.1_final_1440x1080_cbr10m.mp4 -af ebur128=peak=true -f null -

# 3) 异常黑帧检测（目标正片 0 异常黑帧）
ffmpeg -i out/1.1_final_1440x1080_cbr10m.mp4 -vf "blackdetect=d=0.1:pix_th=0.10" -f null -
```
