# 贡献指南（Contributing to Dual-Character Course Video Skill）

非常欢迎每一位创作者、动画师和开发者一起优化这套开源 Skill！无论你是修正一处文档错别字、补充一套更好看的配色主题，还是贡献新的自动化门禁脚本，我们都非常欢迎。

---

## 特别欢迎的贡献方向

1. **视觉母版与主题扩展（`visual-kit/`）**：
   - 新增更多 `theme.js` 主题色板（如暗调剧场风、暖纸拼贴风、高对比复古杂志风等）；
   - 新增高复用动画组件（时间线对拍器、对比擦除滑块、3D 翻转卡片等），严禁引入系统 Emoji；
   - 适配竖版 `3:4`（`1080×1440`）与横版 `16:9`（`1920×1080`）的响应式画布安全区配置。
2. **自动化工程脚本（`scripts/`）**：
   - 改进 `qa_check.py` / `lint_script.py` / `sfx.py`（保持纯 Python 标准库零依赖优先）；
   - 新增 Whisper 词级对齐与 `.srt` 字幕自动切片工具、Remotion / HyperFrames 工程脚手架适配器。
3. **跨 Agent 与多语言支持**：
   - 补充英文版 `SKILL.md` / `README.md` 或英文教学脚本示范；
   - 优化对更多 Agent 工具（Antigravity、Claude Code、Codex、Cursor 等）的触发提示词。
4. **更多实战示范案例（`examples/`）**：
   - 提交非科技领域（如英语口语、个人理财、设计美学、物理化学科普）的原创双角色示范案例。

---

## 如何提交贡献（Fork → Branch → PR）

1. 点击仓库右上角 **Fork**，将本仓库复制到你的 GitHub 账号下；
2. 克隆你 Fork 后的仓库并切出新分支：
   ```bash
   git clone https://github.com/<your-username>/dual-character-course-video-skill.git
   cd dual-character-course-video-skill
   git checkout -b feat/your-improvement
   ```
3. 完成修改并在本地运行自检（见下方红线）；
4. 提交清晰的 Commit 信息并推送到你的分支，然后在原仓库发起 **Pull Request**。

---

## 提交前必查红线

- **零本机私有路径**：严禁在脚本或文档中硬编码 `/Users/...`、`/home/...`、`C:\...` 等本机路径，一律改用相对路径或环境变量；
- **零敏感凭据**：严禁包含任何 API Key、Token、账号密码、私人邮箱或代理配置；
- **严格版权合规**：严禁上传未经授权的第三方字体、商用图片、音视频片段或有版权争议的 IP 角色形象；
- **脚本自检**：新增或修改 Python 脚本请通过 `python3 -m py_compile` 检查；修改示范脚本请运行 `python3 scripts/lint_script.py` 确认全绿通过。

感谢你的共建！
