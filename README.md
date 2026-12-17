<p align="center">
  <img src="docs/images/hero-banner.png" alt="Dual-Character Course Video Skill Hero Banner" width="100%" />
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-0284C7?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Format-Agent%20Skill%20(SKILL.md)-0F172A?style=flat-square" alt="Agent Skill" />
  <img src="https://img.shields.io/badge/Canvas-4%3A3%20Visual%20Notes%20(1440x1080)-059669?style=flat-square" alt="4:3 Visual Kit" />
  <img src="https://img.shields.io/badge/Export-CBR%2010M%20%7C%20BT.709%20%7C%20--18%20LUFS-D97706?style=flat-square" alt="Broadcast Spec" />
  <img src="https://img.shields.io/badge/Scripts-Pure%20Python%20Stdlib-6366F1?style=flat-square" alt="Zero Dependencies" />
</p>

<h2 align="center">双角色对话式动画教学课视频生产 Skill</h2>

<p align="center">
  <strong>从零基础冷启动到广播级成片交付的端到端开源 Agent Skill</strong><br/>
  内置「创建双角色 → 共创课程大纲 → 撰写逐字脚本 → 方案确认与全流程出片」四步强引导，附完整示范案例、4:3 浅色视觉笔记组件库与工程脚本。
</p>

---

## 目录导航

