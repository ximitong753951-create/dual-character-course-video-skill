/*
 * 双角色动画课程视频统一视觉母版 — 主题、色板、字号与安全区真源
 * 规范依据：.agent/rules/02-visual-notes-intro.md（第三、四、五、七节）
 * 用法：每期仅调用 VKTheme.create({ accent, accentBright, accentSoft, accentDeep }) 替换 1 个主题点缀色。
 */
(function (root) {
  "use strict";

  const BASE = {
    // 画布规格（4:3 1080p 30fps）
    W: 1440,
    H: 1080,
    FPS: 30,

    // 安全区（四边 >= 64px，标题 >= 96px，字幕独占 y >= 900，主体底边 <= 860）
    SAFE: {
      margin: 64,
      titleMargin: 96,
      stageTop: 108,       // 左上节名胶囊下方
      stageBottom: 856,    // 严格 <= 860，绝不侵入字幕带
      subtitleBandTop: 900,
      subtitleY: 974,
      subtitleMaxWidth: 950, // <= 66% 画幅宽度
    },

    // 字号体系（手机可读底线：最小字号 28px）
    FONT: {
      sans: '"SeriesSans", "Noto Sans SC", "PingFang SC", "Hiragino Sans GB", sans-serif',
      mono: '"SeriesMono", "JetBrains Mono", "Menlo", "SF Mono", monospace',
      subtitle: 56,     // 底线 52
      heroTitle: 84,    // 72–96
      chapterTitle: 78, // 72–96
      cardTitle: 50,    // 48–56
      body: 42,         // 40–44
      code: 34,         // 32–36（代码窗最多 6 行，禁止缩字硬塞）
      capsule: 30,      // 左上节名胶囊 28–32
      caption: 28,      // 辅助说明（硬底线 28px）
    },

    // 全系列统一浅色磨砂底色与表面体系
    SURFACE: {
      bgTop: "#F4F7FC",
      bgMid: "#EEF2F9",
      bgBot: "#F7F4FA",
      gridDot: "rgba(100, 116, 139, 0.14)",
      cardFill: "rgba(255, 255, 255, 0.90)",
      cardFillSolid: "#FFFFFF",
      cardBorder: "rgba(148, 163, 184, 0.30)",
      cardInnerRim: "rgba(255, 255, 255, 0.95)",
      cardShadow: "rgba(15, 23, 42, 0.08)",
      capsuleFill: "rgba(255, 255, 255, 0.82)",
      capsuleBorder: "rgba(148, 163, 184, 0.34)",
      codeBg: "#0F172A",
      codeHeader: "#1E293B",
      codeBorder: "rgba(148, 163, 184, 0.24)",
      codeText: "#F1F5F9",
      codeMuted: "#94A3B8",
      codeHighlight: "rgba(56, 189, 248, 0.18)",
    },

    // 文本与语义色（严格保证 >= 4.5:1 对比度）
    INK: {
      primary: "#0F172A",
      secondary: "#334155",
      muted: "#475569",
      inverse: "#FFFFFF",
    },

    SEMANTIC: {
      keywordYellow: "#FFD43B",
      subtitleStroke: "#0F172A",
      bad: "#DC2626",
      badSoft: "#FEF2F2",
      badBorder: "#FCA5A5",
      good: "#059669",
      goodSoft: "#ECFDF5",
      goodBorder: "#6EE7B7",
      warn: "#D97706",
      warnSoft: "#FFFBEB",
      warnBorder: "#FCD34D",
    },

    // 动效节律参数（02 规范统一）
    MOTION: {
      camPushMin: 1.00,
      camPushMax: 1.05,
      transitionFrames: 14, // 12–16 帧（约 0.467s），零裸切零黑帧
      enterDur: 0.42,       // 0.2–0.8s (power3.out)
      exitDur: 0.26,        // 0.15–0.5s
    },
  };

  function createTheme(accentOverride) {
    const accent = Object.assign(
      {
        name: "optical-blue",
        main: "#0284C7",    // 主点缀色（在白底对比度 >= 4.5:1）
        bright: "#0EA5E9",  // 发光线条/高亮描边
        soft: "#E0F2FE",    // 浅底徽章/光晕
        deep: "#0369A1",    // 深色标签/文字强调
        glow: "rgba(14, 165, 233, 0.14)",
      },
      accentOverride || {}
    );
    return Object.assign({}, BASE, { ACCENT: accent });
  }

  root.VKTheme = {
    BASE,
    create: createTheme,
  };
})(window);
