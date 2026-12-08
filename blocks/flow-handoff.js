/* ============================================================================
 * blocks/flow-handoff.js — 跨流程接頭傳遞（寫清楚輸出／輸入介面）
 * 對應參考動畫：光球走完上一張流程，精準落入中央接頭管道，無縫交接至下一張流程
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-fh-svg { width: 100%; height: auto; display: block; }
  `;

  Engine.registerBlock("flow_handoff", {
    css: CSS,
    render(block, blockIdx) {
      const capHtml = block.caption ? `<div class="svg-caption" id="fhCap-${blockIdx}">${block.caption}</div>` : "";
      const inner = `<svg class="blk-fh-svg" id="fhSvg-${blockIdx}" viewBox="0 0 520 220"></svg>${capHtml}`;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "handoff_interface.svg", inner);
    },
    init(block, blockIdx) {
      const svg = document.getElementById(`fhSvg-${blockIdx}`);
      if (!svg) return;
      const capEl = document.getElementById(`fhCap-${blockIdx}`);

      const light = Engine.isLightStage();
      const boardBg = light ? "#faf8f5" : "rgba(15, 23, 42, 0.72)";
      const boardStroke = light ? "#d6d1c4" : "#c87434";
      const labelCol = light ? "#18181b" : "#fde68a";
      const lineCol = light ? "#94a3b8" : "rgba(255,255,255,0.35)";

      const topLabel = block.topLabel || "上一張流程（輸出端）";
      const bottomLabel = block.bottomLabel || "下一張流程（接收端）";
      const connectorLabel = block.connectorLabel || "標準接頭";
      const topNodes = (block.topNodes || ["收集資料", "整理格式", "產出草稿"]).slice(0, 3);
      const bottomNodes = (block.bottomNodes || ["讀取草稿", "核對條件", "完成交付"]).slice(0, 3);
      const topColors = ["#60a5fa", "#fb923c", "#4ade80"];
      const botColors = ["#38bdf8", "#fbbf24", "#f87171"];

      // 上下兩張面板
      svg.appendChild(Engine.createSvgEl("rect", { x: 24, y: 12, width: 472, height: 74, rx: 12, fill: boardBg, stroke: boardStroke, "stroke-width": 2 }));
      svg.appendChild(Engine.createSvgEl("rect", { x: 24, y: 134, width: 472, height: 74, rx: 12, fill: boardBg, stroke: boardStroke, "stroke-width": 2 }));

      const tl = Engine.createSvgEl("text", { x: 38, y: 31, fill: labelCol, "font-size": 12, "font-weight": 900 });
      tl.textContent = topLabel;
      svg.appendChild(tl);

      const bl = Engine.createSvgEl("text", { x: 38, y: 153, fill: labelCol, "font-size": 12, "font-weight": 900 });
      bl.textContent = bottomLabel;
      svg.appendChild(bl);

      // 中央對接管道（接頭）
      const pipeG = Engine.createSvgEl("g");
      pipeG.appendChild(Engine.createSvgEl("rect", { x: 246, y: 82, width: 28, height: 56, rx: 6, fill: light ? "#e7e5e4" : "#1e293b", stroke: "#fbbf24", "stroke-width": 2 }));
      const pipeGlow = Engine.createSvgEl("rect", { x: 250, y: 86, width: 20, height: 48, rx: 4, fill: "#fbbf24", opacity: 0.15 });
      pipeG.appendChild(pipeGlow);
      // 接頭說明膠囊
      const cW = Math.max(82, connectorLabel.length * 13 + 18);
      pipeG.appendChild(Engine.createSvgEl("rect", { x: 286, y: 97, width: cW, height: 26, rx: 13, fill: "#d97706", stroke: "#fde68a", "stroke-width": 1.6 }));
      const cTxt = Engine.createSvgEl("text", { x: 286 + cW / 2, y: 114, "text-anchor": "middle", fill: "#fffdf7", "font-size": 11.5, "font-weight": 900 });
      cTxt.textContent = connectorLabel;
      pipeG.appendChild(cTxt);
      svg.appendChild(pipeG);

      // 繪製節點與連線
      const xs = [110, 260, 410];
      svg.appendChild(Engine.createSvgEl("line", { x1: 110, y1: 58, x2: 410, y2: 58, stroke: lineCol, "stroke-width": 3 }));
      svg.appendChild(Engine.createSvgEl("line", { x1: 110, y1: 180, x2: 410, y2: 180, stroke: lineCol, "stroke-width": 3 }));

      function drawNodeRow(labels, y, colors) {
        return labels.map((txt, i) => {
          const cx = xs[i];
          const rect = Engine.createSvgEl("rect", {
            x: cx - 54, y: y - 16, width: 108, height: 32, rx: 8,
            fill: colors[i % colors.length], stroke: "#1c1917", "stroke-width": 1.8, opacity: 0.86
          });
          const t = Engine.createSvgEl("text", {
            x: cx, y: y + 5, "text-anchor": "middle",
            fill: "#0f172a", "font-size": 12.5, "font-weight": 900
          });
          t.textContent = txt;
          svg.appendChild(rect);
          svg.appendChild(t);
          return rect;
        });
      }

      drawNodeRow(topNodes, 58, topColors);
      drawNodeRow(bottomNodes, 180, botColors);

      // 移動中的資料交接方塊（沿 上1 -> 上2 -> 接頭降落 -> 下2 -> 下3 移動）
      const waypoints = [
        { x: 110, y: 58 },
        { x: 260, y: 58 },
        { x: 260, y: 110 },
        { x: 260, y: 180 },
        { x: 410, y: 180 }
      ];
      const halo = Engine.createSvgEl("circle", { r: 16, fill: "#fde047", opacity: 0.32 });
      const token = Engine.createSvgEl("rect", { x: -10, y: -10, width: 20, height: 20, rx: 5, fill: "#fffdf7", stroke: "#f59e0b", "stroke-width": 2.5 });
      const tokenG = Engine.createSvgEl("g", { transform: "translate(110,58)" });
      tokenG.appendChild(halo);
      tokenG.appendChild(token);
      svg.appendChild(tokenG);

      let t0 = null;
      const totalDur = 3.2;
      let doneCaption = false;

      function anim(ts) {
        if (!document.body.contains(svg)) return;
        if (!t0) t0 = ts;
        const sec = (ts - t0) / 1000;
        const prog = Math.min(1, sec / totalDur);
        const segCount = waypoints.length - 1;
        const scaled = prog * segCount;
        const idx = Math.min(segCount - 1, Math.floor(scaled));
        const local = scaled - idx;
        const ease = local < 0.5 ? 2 * local * local : 1 - Math.pow(-2 * local + 2, 2) / 2;

        const p0 = waypoints[idx], p1 = waypoints[idx + 1];
        const cx = p0.x + (p1.x - p0.x) * ease;
        const cy = p0.y + (p1.y - p0.y) * ease;
        tokenG.setAttribute("transform", `translate(${cx.toFixed(1)},${cy.toFixed(1)})`);

        // 經過中央接頭時點亮接頭高光
        const inPipe = cy > 80 && cy < 140;
        pipeGlow.setAttribute("opacity", inPipe ? "0.78" : "0.18");

        if (prog >= 1 && !doneCaption) {
          doneCaption = true;
          if (capEl && block.endCaption) {
            capEl.textContent = block.endCaption;
            capEl.style.color = light ? "#059669" : "#6ee7b7";
          }
          return;
        }
        Engine.requestAnimationFrame(anim);
      }
      Engine.setTimeout(() => Engine.requestAnimationFrame(anim), 350);
    }
  });
})(window.PlayerEngine);
