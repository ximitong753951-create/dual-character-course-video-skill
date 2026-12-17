# 06 · 音频规范、SFX 检索、广播级导出与交付硬检

> 配套工具：`scripts/sfx.py`（纯 Python 标准库，零外部依赖）。

---

## 一、视频编码与防平台二压发糊参数（唯一真源）

- **画幅与帧率**：默认 4:3 `1440×1080`（兼容 3:4 `1080×1440` / 16:9 `1920×1080`），**`30fps CFR`**（恒定帧率，严禁补帧/插帧）。
- **容器与编码**：MP4（`-movflags +faststart`），`libx264 -profile:v high -level:v 4.1`（不用 H.265 作为投放主格式）。
- **色彩与像素格式（严守）**：
  - `-pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709`；
  - RGB → YUV 显式指定 `scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int`；
  - 严禁 `yuvj420p`、全范围 `pc`、`bt470bg`、`unknown` 与 HDR 标头混入。
- **防平台二压发糊码率与 GOP**：
  - 2D 视觉笔记/UI 动画严禁仅用低码率 CRF 导致平台触发低清档二压；1080p 统一使用 **真 CBR `10 Mbps`**：
    `-preset medium -b:v 10M -minrate 10M -maxrate 10M -bufsize 10M`
    `-x264-params "nal-hrd=cbr:force-cfr=1:colorprim=bt709:transfer=bt709:colormatrix=bt709:aq-mode=2:deblock=-1,-1"`
  - 固定 2 秒 GOP（`-g 60 -keyint_min 60 -sc_threshold 0`）。
- **零 USM 锐化红线**：代码矢量/Canvas 画面像素级锐利，严禁叠加 `unsharp`（防止文字边缘振铃光晕在二压后发脏）。
- **单次直出母带**：从无损 PNG 帧/无损源首次单次直出高规格成片，严禁把已压缩 MP4 二次重压；单文件超 2 GB 须提醒用户。
- **音频规格**：AAC-LC，48 kHz，立体声，128 kbps；整片响度 **`I = -18.0 LUFS / TP ≤ -2.0 dBFS`**。

---

## 二、配音验收、Whisper 词级强制对齐与语速规范

1. **原始配音只读 + 词级对齐**：原始配音文件只读不改；跑本地 Whisper `small`（`word_timestamps=True` + `condition_on_previous_text=False` 防长音频复读幻觉）导出词级时间轴真源 `timeline.json`，直接驱动短字幕切片与画面/SFX 锚点。
2. **逐句核对与残余尾音清零**：对齐后执行脚本逐字 diff，检出漏句、错读或 TTS 为防切尾字遗留的多余提示音时，在合成管线中对静音谷做 `15ms` 余弦淡变静音切除并验证 `peak = 0.000000`；有问题的句子仅重配单句。
3. **句尾截断审查**：每句末字声母、韵母、鼻韵尾与轻声须完整发完并留 `0.5–1s` 余韵，严禁把裁剪或变速压在尾字上。

---

## 三、三层声场混音规范

- **选曲原则**：每期按内容节奏单独选曲，严禁套用固定默认曲库；仅使用商用免版税或 CC0 / CC BY 合规曲目，**署名统一写入独立文本 `CREDITS.md`，严禁入画、入字幕或入片尾**。
- **人声让位与侧链参数**：
  - BGM 人声核心频段让位滤波：`highpass=f=90,lowpass=f=3800,equalizer=f=2000:t=q:w=1.2:g=-5`；
  - 口播段净电平压低至人声下约 `-22 ~ -24 dB`（`volume=0.14–0.16`），叠加柔和侧链压低（`sidechaincompress=threshold=0.020:ratio=4.5:attack=25:release=650:makeup=1`）；
  - 若含无口播样片高光展播窗，侧链自然释放并将 BGM 温和上扬至 `0.24–0.26`；正片 SFX 仅作轻巧点缀（总增益 `0.48–0.52`）；
  - 统一经两遍 `loudnorm` 校准至 **`I = -18.0 LUFS / TP ≤ -2.0 dBFS`**。

---

## 四、商用 SFX 检索与判质规范（`scripts/sfx.py`）

```bash
# 1) 检索 CC0 商用免费音效（加 --urls 输出试听链）
python3 scripts/sfx.py freesound "<English query>" --license cc0 --urls

# 2) CC0 候选不足时放宽至 CC0 + CC BY（严禁商用 BY-NC）
python3 scripts/sfx.py freesound "<English query>" --license by -n 8 --urls

# 3) 按最短时长优先检索（适合 UI 点击、卡片弹出、轻扫转场）
python3 scripts/sfx.py freesound "<English query>" --license cc0 --sort short -n 8 --urls

# 4) 单命令并行批量下载
python3 scripts/sfx.py get <target_sfx_dir> fs:<id1> fs:<id2> ...
```

**选音判质铁律**：先翻译动作为精准英文短词；优先高下载量与多评分人数；精读描述淘汰 `built-in mic` / `made with my mouth` 等低保真录制品；下载后用 `ffprobe`/`ffmpeg` 核对有效发声时长与尾音能量；使用 CC BY 须完整登记 `[credit <author>]` 与 Freesound ID 至 `CREDITS.md`。

---

## 五、三项技术硬检与交付清单

- 成片后抽 24 格实渲染接触表目视复核，并全绿通过三项硬检：
  1. `ffprobe` 规格与音画时长一致；
  2. `ffmpeg -af ebur128` 实测 `I ≈ -18.0 LUFS`、`TP ≤ -2.0 dBFS`；
  3. `ffmpeg -vf blackdetect` 正片 `0` 异常黑帧。
- **版权与合规**：第三方素材、字体、BGM、SFX 仅限商用免版税或 CC0 / CC BY / OFL，来源与协议完整写入 `CREDITS.md`。
- **交付清单**：① 唯一终版成片 `.mp4` ② 同步 `.srt` ③ 独立开场审片版（如有） ④ 多平台独立封面 ⑤ `CREDITS.md` 署名清单。
