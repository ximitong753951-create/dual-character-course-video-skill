/*
 * 双角色动画课程视频统一视觉母版组件库（window.VK）
 * 规范依据：.agent/rules/02-visual-notes-intro.md
 * 原则：确定性纯函数渲染、单轴极缓推拉相机、两遍绘制、零 Emoji、最小字号 28px、字幕带 y>=900 独占。
 */
(function (root) {
  "use strict";

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a), 0, 1);
  const easeOut3 = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeIn3 = (t) => Math.pow(clamp(t), 3);
  const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;
  const easeOutBack = (t) => {
    const u = clamp(t);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
  };

  /**
   * 相机单轴极缓推拉（末键延伸至镜尾外 +0.45s，避免最后一秒停滞）
   */
  function camScale(localT, dur, from = 1.0, to = 1.05) {
    const u = clamp(localT / Math.max(0.6, dur + 0.45), 0, 1);
    return lerp(from, to, easeInOutSine(u));
  }

  function withCamera(ctx, scale, pivotX, pivotY, fn) {
    const px = pivotX == null ? 720 : pivotX;
    const py = pivotY == null ? 490 : pivotY;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);
    ctx.translate(-px, -py);
    fn();
    ctx.restore();
  }

  // 1. 全系列统一浅色磨砂画布底板
  function drawBackdrop(ctx, theme, t) {
    const W = theme.W, H = theme.H;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, theme.SURFACE.bgTop);
    bg.addColorStop(0.55, theme.SURFACE.bgMid);
    bg.addColorStop(1, theme.SURFACE.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 柔和动态光学氛围场（前景卡片稳如磐石、零廉价全局放大，底板保持细腻生命感）
    const tt = t || 0;
    const gx = W * 0.74 + Math.sin(tt * 0.55) * 95;
    const gy = H * 0.24 + Math.cos(tt * 0.42) * 65;
    const r1 = ctx.createRadialGradient(gx, gy, 30, gx, gy, 620);
    r1.addColorStop(0, theme.ACCENT.glow);
    r1.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = r1;
    ctx.fillRect(0, 0, W, H);

    const gx2 = W * 0.22 + Math.cos(tt * 0.48) * 80;
    const gy2 = H * 0.76 + Math.sin(tt * 0.36) * 55;
    const r2 = ctx.createRadialGradient(gx2, gy2, 20, gx2, gy2, 540);
    r2.addColorStop(0, "rgba(255, 255, 255, 0.80)");
    r2.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = r2;
    ctx.fillRect(0, 0, W, H);

    // 极淡建筑点阵网格（48px 步进，缓慢平顺漂移，不抢戏、零抖动）
    ctx.fillStyle = theme.SURFACE.gridDot;
    const step = 48;
    const ox = ((tt * 14) % step + step) % step;
    const oy = ((tt * 8) % step + step) % step;
    for (let x = ox; x < W; x += step) {
      for (let y = oy; y < H; y += step) {
        ctx.fillRect(x, y, 2.5, 2.5);
      }
    }
  }

  // 2. 左上角轻量单行节名胶囊（28–32px，半透明，取消旧整条顶栏）
  function drawSectionCapsule(ctx, theme, label, alpha) {
    const a = alpha == null ? 1 : clamp(alpha);
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `700 ${theme.FONT.capsule}px ${theme.FONT.sans}`;
    const textW = ctx.measureText(label).width;
    const x = 64, y = 32, h = 52;
    const w = Math.min(920, textW + 64);

    ctx.shadowColor = "rgba(15, 23, 42, 0.06)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = theme.SURFACE.capsuleFill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 26);
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.strokeStyle = theme.SURFACE.capsuleBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 主题圆点
    ctx.fillStyle = theme.ACCENT.main;
    ctx.beginPath();
    ctx.arc(x + 26, y + h / 2, 7, 0, Math.PI * 2);
    ctx.fill();

    // 节名文字
    ctx.fillStyle = theme.INK.secondary;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + 46, y + h / 2 + 1);
    ctx.restore();
  }

  // 3. 白色磨砂大圆角卡片
  function drawFrostedCard(ctx, theme, x, y, w, h, opts) {
    const o = opts || {};
    const r = o.radius == null ? 28 : o.radius;
    const alpha = o.alpha == null ? 1 : clamp(o.alpha);
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = o.shadowColor || theme.SURFACE.cardShadow;
    ctx.shadowBlur = o.shadowBlur == null ? 32 : o.shadowBlur;
    ctx.shadowOffsetY = o.shadowOffsetY == null ? 12 : o.shadowOffsetY;

    ctx.fillStyle = o.fill || theme.SURFACE.cardFill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.strokeStyle = o.border || theme.SURFACE.cardBorder;
    ctx.lineWidth = o.borderWidth == null ? 2 : o.borderWidth;
    ctx.stroke();

    // 顶部细白内高光
    if (!o.noRim) {
      ctx.strokeStyle = theme.SURFACE.cardInnerRim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, w - 4, h - 4, Math.max(4, r - 2));
      ctx.stroke();
    }

    // 可选顶部/左侧点缀条
    if (o.accentTop) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.clip();
      ctx.fillStyle = o.accentTop;
      ctx.fillRect(x, y, w, 9);
      ctx.restore();
    }
    if (o.accentLeft) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.clip();
      ctx.fillStyle = o.accentLeft;
      ctx.fillRect(x, y, 10, h);
      ctx.restore();
    }
    ctx.restore();
  }

  // 4. 胶囊标签（严格 >= 28px）
  function drawPill(ctx, theme, cx, cy, text, opts) {
    const o = opts || {};
    const fs = Math.max(28, o.fontSize || 32);
    const padX = o.padX == null ? 26 : o.padX;
    const h = o.height || fs + 22;
    ctx.save();
    if (o.alpha != null) ctx.globalAlpha = clamp(o.alpha);
    ctx.font = `800 ${fs}px ${theme.FONT.sans}`;
    const tw = ctx.measureText(text).width;
    const w = o.width || tw + padX * 2;
    const x = o.align === "left" ? cx : o.align === "right" ? cx - w : cx - w / 2;
    const y = cy - h / 2;

    ctx.fillStyle = o.bg || theme.ACCENT.soft;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.fill();

    if (o.border) {
      ctx.strokeStyle = o.border;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    ctx.fillStyle = o.fg || theme.ACCENT.deep;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + w / 2, cy + 1);
    ctx.restore();
    return { x, y, w, h };
  }

  // 5. 深色 macOS 代码 / 指令窗（最多 6 行，字号 32–36px，严禁缩字硬塞）
  function drawCodeWindow(ctx, theme, x, y, w, h, opts) {
    const o = opts || {};
    const lines = (o.lines || []).slice(0, 6); // 铁律：最多 6 行
    const fontSize = Math.max(32, Math.min(36, o.fontSize || theme.FONT.code));
    const headerH = 58;
    const alpha = o.alpha == null ? 1 : clamp(o.alpha);
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    // 主窗阴影
    ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = theme.SURFACE.codeBg;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 24);
    ctx.fill();
    ctx.shadowColor = "transparent";

    // 顶栏
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 24);
    ctx.clip();
    ctx.fillStyle = theme.SURFACE.codeHeader;
    ctx.fillRect(x, y, w, headerH);
    ctx.restore();

    // 边框
    ctx.strokeStyle = o.border || theme.SURFACE.codeBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 24);
    ctx.stroke();

    // 红黄绿三点
    const dotColors = ["#FF5F56", "#FFBD2E", "#27C93F"];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = dotColors[i];
      ctx.beginPath();
      ctx.arc(x + 28 + i * 24, y + headerH / 2, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 文件名标签（>= 28px）
    if (o.filename) {
      ctx.font = `600 28px ${theme.FONT.mono}`;
      ctx.fillStyle = theme.SURFACE.codeMuted;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(o.filename, x + 114, y + headerH / 2 + 1);
    }

    // 逐行内容（仅绘制已触发行，话没说到不露面）
    const padTop = 28;
    const availH = h - headerH - padTop * 2;
    const lineH = Math.max(fontSize + 18, Math.min(72, availH / Math.max(1, lines.length)));
    const visibleCount = o.visibleCount == null ? lines.length : o.visibleCount;
    const activeLine = o.activeLine == null ? -1 : o.activeLine;

    for (let i = 0; i < lines.length; i++) {
      const lp = clamp(visibleCount - i, 0, 1);
      if (lp <= 0.01) continue;
      const item = typeof lines[i] === "string" ? { text: lines[i] } : lines[i];
      const ly = y + headerH + padTop + i * lineH + lineH * 0.48;

      ctx.save();
      ctx.globalAlpha = alpha * easeOut3(lp);
      const slideX = (1 - easeOut3(lp)) * 16;

      if (i === activeLine) {
        ctx.fillStyle = o.highlightBg || theme.SURFACE.codeHighlight;
        ctx.beginPath();
        ctx.roundRect(x + 18, ly - lineH * 0.44, w - 36, lineH * 0.88, 12);
        ctx.fill();
        ctx.fillStyle = o.highlightBar || theme.ACCENT.bright;
        ctx.fillRect(x + 18, ly - lineH * 0.36, 5, lineH * 0.72);
      }

      // 序号或前缀标签
      let tx = x + 36 + slideX;
      if (item.tag) {
        ctx.font = `800 ${fontSize - 2}px ${theme.FONT.sans}`;
        const tw = ctx.measureText(item.tag).width + 22;
        ctx.fillStyle = item.tagBg || theme.ACCENT.main;
        ctx.beginPath();
        ctx.roundRect(tx, ly - (fontSize + 10) / 2, tw, fontSize + 10, 10);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.tag, tx + tw / 2, ly + 1);
        tx += tw + 16;
      }

      ctx.font = `${item.bold ? 800 : 600} ${fontSize}px ${item.mono ? theme.FONT.mono : theme.FONT.sans}`;
      ctx.fillStyle = item.color || theme.SURFACE.codeText;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(item.text || "", tx, ly + 1);
      ctx.restore();
    }

    ctx.restore();
  }

  // 6. 贝塞尔连线映射（带生长动画 + 端点圆点）
  function drawConnection(ctx, theme, x1, y1, x2, y2, progress, opts) {
    const p = clamp(progress);
    if (p <= 0.01) return;
    const o = opts || {};
    const col = o.color || theme.ACCENT.main;
    const lw = o.lineWidth || 5;
    const bend = o.bend == null ? 0.38 : o.bend;
    const cx1 = lerp(x1, x2, bend);
    const cy1 = y1 + (o.arcY || 0);
    const cx2 = lerp(x1, x2, 1 - bend);
    const cy2 = y2 + (o.arcY || 0);

    function bez(u) {
      const m = 1 - u;
      return {
        x: m * m * m * x1 + 3 * m * m * u * cx1 + 3 * m * u * u * cx2 + u * u * u * x2,
        y: m * m * m * y1 + 3 * m * m * u * cy1 + 3 * m * u * u * cy2 + u * u * u * y2,
      };
    }

    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    if (o.dashed) ctx.setLineDash([12, 10]);

    const steps = 40;
    const maxStep = Math.max(1, Math.floor(steps * easeOut3(p)));
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    let endPt = { x: x1, y: y1 };
    for (let i = 1; i <= maxStep; i++) {
      endPt = bez(i / steps);
      ctx.lineTo(endPt.x, endPt.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // 起点圆点
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = col;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x1, y1, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // 末端高亮光晕圆点
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(endPt.x, endPt.y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.arc(endPt.x, endPt.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 7. 章节卡（模块间 1.2–1.8s，序号 + 模块名 + 英文小标）
  function drawChapterCard(ctx, theme, opts) {
    const lt = Math.max(0, opts.localT || 0);
    const dur = Math.max(1.0, opts.dur || 1.5);
    const ep = easeOut3(clamp(lt / 0.36));
    const sp = camScale(lt, dur, 1.0, 1.045);

    drawBackdrop(ctx, theme, opts.globalT || lt);

    withCamera(ctx, sp, 720, 480, () => {
      const cx = 720, cy = 450;
      const slideY = (1 - ep) * 28;
      ctx.save();
      ctx.globalAlpha = ep;

      // 序号大胶囊
      drawPill(ctx, theme, cx, cy - 110 + slideY, opts.indexLabel || "PART 01", {
        fontSize: 32,
        height: 58,
        bg: theme.ACCENT.soft,
        fg: theme.ACCENT.deep,
        border: theme.ACCENT.bright,
      });

      // 中文主模块名（72–96px）
      ctx.font = `900 ${theme.FONT.chapterTitle}px ${theme.FONT.sans}`;
      ctx.fillStyle = theme.INK.primary;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(opts.title || "", cx, cy + 4 + slideY);

      // 主题横线生长
      const lineW = 240 * easeOut3(clamp((lt - 0.12) / 0.42));
      ctx.fillStyle = theme.ACCENT.main;
      ctx.beginPath();
      ctx.roundRect(cx - lineW / 2, cy + 72 + slideY, lineW, 8, 4);
      ctx.fill();

      // 英文小标（>= 28px）
      if (opts.enSubtitle) {
        ctx.font = `700 30px ${theme.FONT.mono}`;
        ctx.fillStyle = theme.INK.muted;
        ctx.fillText(opts.enSubtitle.toUpperCase(), cx, cy + 124 + slideY);
      }
      ctx.restore();
    });
  }

  // 8. 进度 / 计时环
  function drawProgressRing(ctx, theme, cx, cy, radius, progress, label) {
    const p = clamp(progress);
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = theme.ACCENT.main;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
    ctx.stroke();

    if (label) {
      ctx.font = `800 32px ${theme.FONT.mono}`;
      ctx.fillStyle = theme.INK.primary;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, cx, cy + 1);
    }
    ctx.restore();
  }

  // 9. 字幕渲染器（02 第四节硬标准：56px 白字 + 6px 描边 + 无底框 + 最多 1 个 #FFD43B 黄色关键词）
  function stripEndPunct(s) {
    return (s || "").replace(/[。！？，、；：.,!?;:]+$/g, "");
  }

  function drawSubtitle(ctx, theme, subObj, t) {
    if (!subObj || !subObj.text) return;
    const raw = stripEndPunct(subObj.text);
    if (!raw) return;

    const kw = subObj.keyword || "";
    const fontSize = theme.FONT.subtitle; // 56px
    const y = theme.SAFE.subtitleY;       // 974px（独占 y>=900 带）
    const cx = theme.W / 2;

    ctx.save();
    ctx.font = `900 ${fontSize}px ${theme.FONT.sans}`;
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;

    // 切分成最多 3 段：[前缀, 黄色关键词, 后缀]
    let parts = [{ text: raw, isKw: false }];
    if (kw) {
      const idx = raw.indexOf(kw);
      if (idx >= 0) {
        parts = [];
        if (idx > 0) parts.push({ text: raw.slice(0, idx), isKw: false });
        parts.push({ text: kw, isKw: true });
        if (idx + kw.length < raw.length) parts.push({ text: raw.slice(idx + kw.length), isKw: false });
      }
    }

    // 测量总宽并确保 <= 66% 画幅宽度（950px），极限情况下微缩但不低于 52px 底线
    let totalW = parts.reduce((acc, p) => acc + ctx.measureText(p.text).width, 0);
    let actualSize = fontSize;
    if (totalW > theme.SAFE.subtitleMaxWidth) {
      actualSize = Math.max(52, Math.floor((fontSize * theme.SAFE.subtitleMaxWidth) / totalW));
      ctx.font = `900 ${actualSize}px ${theme.FONT.sans}`;
      totalW = parts.reduce((acc, p) => acc + ctx.measureText(p.text).width, 0);
    }

    let cursorX = cx - totalW / 2;
    const localElapsed = Math.max(0, t - (subObj.start || 0));

    for (const part of parts) {
      const pw = ctx.measureText(part.text).width;
      const pMidX = cursorX + pw / 2;
      ctx.save();

      // 仅对标记 pop:true 的首次核心概念做轻微放大弹出（全片限 <= 3 次）
      if (part.isKw && subObj.pop) {
        const popU = clamp(localElapsed / 0.28);
        const sc = 1 + 0.14 * Math.sin(popU * Math.PI) + 0.04 * easeOut3(popU);
        ctx.translate(pMidX, y);
        ctx.scale(sc, sc);
        ctx.translate(-pMidX, -y);
      }

      ctx.textAlign = "left";
      // 柔和底影 + 6px 深色描边（双层确保亮底/暗底均极致清晰）
      ctx.shadowColor = "rgba(15, 23, 42, 0.30)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.strokeStyle = theme.SEMANTIC.subtitleStroke;
      ctx.lineWidth = 12; // canvas stroke 一半在内一半在外，12px 对应视觉 6px 外描边
      ctx.strokeText(part.text, cursorX, y);

      ctx.shadowColor = "transparent";
      ctx.fillStyle = part.isKw ? theme.SEMANTIC.keywordYellow : "#FFFFFF";
      ctx.fillText(part.text, cursorX, y);
      ctx.restore();

      cursorX += pw;
    }
    ctx.restore();
  }

  // 10. 统一三式承接转场（12–16 帧交叠，禁止裸切/黑帧/浅底模糊出场）
  let offPrev = null, offNext = null;
  function getOffscreen(which, W, H) {
    if (which === "prev") {
      if (!offPrev) {
        offPrev = document.createElement("canvas");
        offPrev.width = W; offPrev.height = H;
      }
      return offPrev;
    }
    if (!offNext) {
      offNext = document.createElement("canvas");
      offNext.width = W; offNext.height = H;
    }
    return offNext;
  }

  function renderTransition(ctx, theme, style, progress, drawPrevFn, drawNextFn) {
    const W = theme.W, H = theme.H;
    const p = easeInOutSine(clamp(progress));
    const cPrev = getOffscreen("prev", W, H);
    const cNext = getOffscreen("next", W, H);
    const ctxP = cPrev.getContext("2d");
    const ctxN = cNext.getContext("2d");
    ctxP.clearRect(0, 0, W, H);
    ctxN.clearRect(0, 0, W, H);
    drawPrevFn(ctxP);
    drawNextFn(ctxN);

    ctx.save();
    if (style === "iris_zoom") {
      // 轻推拉叠化承接
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.translate(W / 2, H / 2);
      const sp = lerp(1.0, 1.05, p);
      ctx.scale(sp, sp);
      ctx.drawImage(cPrev, -W / 2, -H / 2);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate(W / 2, H / 2);
      const sn = lerp(0.955, 1.0, p);
      ctx.scale(sn, sn);
      ctx.drawImage(cNext, -W / 2, -H / 2);
      ctx.restore();
    } else if (style === "wipe_card") {
      // 干净磨砂遮罩横扫（适合反应镜头切入/切出）
      ctx.drawImage(cPrev, -p * 60, 0);
      const cutX = lerp(W, 0, p);
      ctx.save();
      ctx.beginPath();
      ctx.rect(cutX, 0, W - cutX, H);
      ctx.clip();
      ctx.drawImage(cNext, (1 - p) * 50, 0);
      ctx.restore();
      // 细亮光边缘线
      if (p > 0.03 && p < 0.97) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.fillRect(cutX - 2, 0, 5, H);
      }
    } else {
      // 默认 cross_slide：方向轻移 + 透明叠化
      const dx = 96;
      ctx.save();
      ctx.globalAlpha = 1 - p * 0.65;
      ctx.drawImage(cPrev, -p * dx, 0);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = p;
      ctx.drawImage(cNext, (1 - p) * dx, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  root.VK = {
    clamp,
    lerp,
    seg,
    easeOut3,
    easeIn3,
    easeInOutSine,
    easeOutBack,
    camScale,
    withCamera,
    drawBackdrop,
    drawSectionCapsule,
    drawFrostedCard,
    drawPill,
    drawCodeWindow,
    drawConnection,
    drawChapterCard,
    drawProgressRing,
    drawSubtitle,
    renderTransition,
  };
})(window);
