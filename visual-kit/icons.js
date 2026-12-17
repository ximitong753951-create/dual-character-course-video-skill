/*
 * 双角色动画课程视频自研扁平矢量图标库（严格零系统 Emoji）
 * 用法：VKIcons.draw(ctx, iconName, cx, cy, size, color, opts)
 */
(function (root) {
  "use strict";

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  const ICONS = {
    // 1. Agent 机器人头标
    agent(ctx, s, col, sub) {
      ctx.lineWidth = s * 0.085;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = col;
      ctx.fillStyle = sub;
      // 天线
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.28);
      ctx.lineTo(0, -s * 0.42);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, -s * 0.44, s * 0.06, 0, Math.PI * 2);
      ctx.fill();
      // 机身
      ctx.fillStyle = sub;
      rrect(ctx, -s * 0.36, -s * 0.26, s * 0.72, s * 0.56, s * 0.16);
      ctx.fill();
      ctx.stroke();
      // 双眼
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(-s * 0.14, -s * 0.01, s * 0.065, 0, Math.PI * 2);
      ctx.arc(s * 0.14, -s * 0.01, s * 0.065, 0, Math.PI * 2);
      ctx.fill();
      // 微笑弧
      ctx.beginPath();
      ctx.arc(0, s * 0.08, s * 0.12, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    },

    // 2. 四角星 / 灵感火花
    sparkle(ctx, s, col, sub) {
      ctx.fillStyle = sub;
      ctx.strokeStyle = col;
      ctx.lineWidth = s * 0.075;
      ctx.lineJoin = "round";
      ctx.beginPath();
      const r1 = s * 0.42, r2 = s * 0.12;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        const r = i % 2 === 0 ? r1 : r2;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    },

    // 3. 红色圆叉（翻车/错）
    cross(ctx, s, col, sub) {
      ctx.fillStyle = sub;
      ctx.strokeStyle = col;
      ctx.lineWidth = s * 0.085;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const d = s * 0.17;
      ctx.beginPath();
      ctx.moveTo(-d, -d); ctx.lineTo(d, d);
      ctx.moveTo(d, -d); ctx.lineTo(-d, d);
      ctx.stroke();
    },

    // 4. 绿色圆勾（精准/对）
    check(ctx, s, col, sub) {
      ctx.fillStyle = sub;
      ctx.strokeStyle = col;
      ctx.lineWidth = s * 0.085;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, s * 0.02);
      ctx.lineTo(-s * 0.04, s * 0.16);
      ctx.lineTo(s * 0.21, -s * 0.14);
      ctx.stroke();
    },

    // 5. 问号徽章（疑惑）
    question(ctx, s, col, sub) {
      ctx.fillStyle = sub;
      ctx.strokeStyle = col;
      ctx.lineWidth = s * 0.085;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -s * 0.10, s * 0.13, Math.PI * 1.05, Math.PI * 0.25);
      ctx.lineTo(0, s * 0.09);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, s * 0.23, s * 0.048, 0, Math.PI * 2);
      ctx.fill();
    },

    // 6. 灯泡（恍然大悟）
    lightbulb(ctx, s, col, sub) {
      ctx.strokeStyle = col;
      ctx.fillStyle = sub;
      ctx.lineWidth = s * 0.08;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.arc(0, -s * 0.08, s * 0.25, Math.PI * 0.72, Math.PI * 2.28);
      ctx.lineTo(s * 0.12, s * 0.22);
      ctx.lineTo(-s * 0.12, s * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.10, s * 0.31); ctx.lineTo(s * 0.10, s * 0.31);
      ctx.moveTo(-s * 0.06, s * 0.39); ctx.lineTo(s * 0.06, s * 0.39);
      ctx.stroke();
      // 光芒短线
      const rays = [-2.35, -1.57, -0.78, -0.15, -2.99];
      for (const a of rays) {
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * s * 0.34, -s * 0.08 + Math.sin(a) * s * 0.34);
        ctx.lineTo(Math.cos(a) * s * 0.44, -s * 0.08 + Math.sin(a) * s * 0.44);
        ctx.stroke();
      }
    },

    // 7. 主体与动作（取景框内人物/主体焦点）
    subject(ctx, s, col, sub) {
      ctx.strokeStyle = col;
      ctx.fillStyle = sub;
      ctx.lineWidth = s * 0.08;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, -s * 0.15, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, s * 0.34, s * 0.30, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      // 动感弧线
      ctx.beginPath();
      ctx.arc(s * 0.24, -s * 0.15, s * 0.14, -0.5, 0.5);
      ctx.stroke();
    },

    // 8. 构图与留白（三分法取景框）
    framing(ctx, s, col, sub) {
      ctx.strokeStyle = col;
      ctx.fillStyle = sub;
      ctx.lineWidth = s * 0.075;
      ctx.lineCap = "round";
      rrect(ctx, -s * 0.38, -s * 0.30, s * 0.76, s * 0.60, s * 0.09);
      ctx.fill();
      ctx.stroke();
      // 三分线
      ctx.lineWidth = s * 0.045;
      ctx.beginPath();
      ctx.moveTo(-s * 0.12, -s * 0.30); ctx.lineTo(-s * 0.12, s * 0.30);
      ctx.moveTo(s * 0.12, -s * 0.30); ctx.lineTo(s * 0.12, s * 0.30);
      ctx.moveTo(-s * 0.38, -s * 0.08); ctx.lineTo(s * 0.38, -s * 0.08);
      ctx.moveTo(-s * 0.38, s * 0.10); ctx.lineTo(s * 0.38, s * 0.10);
      ctx.stroke();
      // 交点高光圆
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(s * 0.12, -s * 0.08, s * 0.06, 0, Math.PI * 2);
      ctx.fill();
    },

    // 9. 光色与质感（调色盘/光束）
    palette(ctx, s, col, sub) {
      ctx.strokeStyle = col;
      ctx.fillStyle = sub;
      ctx.lineWidth = s * 0.075;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.38, 0.35 * Math.PI, 2.0 * Math.PI);
      ctx.quadraticCurveTo(s * 0.22, s * 0.08, s * 0.18, s * 0.22);
      ctx.quadraticCurveTo(s * 0.14, s * 0.38, -s * 0.05, s * 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const dots = [[-0.17, -0.10], [0.0, -0.20], [0.17, -0.11], [-0.15, 0.11]];
      ctx.fillStyle = col;
      for (const [dx, dy] of dots) {
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, s * 0.055, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    // 10. 动态变化（播放轨迹曲线）
    motion(ctx, s, col, sub) {
      ctx.strokeStyle = col;
      ctx.fillStyle = sub;
      ctx.lineWidth = s * 0.08;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // 轨迹曲线
      ctx.beginPath();
      ctx.moveTo(-s * 0.36, s * 0.26);
      ctx.bezierCurveTo(-s * 0.12, s * 0.24, -s * 0.04, -s * 0.24, s * 0.30, -s * 0.24);
      ctx.stroke();
      // 关键帧节点
      ctx.beginPath();
      ctx.arc(-s * 0.36, s * 0.26, s * 0.08, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(s * 0.30, -s * 0.24, s * 0.10, 0, Math.PI * 2);
      ctx.fill();
      // 小速度线
      ctx.lineWidth = s * 0.055;
      ctx.beginPath();
      ctx.moveTo(-s * 0.30, -s * 0.12); ctx.lineTo(-s * 0.10, -s * 0.12);
      ctx.moveTo(-s * 0.36, 0.02); ctx.lineTo(-s * 0.18, 0.02);
      ctx.stroke();
    },

    // 11. 翻译/双箭头转换
    translate(ctx, s, col, sub) {
      ctx.strokeStyle = col;
      ctx.fillStyle = sub;
      ctx.lineWidth = s * 0.08;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // 上箭头 ->
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, -s * 0.14); ctx.lineTo(s * 0.32, -s * 0.14);
      ctx.moveTo(s * 0.16, -s * 0.28); ctx.lineTo(s * 0.32, -s * 0.14); ctx.lineTo(s * 0.16, 0);
      ctx.stroke();
      // 下箭头 <-
      ctx.beginPath();
      ctx.moveTo(s * 0.34, s * 0.16); ctx.lineTo(-s * 0.32, s * 0.16);
      ctx.moveTo(-s * 0.16, s * 0.02); ctx.lineTo(-s * 0.32, s * 0.16); ctx.lineTo(-s * 0.16, s * 0.30);
      ctx.stroke();
    },

    // 12. 摄影机 / 监视器
    camera(ctx, s, col, sub) {
      ctx.strokeStyle = col;
      ctx.fillStyle = sub;
      ctx.lineWidth = s * 0.08;
      ctx.lineJoin = "round";
      rrect(ctx, -s * 0.40, -s * 0.24, s * 0.56, s * 0.48, s * 0.10);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.16, -s * 0.08);
      ctx.lineTo(s * 0.40, -s * 0.22);
      ctx.lineTo(s * 0.40, s * 0.22);
      ctx.lineTo(s * 0.16, s * 0.08);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    },

    // 13. 惊叹号（吐槽/醒目）
    alert(ctx, s, col, sub) {
      ctx.fillStyle = sub;
      ctx.strokeStyle = col;
      ctx.lineWidth = s * 0.085;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.20); ctx.lineTo(0, s * 0.06);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, s * 0.21, s * 0.052, 0, Math.PI * 2);
      ctx.fill();
    },
  };

  function draw(ctx, name, cx, cy, size, color, opts) {
    const fn = ICONS[name] || ICONS.sparkle;
    const o = opts || {};
    const fill = o.fill || "rgba(255, 255, 255, 0.9)";
    ctx.save();
    ctx.translate(cx, cy);
    if (o.rotate) ctx.rotate(o.rotate);
    fn(ctx, size, color || "#0284C7", fill);
    ctx.restore();
  }

  root.VKIcons = { draw, names: Object.keys(ICONS) };
})(window);
