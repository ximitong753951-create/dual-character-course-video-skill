# Dual-Character Course Video Skill（双角色对话式动画教学课视频生产 Skill）

一套**开箱即用、内置强冷启动引导**的开源 Agent Skill，用于端到端策划与制作**双角色对话式科普 / 教学动画短视频**（4:3 浅色磨砂视觉笔记 + 可选 3D 双演播室 + 广播级防平台二压导出）。

> **为什么要做成「双角色对话教学」？**
> 单人念稿讲知识点极易枯燥劝退；设定**两个性格互补的角色**（如「代表观众视角、爱追问的学员角色 A」×「专业沉稳、善用生活类比的讲师角色 B」），以一问一答的对话推进讲解，能天然制造信息差、吐槽缓冲与记忆锚点，大幅提升完播率与理解度。

---

## 核心特性

1. **零门槛冷启动四步强引导（Built-in Onboarding）**：
   即使你手里什么素材都没有，只要触发本 Skill，Agent 会严格按顺序带你从 0 到 1 搭好整套课程：
   - **Step 1 · 创建双角色形象**：先推荐并协助你设计/锁定两个对话角色的外形设定、人设分工与说话风格（配套 `templates/CHARACTER_SHEET.md`）；
   - **Step 2 · 确立课程大纲**：引导输入课程总大纲；若还没有，先配合你明确受众、教学目标与章节结构并定稿（配套 `templates/SYLLABUS_TEMPLATE.md`）；
   - **Step 3 · 编写逐字脚本**：引导输入本集脚本；若还没有，先按防幻觉调研规范与 5 秒无品牌钩子写出完整双角色逐字稿（配套 `templates/SCRIPT_TEMPLATE.md`）；
   - **Step 4 · 方案确认与全流程执行**：三要素齐备后再输出可执行方案（配音对齐 → 视觉笔记动画 / 3D 演播室 → 机器门禁审片 → BGM/SFX 三层混音 → 广播级 CBR 10M 导出 → 多平台封面），经你拍板后落地出片。
2. **教学理念先行**：围绕「是什么 → 为什么 → 怎么落地」与七步认知地图，培养能理解原理的观众，而不是枯燥的按钮操作说明书。
3. **高标准工业化视听工程**：
   - 随库附带通用 **4:3 浅色磨砂视觉笔记前端组件库**（`visual-kit/` + 自托管 `three.min.js`，零系统 Emoji）；
   - 随库附带 **3 个独立 Python 工具脚本**（`scripts/sfx.py` Freesound CC0/CC BY 商用音效检索器、`scripts/blender_exposure_gate.py` Blender 前景自动测光硬闸、`scripts/hook_blender_guard.py` 防过曝静态校验）；
   - 完整沉淀广播级防平台二压导出参数（`30fps CFR`、`H.264 High@4.1`、真 `CBR 10 Mbps`、`BT.709 TV`、`-18.0 LUFS`、Whisper 词级强制对齐）与 Colab GPU 云端分片防呆体系。

---

## 目录结构

```text
dual-character-course-video-skill/
├── README.md                                  # 本说明文档
├── SKILL.md                                   # Agent Skill 主入口（内置四步冷启动强引导 + 全流程路由）
├── LICENSE                                    # MIT License
├── templates/                                 # 开箱即用的共创模板
│   ├── CHARACTER_SHEET.md                     # Step 1：双角色形象与人设锁定卡
│   ├── SYLLABUS_TEMPLATE.md                   # Step 2：课程总大纲共创模板
│   └── SCRIPT_TEMPLATE.md                     # Step 3：双角色逐字脚本模板（含 5 秒钩子/关键词/反应点）
├── references/                                # 按需加载的分环节生产手册
│   ├── 01-onboarding-and-philosophy.md        # 冷启动四步引导细则与核心教学理念
│   ├── 02-script-writing.md                   # 逐字脚本规范、调研防幻觉、5 秒开场与交付自检
│   ├── 03-visual-notes-canvas.md              # 4:3 浅色磨砂视觉笔记母版、镜头节奏、字幕标黄与五重门禁
│   ├── 04-character-consistency-and-covers.md # 双角色外形一致性锁定方法与多平台独立构图封面规范
│   ├── 05-3d-studio-and-blender.md            # 3D 角色建模/贴图/180° 双演播室架构与 Blender 测光硬闸
│   ├── 06-audio-export-sfx.md                 # 广播级 CBR 10M 导出、Whisper 词级对齐、三层混音与 SFX 选音
│   └── 07-colab-cloud-render.md               # Colab GPU 上云静态体检、看门狗、断连续跑与多机分片
├── scripts/                                   # 纯通用可独立运行工程脚本
│   ├── blender_exposure_gate.py               # Blender 前景自动测光与曝光硬闸
│   ├── hook_blender_guard.py                  # Blender 场景脚本静态防过曝体检工具
│   └── sfx.py                                 # Freesound CC0 / CC BY 免版税商用音效检索与下载
└── visual-kit/                                # 通用 4:3 浅色磨砂视觉笔记组件库（无角色绑定，开箱即用）
    ├── README.md
    ├── theme.js                               # 色板、字号与安全区真源
    ├── components.js                          # 磨砂卡片、深色代码窗、胶囊标签、章节卡与字幕组件
    ├── icons.js                               # 自研扁平矢量图标库（零系统 Emoji）
    └── vendor/three.min.js                    # 本地自托管 Three.js 核心库
```

---

## 快速安装与开始

### 1. 安装到你的 Agent Skill 目录
兼容支持标准 `SKILL.md` 规范的各类 Coding / Creative Agent（Antigravity、Claude Code、Codex 等）：

```bash
# 全局安装示例
git clone https://github.com/ximitong753951-create/dual-character-course-video-skill.git \
  ~/.agents/skills/dual-character-course-video-skill

# 或安装到单个项目工作区
git clone https://github.com/ximitong753951-create/dual-character-course-video-skill.git \
  <YOUR_WORKSPACE>/.agent/skills/dual-character-course-video-skill
```

### 2. 对话触发示例
直接对 Agent 说：
> 「请使用 `dual-character-course-video-skill`，我想做一套面向新手的短视频教学课，帮我从头开始规划和制作。」

Agent 将自动触发 **冷启动四步引导**：
1. 先推荐你创建/定稿两个对话角色形象；
2. 再引导你输入或一起共创课程总大纲；
3. 再引导你输入或一起写完第一集双角色逐字脚本；
4. 最后输出完整制作方案，等你拍板后再动手配音、渲染、混音、导出与做封面。

### 3. 独立运行配套工具脚本
```bash
# 检索 Freesound CC0 免版税商用音效（零外部 Python 依赖）
python3 scripts/sfx.py freesound "soft whoosh" --license cc0 --urls
python3 scripts/sfx.py get ./sfx_out fs:123456 fs:789012

# 对 Blender 渲染脚本执行防过曝静态检查
python3 scripts/hook_blender_guard.py path/to/scene.py
```

---

## License

MIT License — 欢迎自由使用、修改与二次分发。使用第三方字体、音效、BGM 或外部素材时，请自行遵守对应 CC0 / CC BY / OFL 商用署名条款。