- [为什么需要「双角色对话式」动画教学？](#为什么需要双角色对话式动画教学)
- [视觉效果与架构总览](#视觉效果与架构总览)
- [核心亮点：内置四步冷启动强引导（Gate 0）](#核心亮点内置四步冷启动强引导gate-0)
- [完整实战示范案例（零门槛可抄）](#完整实战示范案例零门槛可抄)
- [真实对话交互示例（Agent 如何一步步带你开工）](#真实对话交互示例agent-如何一步步带你开工)
- [快速安装与使用](#快速安装与使用)
- [配套工程脚本与广播级质量门禁](#配套工程脚本与广播级质量门禁)
- [仓库目录结构](#仓库目录结构)
- [欢迎共建与 Roadmap](#欢迎共建与-roadmap)
- [常见问题（FAQ）](#常见问题faq)

---

## 为什么需要「双角色对话式」动画教学？

多数知识科普或技能教学短视频之所以完播率低、越看越像枯燥 PPT，通常踩了四个坑：
1. **单人念经无信息差**：没有观众嘴替提问与节奏缓冲，术语一来直接划走；
2. **盲目开工无全局规划**：没有课程总大纲和逐字脚本就急着生图写动画，改一句词全片返工；
3. **重软件按钮、轻底层原理**：只教点哪里或抄提示词，观众换个场景立刻不会用；
4. **导出被平台二压成马赛克**：2D 文字动画用低码率 CRF 导出，上传后文字边缘糊成一团。

本 Skill 将经过多期完整课程打磨验证的**制片方法论、视觉母版、门禁脚本与广播级导出参数**彻底标准化，并内置**零门槛四步冷启动引导**，让你从空白文件夹起步就能做出一套统一高级的系列动画课。

---

## 视觉效果与架构总览

### 0. 真实落地成片效果展示（实渲染成片截帧 & 动态预览）
> 以下截帧与动效片段直接截取自作者用本方法论跑通的真实成品剧集（`1440×1080 @ 30fps · CBR 10M` 实出画面）。本开源仓库本身**不绑定任何私人角色 IP**，使用本 Skill 时请按 Step 1 替换为你的自定义双角色。

<p align="center">
  <img src="docs/images/real-cases-gallery.jpg" alt="Real Rendered Production Episodes Gallery" width="98%" />
</p>

<table align="center">
  <tr>
    <td align="center" width="50%">
      <img src="docs/images/demo-clip-light-kit.gif" alt="Light Frosted Visual Kit Motion Demo" width="100%" /><br/>
      <sub><strong>浅色磨砂视觉母版动效实录</strong>：多轨扫描线 + 词级标黄字幕 + 3D 破框小窗</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/images/demo-clip-dark-studio.gif" alt="Dark Studio and Character Reaction Motion Demo" width="100%" /><br/>
      <sub><strong>暗调剧场与全幅角色反应镜实录</strong>：知识点转场切入全幅情绪吐槽镜头</sub>
    </td>
  </tr>
</table>

### 1. Step 1 示范：双角色互补对话形象（学员提问 × 讲师拆解）
> 下图为示范案例 [《极简 AI 创作课》](./examples/demo-episode/01_CHARACTER_SHEET.md) 中创建的虚拟双角色（小红狐「阿奇」× 猫头鹰「墨老师」）。你在使用本 Skill 时，可自由设定任意动物、卡通或拟人 IP 角色，并通过 3+ 不可漂移视觉锚点锁定跨期一致性。

<p align="center">
  <img src="docs/images/demo-dual-characters.jpg" alt="Demo Dual-Character Concept Showcase" width="92%" />
</p>

### 2. 正片画面示范：`visual-kit/` 4:3 浅色磨砂视觉笔记母版
> 全系列统一一套浅色磨砂底板、磨砂白卡、深色 macOS 指令窗与高对比语义色板（对比度 `≥ 4.5:1`、零系统 Emoji），**每期只需换 1 个主题点缀色 + 当期真实案例素材**；底部居中白字字幕搭配 6px 深色描边与单句最多 1 个 `#FFD43B` 标黄关键词。

<p align="center">
  <img src="docs/images/visual-kit-showcase.png" alt="4:3 Visual-Kit Live Frame Showcase" width="92%" />
</p>

### 3. 180° 正反打双演播室 & 4:3 画布安全区工程架构
> 严禁双角色共用同一背景与同一朝向；主光与视线严格 180° 镜像对视。B-roll 取消占底 28% 的旧对话条，整块画布留给干货与真实产物映射，并通过五重机器门禁杜绝静止、重叠与裁耳。

<p align="center">
  <img src="docs/images/layout-architecture.png" alt="180-Degree Studio and 4:3 Safe Zone Architecture" width="96%" />
</p>

### 4. 五平台独立构图封面规格矩阵
> 抖音 3:4、抖音 4:3、小红书 3:4、视频号 3:4（含朋友圈 `1:1 / 6:7` 居中安全框）与独立 16:9 横版**全部独立构图**，严禁裁切拉伸凑数；生图只产无字底图，文字全部由本地矢量字体精准排版。

<p align="center">
  <img src="docs/images/five-covers-spec.png" alt="Five-Platform Independent Cover Spec Matrix" width="96%" />
</p>

---

## 核心亮点：内置四步冷启动强引导（Gate 0）

即使你手里还没有角色设定、没有课程大纲、也没有写脚本，只要唤起本 Skill，Agent 会严格按下方流程图先引导共创，三要素齐备并经你确认方案后才正式开工：

```mermaid
flowchart LR
    A["用户发起课程需求"] --> B["Step 1: 推荐创建双角色形象<br/>(角色A学员 × 角色B讲师)<br/>templates/CHARACTER_SHEET.md"]
    B --> C{"是否已有<br/>课程总大纲?"}
    C -- 否 --> C1["Step 2: 配合共创并定稿大纲<br/>templates/SYLLABUS_TEMPLATE.md"]
    C -- 是 --> D
    C1 --> D{"是否已有<br/>本集逐字脚本?"}
    D -- 否 --> D1["Step 3: 调研防幻觉并撰写脚本<br/>(5秒无品牌钩子+关键词+反应点)<br/>templates/SCRIPT_TEMPLATE.md"]
    D -- 是 --> E
    D1 --> E["Step 4: 输出完整执行方案<br/>(配音/配色/预算/交付物)<br/>用户拍板确认"]
    E --> F["六阶段工业化制片闭环<br/>Whisper词级对齐 → 4:3视觉母版<br/>→ 五重门禁 → CBR 10M导出 → 五封面"]
```

---

## 完整实战示范案例（零门槛可抄）

为了让你一眼看清每一步最终长什么样，仓库内置了一整套从 Step 1 到 Step 4 跑通的完整示范案例（目录 [`examples/demo-episode/`](./examples/demo-episode/)）：

| 步骤 | 示范文件 | 内容亮点 |
| :---: | :--- | :--- |
| **Step 1** | [`01_CHARACTER_SHEET.md`](./examples/demo-episode/01_CHARACTER_SHEET.md) | 完整的双角色设定卡范例：角色定位、台词占比（35% vs 65%）、口头禅、3 个不可漂移视觉锚点与分场景眼镜切换 |
| **Step 2** | [`02_SYLLABUS.md`](./examples/demo-episode/02_SYLLABUS.md) | 三章五节完整课程总大纲范例：明确每集解决的痛点与专属知识边界，做到防重复、防剧透、单集可独立观看 |
| **Step 3** | [`03_SCRIPT_1.1.md`](./examples/demo-episode/03_SCRIPT_1.1.md) | 完整逐字脚本范例（《为什么抄了 100 条提示词还是出废片？》）：含 34 字无品牌 5 秒钩子、10 秒结构承诺、单句单 `【关键词】`、`REACT` 反应点与屏幕即抄骨架 |
| **Step 4** | [`04_PRODUCTION_PLAN.md`](./examples/demo-episode/04_PRODUCTION_PLAN.md) | 完整执行方案汇报模板 + 真 `CBR 10 Mbps` BT.709 单次直出 FFmpeg 命令 + `ffprobe` / `ebur128` / `blackdetect` 三项硬检命令 |

---

## 真实对话交互示例（Agent 如何一步步带你开工）

> **你**：「使用 `dual-character-course-video-skill`，我想做一套面向普通人的个人理财/效率/AI 入门短视频课，帮我从头开始。」
>
> **Agent（自动触发 Step 1）**：「太棒了！为了让教学既轻松又不枯燥，我建议我们先创建**两个互补角色**，以一问一答的对话形式来讲课：角色 A（占 30%–40% 台词，代表观众发问和总结）和角色 B（占 60%–70% 台词，沉稳讲透原理）。你更偏好动物卡通（如狐狸×猫头鹰）、拟人潮玩，还是职场双人形象？我们先把 `CHARACTER_SHEET.md` 定下来。」
>
> **你**：「就用小红狐学员配猫头鹰讲师，帮我定稿！」
>
> **Agent（自动进入 Step 2）**：「双角色已锁定！接下来请问你手里已经有**课程总大纲**吗？如果没有，告诉我这套课面向谁、大概计划做几集，我先配合你把整套课程大纲和每集边界定稿。」
>
> **你**：「还没有，帮我一起规划 3 章 5 节吧。」
>
> **Agent（大纲拍板后自动进入 Step 3）**：「大纲已锁定为只读母版！现在启动第 1.1 集，请问你已有**逐字脚本**吗？没有的话，我先核实资料防幻觉，按 5 秒无品牌钩子与双角色配比，先为你写出完整逐字脚本供你审定。」
>
> **你**：「脚本过审，开始吧！」
>
> **Agent（进入 Step 4 方案确认）**：「角色、大纲、脚本已全部齐备！以下是我为 1.1 集准备的执行方案（光学蓝点缀色、Whisper `small` 词级对齐、`visual-kit` 4:3 动画、Freesound CC0 音效、CBR 10M 单次直出与五平台封面），预计第三方付费消耗为 0，确认后我就按阶段推进！」

---

## 快速安装与使用

本仓库遵循标准 Agent Skill（`SKILL.md`）目录规范，兼容 **Antigravity、Claude Code、Codex、Cursor** 等支持 Skills 的主流 Agent。

### 方式一：安装为全局 Skill（推荐，所有新工作区自动可用）
```bash
git clone https://github.com/ximitong753951-create/dual-character-course-video-skill.git \
  ~/.agents/skills/dual-character-course-video-skill
```

### 方式二：安装到单个项目工作区
```bash
git clone https://github.com/ximitong753951-create/dual-character-course-video-skill.git \
  <YOUR_WORKSPACE>/.agent/skills/dual-character-course-video-skill
```

### 字体准备（使用 `visual-kit/` 前必做）
为保持仓库轻量且严格合规，未打包大体积中文字体二进制文件。渲染前请下载免费商用 OFL 开源字体放入本地 `fonts/` 目录：
- **正片字幕与标题**：思源黑体（Noto Sans SC Bold）
- **代码/指令窗**：JetBrains Mono
- **杂志感封面排版（可选）**：马善政毛笔楷书（`MaShanZheng-Regular.ttf`）+ `Kalam-Bold.ttf`

---

## 配套工程脚本与广播级质量门禁

### 1. 随库附带 5 个开箱即用 Python 脚本（`scripts/`，纯标准库零依赖）

```bash
# ① 一键体检双角色逐字脚本（查多关键词、元话语、跨集回顾与 REACT 密度）
python3 scripts/lint_script.py examples/demo-episode/03_SCRIPT_1.1.md

# ② 一键跑完交付三项硬检（ffprobe 编码规格 + EBU R128 响度 + 异常黑帧扫描）
python3 scripts/qa_check.py path/to/your_final_video.mp4

# ③ Freesound 免版税商用音效检索与并行下载
python3 scripts/sfx.py freesound "soft whoosh" --license cc0 --urls
python3 scripts/sfx.py freesound "ui click" --license cc0 --sort short -n 8 --urls
python3 scripts/sfx.py get ./sfx_out fs:123456 fs:789012

# ④ Blender 场景防过曝静态体检（检查 World 照明分离、HSV 反照率压限与自动测光）
python3 scripts/hook_blender_guard.py path/to/your_blender_scene.py

# ⑤ Blender 前景像素自动测光硬闸模块（在 Blender Python 脚本中直接 import 调用）
# from blender_exposure_gate import split_world_camera_lighting, auto_expose_foreground
```

### 2. 五重机器门禁 + 三项广播级交付硬检

| 检查阶段 | 检查项 | 硬性放行标准 |
| :--- | :--- | :--- |
| **渲染前（画面门禁）** | 1 秒前景静止探针 & 停顿闪字探针 | `0` 处异常静止、`0` 处换气闪字 |
| **渲染前（画面门禁）** | 代码与图标洁净度 | JS `0` 报错、系统 Emoji `0` 个、纯函数确定性渲染 |
| **渲染前（画面门禁）** | 字幕与包围盒安全检查 | 字幕无越界、单卡 `≤ 1` 黄词、3D/卡片重叠 `≤ 12px`、头像顶边 `maxTopAlpha === 0` |
| **成片后（技术硬检）** | `ffprobe` 编码规格 | `1440×1080 @ 30fps CFR` · `H.264 High@4.1` · 真 `CBR 10M` · 固定 2s GOP · `yuv420p BT.709 TV` · 零 USM 锐化 |
| **成片后（技术硬检）** | `ffmpeg -af ebur128` 响度实测 | 集成响度 `I ≈ -18.0 LUFS`，真峰值 `TP ≤ -2.0 dBFS` |
| **成片后（技术硬检）** | `ffmpeg -vf blackdetect` 黑帧扫描 | 正片 `0` 异常黑帧，外加 24 格实渲染接触表目视复核 |

---

## 仓库目录结构

```text
dual-character-course-video-skill/
├── README.md                                  # 项目图文总览与快速上手指南
├── SKILL.md                                   # Agent Skill 主入口（内置四步冷启动强引导 + 六阶段路由）
├── CONTRIBUTING.md                            # 社区贡献指南与 PR 规范
├── LICENSE                                    # MIT License
├── .github/                                   # GitHub Issue / PR 协作模板
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/
│   └── images/                                # 仓库展示图、架构图与 visual-kit 渲染效果图
│       ├── hero-banner.png
│       ├── real-cases-gallery.jpg
│       ├── demo-clip-light-kit.gif
│       ├── demo-clip-dark-studio.gif
│       ├── demo-dual-characters.jpg
│       ├── visual-kit-showcase.png
│       ├── layout-architecture.png
│       └── five-covers-spec.png
├── templates/                                 # 冷启动共创空白模板（开箱即填）
│   ├── CHARACTER_SHEET.md                     # Step 1：双角色形象与外形锚点锁定卡
│   ├── SYLLABUS_TEMPLATE.md                   # Step 2：课程总大纲模板
│   └── SCRIPT_TEMPLATE.md                     # Step 3：双角色逐字脚本模板
├── examples/
│   └── demo-episode/                          # 完整端到端示范案例（《极简 AI 创作课》1.1 集）
│       ├── 01_CHARACTER_SHEET.md
│       ├── 02_SYLLABUS.md
│       ├── 03_SCRIPT_1.1.md
│       └── 04_PRODUCTION_PLAN.md
├── references/                                # 按需加载的分环节生产规范（零冗余上下文消耗）
│   ├── 01-onboarding-and-philosophy.md        # 四步引导细则与核心教学理念（七步认知地图）
│   ├── 02-script-writing.md                   # 逐字脚本规范、调研防幻觉、5 秒开场与交付自检
│   ├── 03-visual-notes-canvas.md              # 4:3 浅色视觉笔记母版、节奏、字幕标黄与五重门禁
│   ├── 04-character-consistency-and-covers.md # 双角色外形一致性锁定方法与五平台封面规范
│   ├── 05-3d-studio-and-blender.md            # 3D 角色建模/贴图/180° 双演播室与 Blender 测光闸
│   ├── 06-audio-export-sfx.md                 # 广播级 CBR 10M 导出、Whisper 对齐、三层混音与 SFX
│   └── 07-colab-cloud-render.md               # Colab GPU 上云静态体检、看门狗、断连续跑与多机分片
├── scripts/                                   # 纯通用可独立运行工程脚本（纯标准库）
│   ├── lint_script.py                         # 双角色逐字脚本红线一键体检器
│   ├── qa_check.py                            # 广播级交付三项硬检一键脚本（ffprobe/ebur128/blackdetect）
│   ├── sfx.py                                 # Freesound CC0/CC BY 免版税音效检索与下载
│   ├── blender_exposure_gate.py               # Blender 前景自动测光硬闸
│   └── hook_blender_guard.py                  # Blender 防过曝静态校验工具
└── visual-kit/                                # 通用 4:3 浅色磨砂视觉笔记前端组件库
    ├── README.md
    ├── theme.js
    ├── components.js
    ├── icons.js
    └── vendor/three.min.js
```

---

## 欢迎共建与 Roadmap

非常欢迎通过 **Issue** 提建议或直接 **Fork + Pull Request** 一起打磨这套开源 Skill！详细规范请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。

### 社区重点欢迎共建方向（Roadmap）
- [ ] **更多 `visual-kit/` 主题色板与组件**：如暗调剧场风、暖纸杂志拼贴风、时间线对拍器组件、前后对比擦除滑块组件；
- [ ] **多画幅响应式安全区预设**：原生支持竖版 `3:4`（`1080×1440`）与横版 `16:9`（`1920×1080`）一键切换；
- [ ] **Whisper 词级强制对齐与 `.srt` 自动切片脚本**：补充开箱即用的 `scripts/align_subtitles.py`；
- [ ] **英文版 Skill & 多学科示范案例**：补充英文 `SKILL.md` 及英语/理财/物理科普等非 AI 领域示范；
- [ ] **Remotion / 开源 3D 演播室开放布景模板**：提供可直接运行的零版权开源 3D 双演播室脚手架。

---

## 常见问题（FAQ）

<details>
<summary><strong>1. 我没有 3D 建模经验，必须用 Blender 做 3D 角色才能用这套 Skill 吗？</strong></summary>

不需要。你可以先用 2D 角色表情图或透明贴图快速跑通全套 4:3 浅色视觉笔记课程；等栏目跑稳定、需要更高表现力时，再按 `references/05-3d-studio-and-blender.md` 升级为 3D 半身小窗或 180° 双演播室。
</details>

<details>
<summary><strong>2. 为什么强调「先有角色、大纲、脚本，再做画面」？</strong></summary>

视频制作里返工成本最高的是画面与配音对齐。先花 15 分钟把双角色特征、单集边界和逐字脚本锁死，后续的 Whisper 词级时间轴、字幕标黄、反应镜头、SFX 与封面就能全部确定性自动化推进，避免推倒重来。
</details>

<details>
<summary><strong>3. 为什么导出一定要真 CBR 10 Mbps，而不用默认的 CRF？</strong></summary>

2D 浅色视觉笔记和代码/UI 动画画面静态区域大，默认 CRF 编码经常把码率压到 1–2 Mbps；主流短视频平台会对低码率源片触发激进的低清档二次压缩，导致文字发虚起毛刺。实测锁定真 CBR 10M + 固定 2s GOP + BT.709 TV + 零 USM 锐化可显著提升平台清晰度保留率。
</details>

<details>
<summary><strong>4. 我可以改成竖版 3:4 或横版 16:9 吗？</strong></summary>

可以。核心方法论、四步引导、脚本红线、Whisper 词级对齐、三层混音和广播级编码参数完全跨画幅通用，仅需按目标画幅调整 `visual-kit/theme.js` 的画布尺寸与安全边距即可。
</details>

---

## License

本项目采用 [MIT License](./LICENSE) 开源，欢迎 Star、Fork 与二次定制。使用第三方音效、BGM、字体或外部素材时，请遵守对应 CC0 / CC BY / OFL 商用署名协议并做好独立署名登记。
