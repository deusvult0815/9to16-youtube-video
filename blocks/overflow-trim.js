/* ============================================================================
 * blocks/overflow-trim.js — 誤差／雜訊溢位削切微粒收斂器
 * 將參考影片「超額面積震散飛離、不斷逼近真實目標線」的物理語言，轉化為通用教學積木：
 * 適合呈現「刪去多餘盲點」「縮小誤差」「反覆校正逼近精準目標」
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-ot-wrap { display: flex; flex-direction: column; gap: 8px; }
    .blk-ot-canvas {
      width: 100%; height: auto; display: block;
      border-radius: 10px; background: #06070d;
    }
    .stage-wrapper.theme-editorial-ppt .blk-ot-canvas {
      background: #faf8f5; border: 1px solid #e2ddd3;
    }
    .blk-ot-hud {
      display: flex; align-items: center; justify-content: space-between;
      padding: 4px 10px 0;
    }
    .blk-ot-stage-pill {
      padding: 4px 12px; border-radius: 999px;
      background: rgba(56, 232, 255, 0.14); border: 1px solid rgba(56, 232, 255, 0.4);
      color: #38e8ff; font-size: 12px; font-weight: 800;
    }
    .stage-wrapper.theme-editorial-ppt .blk-ot-stage-pill {
      background: #e0f2fe; border-color: #0284c7; color: #075985;
    }
    .blk-ot-val {
      font-family: var(--font-mono); font-size: 20px; font-weight: 900;
      color: #ffd84d; text-shadow: 0 0 14px rgba(255, 216, 77, 0.45);
    }
    .stage-wrapper.theme-editorial-ppt .blk-ot-val {
      color: #b45309; text-shadow: none;
    }
  `;

  function gradColor(t) {
    const u = Math.max(0, Math.min(1, t));
    const r = Math.round(34 + (232 - 34) * u);
    const g = Math.round(211 + (85 - 211) * u);
    const b = Math.round(238 + (213 - 238) * u);
    return `rgb(${r},${g},${b})`;
  }

  Engine.registerBlock("overflow_trim", {
    css: CSS,
    render(block, blockIdx) {
      const capHtml = block.caption ? `<div class="svg-caption" id="otCap-${blockIdx}">${block.caption}</div>` : "";
      const inner = `
        <div class="blk-ot-wrap">
          <canvas class="blk-ot-canvas" id="otCanvas-${blockIdx}" width="520" height="190"></canvas>
          <div class="blk-ot-hud">
            <div class="blk-ot-stage-pill" id="otStage-${blockIdx}">初始化...</div>
            <div class="blk-ot-val" id="otVal-${blockIdx}">--</div>
          </div>
        </div>
        ${capHtml}
      `;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "precision_trim.sim", inner);
    },
    init(block, blockIdx) {
      const canvas = document.getElementById(`otCanvas-${blockIdx}`);
      const stageEl = document.getElementById(`otStage-${blockIdx}`);
      const valEl = document.getElementById(`otVal-${blockIdx}`);
      const capEl = document.getElementById(`otCap-${blockIdx}`);
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const light = Engine.isLightStage();

      const targetLevel = Math.max(20, Math.min(80, Number(block.targetLevel) || 52));
      const targetLabel = block.targetLabel || "真實理解基準線";
      const stages = (block.stages && block.stages.length) ? block.stages : [
        { label: "第 1 輪：盲目猜測", valueText: "誤差 +42%", bars: [92, 88, 95, 86] },
        { label: "第 2 輪：拆解條件", valueText: "誤差 +21%", bars: [74, 70, 76, 68] },
        { label: "第 3 輪：邊界校準", valueText: "誤差 +8%",  bars: [61, 58, 62, 57] },
        { label: "第 4 輪：精準貼合", valueText: "誤差 1.2% ✓", bars: [53, 52, 54, 52] }
      ];
      const barLabels = block.barLabels || ["審題", "選路", "推演", "驗算"];
      const stepMs = block.stepMs || 1100;

      const W = canvas.width, H = canvas.height;
      const padL = 34, padR = 24, padT = 22, padB = 30;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const barCount = Math.min(6, Math.max(2, stages[0].bars.length));
      const slotW = plotW / barCount;
      const barW = slotW * 0.68;

      let curBars = stages[0].bars.slice(0, barCount);
      let targetBars = curBars.slice();
      const sparks = [];

      // 固定微粒樣本點（每條柱子內部呈現高密度粒子顆粒感）
      const grain = [];
      let seed = 4099 + blockIdx * 53;
      const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      for (let i = 0; i < 360; i++) {
        grain.push({ rx: rand(), ry: rand(), sz: 1.4 + rand() * 1.4 });
      }

      function emitTrimSparks(oldVals, newVals) {
        for (let b = 0; b < barCount; b++) {
          const diff = oldVals[b] - newVals[b];
          if (diff <= 1) continue;
          const bx = padL + b * slotW + (slotW - barW) / 2;
          const yTopOld = padT + plotH * (1 - oldVals[b] / 100);
          const yTopNew = padT + plotH * (1 - newVals[b] / 100);
          for (let k = 0; k < 28; k++) {
            sparks.push({
              x: bx + rand() * barW,
              y: yTopOld + rand() * Math.max(4, yTopNew - yTopOld),
              vx: (rand() - 0.5) * 90,
              vy: -30 - rand() * 85,
              life: 1,
              col: gradColor((b + 0.5) / barCount),
              sz: 1.6 + rand() * 1.8
            });
          }
        }
      }

      function applyStage(idx) {
        const st = stages[idx];
        if (!st) return;
        const nextVals = st.bars.slice(0, barCount);
        if (idx > 0) emitTrimSparks(targetBars, nextVals);
        targetBars = nextVals;
        if (stageEl) stageEl.textContent = st.label || "";
        if (valEl) valEl.textContent = st.valueText || "";
        if (idx === stages.length - 1 && capEl && block.endCaption) {
          capEl.textContent = block.endCaption;
          capEl.style.color = light ? "#059669" : "#ffd84d";
        }
      }
      applyStage(0);

      stages.forEach((_, idx) => {
        if (idx === 0) return;
        Engine.setTimeout(() => {
          if (document.body.contains(canvas)) applyStage(idx);
        }, 450 + idx * stepMs);
      });

      let lastTs = null;
      function draw(ts) {
        if (!document.body.contains(canvas)) return;
        if (!lastTs) lastTs = ts;
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = light ? "#faf8f5" : "#06070d";
        ctx.fillRect(0, 0, W, H);

        const threshY = padT + plotH * (1 - targetLevel / 100);

        for (let b = 0; b < barCount; b++) {
          curBars[b] += (targetBars[b] - curBars[b]) * Math.min(1, dt * 8);
          const val = curBars[b];
          const bx = padL + b * slotW + (slotW - barW) / 2;
          const bh = plotH * (val / 100);
          const by = padT + plotH - bh;
          const col = gradColor((b + 0.5) / barCount);

          // 粒子柱身
          ctx.fillStyle = col;
          for (let g = 0; g < grain.length; g++) {
            const pt = grain[g];
            const py = padT + plotH - pt.ry * plotH;
            if (py >= by) {
              ctx.globalAlpha = py < threshY ? 0.52 : 0.92;
              ctx.fillRect(bx + pt.rx * barW, py, pt.sz, pt.sz);
            }
          }
          ctx.globalAlpha = 1;

          // 外框
          ctx.strokeStyle = light ? "rgba(24,24,27,0.28)" : "rgba(255,255,255,0.35)";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(bx, by, barW, bh);

          // 底部標籤
          ctx.fillStyle = light ? "#3f3f46" : "#cbd5e1";
          ctx.font = "800 11.5px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(barLabels[b] || `#${b + 1}`, bx + barW / 2, H - 10);
        }

        // 白色精準目標基準線
        ctx.strokeStyle = light ? "#18181b" : "#ffffff";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(padL - 8, threshY);
        ctx.lineTo(W - padR + 6, threshY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = light ? "#18181b" : "#ffd84d";
        ctx.font = "800 11px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(targetLabel, W - padR, threshY - 7);

        // 削切飛散粒子
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 45 * dt;
          p.life -= dt * 1.1;
          if (p.life <= 0) { sparks.splice(i, 1); continue; }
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
