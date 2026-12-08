/* ============================================================================
 * blocks/riemann-converge.js — 粒子黎曼和切分逼近與溢位消散模擬
 * 對應參考動畫（Sim Duel）：青➔藍紫➔洋紅微粒填滿矩形條，隨矩形數量從 1 倍增至
 * 100,000，每次切割將曲線外的超額微粒震散飛離，底部同步跳動白色切分數與金黃逼近值，
 * 最後可平滑縮放揭曉完整虛線圓與發光 π 符號
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-rc-wrap {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .blk-rc-canvas {
      width: 100%;
      height: auto;
      display: block;
      border-radius: 10px;
      background: #06070d;
    }
    .stage-wrapper.theme-editorial-ppt .blk-rc-canvas {
      background: #faf8f5;
      border: 1px solid #e2ddd3;
    }
    .blk-rc-hud {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      padding: 6px 8px 2px;
      text-align: center;
    }
    .blk-rc-metric-lbl {
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--text-sub);
      text-transform: uppercase;
      margin-bottom: 2px;
    }
    .blk-rc-metric-val {
      font-family: var(--font-mono);
      font-size: 22px;
      font-weight: 900;
      color: #ffffff;
      line-height: 1.15;
    }
    .stage-wrapper.theme-editorial-ppt .blk-rc-metric-val {
      color: #18181b;
    }
    .blk-rc-metric-val.gold {
      color: #ffd84d;
      text-shadow: 0 0 16px rgba(255, 216, 77, 0.45);
    }
    .stage-wrapper.theme-editorial-ppt .blk-rc-metric-val.gold {
      color: #b45309;
      text-shadow: none;
    }
    body.ratio-16x9 .blk-rc-metric-val { font-size: 26px; }
  `;

  function evalCurve(curveType, t) {
    const x = Math.max(0, Math.min(1, t));
    if (curveType === "parabola") return 1 - x * x;
    if (curveType === "decay") return Math.exp(-2.2 * x);
    if (curveType === "sine") return Math.sin((1 - x) * Math.PI * 0.5);
    // 預設 quarter_circle：半徑 r=2 的四分之一圓，正規化至 [0,1]
    return Math.sqrt(Math.max(0, 1 - x * x));
  }

  function leftRiemannNormalized(curveType, n) {
    const steps = Math.min(n, 4000);
    let sum = 0;
    for (let i = 0; i < steps; i++) {
      sum += evalCurve(curveType, i / steps) / steps;
    }
    return sum;
  }

  function lerpColor(t) {
    // 0: #22d3ee (34,211,238) -> 0.5: #4f46e5 (79,70,229) -> 1: #e855d5 (232,85,213)
    const u = Math.max(0, Math.min(1, t));
    let r, g, b;
    if (u < 0.5) {
      const k = u * 2;
      r = Math.round(34 + (79 - 34) * k);
      g = Math.round(211 + (70 - 211) * k);
      b = Math.round(238 + (229 - 238) * k);
    } else {
      const k = (u - 0.5) * 2;
      r = Math.round(79 + (232 - 79) * k);
      g = Math.round(70 + (85 - 70) * k);
      b = Math.round(229 + (213 - 229) * k);
    }
    return `rgb(${r},${g},${b})`;
  }

  Engine.registerBlock("riemann_converge", {
    css: CSS,
    render(block, blockIdx) {
      const leftLabel = block.leftLabel || "RECTANGLES";
      const rightLabel = block.rightLabel || "TOTAL AREA";
      const capHtml = block.caption ? `<div class="svg-caption" id="rcCap-${blockIdx}">${block.caption}</div>` : "";
      const inner = `
        <div class="blk-rc-wrap">
          <canvas class="blk-rc-canvas" id="rcCanvas-${blockIdx}" width="520" height="230"></canvas>
          <div class="blk-rc-hud">
            <div>
              <div class="blk-rc-metric-lbl">${leftLabel}</div>
              <div class="blk-rc-metric-val" id="rcCount-${blockIdx}">1</div>
            </div>
            <div>
              <div class="blk-rc-metric-lbl">${rightLabel}</div>
              <div class="blk-rc-metric-val gold" id="rcArea-${blockIdx}">4.00000</div>
            </div>
          </div>
        </div>
        ${capHtml}
      `;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "riemann_sim.canvas", inner);
    },
    init(block, blockIdx) {
      const canvas = document.getElementById(`rcCanvas-${blockIdx}`);
      const countEl = document.getElementById(`rcCount-${blockIdx}`);
      const areaEl = document.getElementById(`rcArea-${blockIdx}`);
      const capEl = document.getElementById(`rcCap-${blockIdx}`);
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const light = Engine.isLightStage();

      const curveType = block.curve || "quarter_circle";
      const scaleArea = Number(block.areaScale) || (curveType === "quarter_circle" ? 4 : 1);
      const axisMax = block.axisMax || (curveType === "quarter_circle" ? "2" : "1");
      const stages = (block.stages && block.stages.length)
        ? block.stages
        : [1, 2, 4, 8, 16, 32, 64, 1000, 100000];
      const stepMs = block.stepMs || 520;
      const revealCircle = block.revealCircle !== false && curveType === "quarter_circle";
      const revealSymbol = block.revealSymbol || "π";
      const radiusLabel = block.radiusLabel || "r = 2";

      // 預先產生固定種子微粒陣列（讓切分時區域內微粒穩定閃耀不閃爍）
      const W = canvas.width, H = canvas.height;
      const dots = [];
      let seed = 1337 + blockIdx * 97;
      function rand() {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      }
      for (let i = 0; i < 2400; i++) {
        const u = rand();
        const v = rand();
        dots.push({ u, v, col: lerpColor(u), sz: 1.2 + rand() * 1.3 });
      }

      // 溢位飛散粒子池
      const flying = [];
      function spawnOverflowBurst(prevN, nextN, box) {
        const visualPrev = Math.min(prevN, 48);
        for (let i = 0; i < 65; i++) {
          const u = rand();
          const prevBin = Math.floor(u * visualPrev) / visualPrev;
          const nextBin = Math.floor(u * Math.min(nextN, 96)) / Math.min(nextN, 96);
          const hPrev = evalCurve(curveType, prevBin);
          const hNext = evalCurve(curveType, nextBin);
          if (hPrev > hNext + 0.004) {
            const v = hNext + rand() * (hPrev - hNext);
            flying.push({
              x: box.x + u * box.s,
              y: box.y + (1 - v) * box.s,
              vx: 20 + rand() * 75,
              vy: -35 - rand() * 85,
              life: 1,
              col: lerpColor(u),
              sz: 1.5 + rand() * 1.6
            });
          }
        }
      }

      let stageIdx = 0;
      let curN = stages[0];
      let zoomProgress = 0;
      let revealStarted = false;
      let lastTs = null;

      function getBox(zp) {
        // 正常狀態：大四分之一圖（s=182）；揭曉圓形時平滑縮放到右上象限（s=92）
        const s0 = 182, x0 = (W - s0) / 2, y0 = 24;
        const s1 = 92, x1 = W / 2, y1 = 22;
        const ease = 1 - Math.pow(1 - zp, 3);
        return {
          s: s0 + (s1 - s0) * ease,
          x: x0 + (x1 - x0) * ease,
          y: y0 + (y1 - y0) * ease,
          ease
        };
      }

      function updateReadout(n) {
        if (countEl) countEl.textContent = n.toLocaleString("en-US");
        if (areaEl) {
          const val = leftRiemannNormalized(curveType, n) * scaleArea;
          areaEl.textContent = val.toFixed(5);
        }
      }
      updateReadout(curN);

      // 排程依序切換切割級數
      stages.forEach((n, idx) => {
        if (idx === 0) return;
        Engine.setTimeout(() => {
          if (!document.body.contains(canvas)) return;
          const prevN = curN;
          curN = n;
          stageIdx = idx;
          spawnOverflowBurst(prevN, curN, getBox(zoomProgress));
          updateReadout(curN);
          if (idx === stages.length - 1 && capEl && block.endCaption) {
            capEl.textContent = block.endCaption;
            capEl.style.color = light ? "#059669" : "#ffd84d";
          }
        }, 450 + idx * stepMs);
      });

      if (revealCircle) {
        Engine.setTimeout(() => {
          if (document.body.contains(canvas)) revealStarted = true;
        }, 450 + stages.length * stepMs + 250);
      }

      function draw(ts) {
        if (!document.body.contains(canvas)) return;
        if (!lastTs) lastTs = ts;
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;

        if (revealStarted && zoomProgress < 1) {
          zoomProgress = Math.min(1, zoomProgress + dt * 1.35);
        }
        const box = getBox(zoomProgress);

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = light ? "#faf8f5" : "#06070d";
        ctx.fillRect(0, 0, W, H);

        const drawBars = Math.min(curN, 64);

        // 1. 畫微粒填滿的黎曼矩形
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          const binX = curN > 120 ? d.u : Math.floor(d.u * drawBars) / drawBars;
          const barH = evalCurve(curveType, binX);
          if (d.v <= barH) {
            const px = box.x + d.u * box.s;
            const py = box.y + (1 - d.v) * box.s;
            ctx.fillStyle = d.col;
            ctx.fillRect(px, py, d.sz, d.sz);
          }
        }

        // 2. 畫細微矩形邊框（當切割數 <= 32 時清楚呈現切分格線）
        if (curN <= 32) {
          ctx.strokeStyle = light ? "rgba(24,24,27,0.35)" : "rgba(255,255,255,0.42)";
          ctx.lineWidth = curN <= 8 ? 1.4 : 0.8;
          const bw = box.s / curN;
          for (let i = 0; i < curN; i++) {
            const h = evalCurve(curveType, i / curN) * box.s;
            ctx.strokeRect(box.x + i * bw, box.y + (box.s - h), bw, h);
          }
        }

        // 3. 畫座標軸與刻字（揭曉全圓前顯示）
        const axisAlpha = Math.max(0, 1 - zoomProgress * 1.4);
        if (axisAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = axisAlpha;
          ctx.strokeStyle = light ? "#71717a" : "rgba(148,163,184,0.65)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(box.x, box.y);
          ctx.lineTo(box.x, box.y + box.s);
          ctx.lineTo(box.x + box.s, box.y + box.s);
          ctx.stroke();

          ctx.fillStyle = light ? "#52525b" : "#94a3b8";
          ctx.font = "700 11px monospace";
          ctx.fillText("0", box.x - 10, box.y + box.s + 13);
          ctx.fillText(axisMax, box.x - 14, box.y + 5);
          ctx.fillText(axisMax, box.x + box.s - 3, box.y + box.s + 14);
          ctx.restore();
        }

        // 4. 畫高對比白色目標曲線
        ctx.strokeStyle = light ? "#18181b" : "#ffffff";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const u = i / 80;
          const px = box.x + u * box.s;
          const py = box.y + (1 - evalCurve(curveType, u)) * box.s;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // 5. 揭曉完整虛線圓、金色半徑與發光符號
        if (zoomProgress > 0.15) {
          const cx = box.x;
          const cy = box.y + box.s;
          const r = box.s;
          const alpha = Math.min(1, (zoomProgress - 0.15) / 0.65);

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = light ? "rgba(24,24,27,0.55)" : "rgba(255,255,255,0.65)";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // 金色半徑線
          const radAng = Math.PI * 0.78;
          ctx.strokeStyle = light ? "#d97706" : "#ffd84d";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(radAng) * r, cy + Math.sin(radAng) * r);
          ctx.stroke();

          ctx.fillStyle = light ? "#b45309" : "#ffd84d";
          ctx.font = "900 13px monospace";
          ctx.fillText(radiusLabel, cx - 58, cy + 16);

          // 象限中央發光大符號（如 π）
          if (zoomProgress > 0.7) {
            const symAlpha = (zoomProgress - 0.7) / 0.3;
            ctx.globalAlpha = symAlpha;
            ctx.font = "900 36px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.shadowColor = light ? "transparent" : "#ffd84d";
            ctx.shadowBlur = light ? 0 : 18;
            ctx.fillStyle = light ? "#b45309" : "#ffd84d";
            ctx.fillText(revealSymbol, cx + r * 0.44, cy - r * 0.44);
          }
          ctx.restore();
        }

        // 6. 更新並繪製溢位消散粒子
        for (let i = flying.length - 1; i >= 0; i--) {
          const p = flying[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 40 * dt;
          p.life -= dt * 1.15;
          if (p.life <= 0) {
            flying.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.col;
          ctx.fillRect(p.x, p.y, p.sz, p.sz);
        }
        ctx.globalAlpha = 1;

        Engine.requestAnimationFrame(draw);
      }

      Engine.requestAnimationFrame(draw);
    }
  });
})(window.PlayerEngine);
