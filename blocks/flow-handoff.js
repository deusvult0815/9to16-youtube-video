/* ============================================================================
 * blocks/flow-handoff.js — 跨流程接頭傳遞（v3.2 電路流光＋鏡內無限循環版）
 * 上排節點依序點亮並匯入中央發光接頭，再傳遞至下排節點，鏡內持續循環且支援真暫停
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-fh-svg { width: 100%; height: auto; display: block; }
    .blk-fh-stream {
      stroke-dasharray: 8 10;
      animation: blkFhDash 1.15s linear infinite;
    }
    .blk-fh-pipe-stream {
      stroke-dasharray: 6 8;
      animation: blkFhPipe 0.9s linear infinite;
    }
    @keyframes blkFhDash {
      from { stroke-dashoffset: 36; }
      to { stroke-dashoffset: 0; }
    }
    @keyframes blkFhPipe {
      from { stroke-dashoffset: 28; }
      to { stroke-dashoffset: 0; }
    }
  `;

  Engine.registerBlock("flow_handoff", {
    css: CSS,
    render(block, blockIdx) {
      const capHtml = block.caption ? `<div class="svg-caption" id="fhCap-${blockIdx}">${block.caption}</div>` : "";
      const inner = `<svg class="blk-fh-svg" id="fhSvg-${blockIdx}" viewBox="0 0 520 226"></svg>${capHtml}`;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "handoff_interface.svg", inner);
    },
    init(block, blockIdx) {
      const svg = document.getElementById(`fhSvg-${blockIdx}`);
      if (!svg) return;
      const capEl = document.getElementById(`fhCap-${blockIdx}`);

      const light = Engine.isLightStage();
      const boardBg = light ? "#faf8f5" : "rgba(15, 23, 42, 0.72)";
      const boardStroke = light ? "#d6d1c4" : "rgba(212, 175, 55, 0.45)";
      const labelCol = light ? "#18181b" : "#f3d57a";
      const lineBaseCol = light ? "rgba(148,163,184,0.35)" : "rgba(255,255,255,0.16)";
      const streamTopCol = light ? "#0284c7" : "#38bdf8";
      const streamBotCol = light ? "#059669" : "#34d399";
      const goldCol = light ? "#d97706" : "#f3d57a";

      const topLabel = block.topLabel || "上一張流程（輸出端）";
      const bottomLabel = block.bottomLabel || "下一張流程（接收端）";
      const connectorLabel = block.connectorLabel || "標準接頭";
      const topNodes = (block.topNodes || ["收集資料", "整理格式", "產出草稿"]).slice(0, 3);
      const bottomNodes = (block.bottomNodes || ["讀取草稿", "核對條件", "完成交付"]).slice(0, 3);
      const topColors = ["#60a5fa", "#fbbf24", "#34d399"];
      const botColors = ["#38bdf8", "#f3d57a", "#34d399"];

      // 上下兩張電路底板
      svg.appendChild(Engine.createSvgEl("rect", { x: 20, y: 10, width: 480, height: 78, rx: 12, fill: boardBg, stroke: boardStroke, "stroke-width": 1.8 }));
      svg.appendChild(Engine.createSvgEl("rect", { x: 20, y: 138, width: 480, height: 78, rx: 12, fill: boardBg, stroke: boardStroke, "stroke-width": 1.8 }));

      const tl = Engine.createSvgEl("text", { x: 34, y: 29, fill: labelCol, "font-size": 12, "font-weight": 900 });
      tl.textContent = topLabel;
      svg.appendChild(tl);

      const bl = Engine.createSvgEl("text", { x: 34, y: 157, fill: labelCol, "font-size": 12, "font-weight": 900 });
      bl.textContent = bottomLabel;
      svg.appendChild(bl);

      // 中央對接管道（發光接頭）
      const pipeG = Engine.createSvgEl("g");
      pipeG.appendChild(Engine.createSvgEl("rect", { x: 244, y: 84, width: 32, height: 58, rx: 7, fill: light ? "#e7e5e4" : "#0b1926", stroke: goldCol, "stroke-width": 2 }));
      const pipeGlow = Engine.createSvgEl("rect", { x: 248, y: 88, width: 24, height: 50, rx: 5, fill: goldCol, opacity: 0.18, style: "transition: opacity 0.25s ease;" });
      pipeG.appendChild(pipeGlow);
      pipeG.appendChild(Engine.createSvgEl("line", {
        x1: 260, y1: 88, x2: 260, y2: 138,
        stroke: goldCol, "stroke-width": 2.8, "stroke-linecap": "round",
        class: "blk-fh-pipe-stream", opacity: 0.85
      }));

      const cW = Math.max(84, connectorLabel.length * 13 + 20);
      pipeG.appendChild(Engine.createSvgEl("rect", { x: 288, y: 100, width: cW, height: 26, rx: 13, fill: "#d97706", stroke: "#fde68a", "stroke-width": 1.6 }));
      const cTxt = Engine.createSvgEl("text", { x: 288 + cW / 2, y: 117, "text-anchor": "middle", fill: "#fffdf7", "font-size": 11.5, "font-weight": 900 });
      cTxt.textContent = connectorLabel;
      pipeG.appendChild(cTxt);
      svg.appendChild(pipeG);

      // 上下軌道底線 ＋ 常駐流動虛線電流
      const xs = [106, 260, 414];
      svg.appendChild(Engine.createSvgEl("line", { x1: 106, y1: 60, x2: 414, y2: 60, stroke: lineBaseCol, "stroke-width": 4.5, "stroke-linecap": "round" }));
      svg.appendChild(Engine.createSvgEl("line", { x1: 106, y1: 60, x2: 414, y2: 60, stroke: streamTopCol, "stroke-width": 2.6, "stroke-linecap": "round", class: "blk-fh-stream", opacity: 0.82 }));

      svg.appendChild(Engine.createSvgEl("line", { x1: 106, y1: 186, x2: 414, y2: 186, stroke: lineBaseCol, "stroke-width": 4.5, "stroke-linecap": "round" }));
      svg.appendChild(Engine.createSvgEl("line", { x1: 106, y1: 186, x2: 414, y2: 186, stroke: streamBotCol, "stroke-width": 2.6, "stroke-linecap": "round", class: "blk-fh-stream", opacity: 0.82 }));

      // 匯流進中央接頭與分流至下排起點的細電路折線
      svg.appendChild(Engine.createSvgEl("path", {
        d: "M 414 76 L 414 82 Q 414 86 408 86 L 266 86",
        fill: "none", stroke: goldCol, "stroke-width": 1.6, "stroke-dasharray": "4 5", opacity: 0.5
      }));
      svg.appendChild(Engine.createSvgEl("path", {
        d: "M 254 140 L 112 140 Q 106 140 106 146 L 106 170",
        fill: "none", stroke: streamBotCol, "stroke-width": 1.6, "stroke-dasharray": "4 5", opacity: 0.5
      }));

      function drawNodeRow(labels, y, colors) {
        return labels.map((txt, i) => {
          const cx = xs[i];
          const g = Engine.createSvgEl("g");
          const glow = Engine.createSvgEl("rect", {
            x: cx - 58, y: y - 20, width: 116, height: 40, rx: 11,
            fill: "none", stroke: "#fde047", "stroke-width": 2.5, opacity: 0,
            style: "transition: opacity 0.22s ease;"
          });
          const rect = Engine.createSvgEl("rect", {
            x: cx - 54, y: y - 16, width: 108, height: 32, rx: 8,
            fill: colors[i % colors.length], stroke: "#0f172a", "stroke-width": 1.8, opacity: 0.92
          });
          const t = Engine.createSvgEl("text", {
            x: cx, y: y + 5, "text-anchor": "middle",
            fill: "#0f172a", "font-size": 12.5, "font-weight": 900
          });
          t.textContent = txt;
          g.appendChild(glow);
          g.appendChild(rect);
          g.appendChild(t);
          svg.appendChild(g);
          return { cx, y, glow, rect };
        });
      }

      const topRects = drawNodeRow(topNodes, 60, topColors);
      const botRects = drawNodeRow(bottomNodes, 186, botColors);

      const fullRoute = Engine.createSvgEl("path", {
        d: "M 106 60 L 260 60 L 414 60 L 414 84 L 260 84 L 260 142 L 106 142 L 106 186 L 260 186 L 414 186",
        fill: "none", stroke: "none"
      });
      svg.appendChild(fullRoute);
      const routeLen = fullRoute.getTotalLength();

      function makePulseOrb(color) {
        const g = Engine.createSvgEl("g", { opacity: 0 });
        g.appendChild(Engine.createSvgEl("circle", { r: 15, fill: color, opacity: 0.28 }));
        g.appendChild(Engine.createSvgEl("circle", { r: 8, fill: color, opacity: 0.65 }));
        g.appendChild(Engine.createSvgEl("circle", { r: 4.5, fill: "#ffffff" }));
        svg.appendChild(g);
        return g;
      }
      const orb1 = makePulseOrb("#fde047");
      const orb2 = makePulseOrb("#34d399");

      const allNodes = [...topRects, ...botRects];
      let t0 = null;
      const cycleDur = 3.8;
      let captionUpdated = false;

      function anim(ts) {
        if (!document.body.contains(svg)) return;
        if (!t0) t0 = ts;
        const sec = (ts - t0) / 1000;

        if (!captionUpdated && sec >= cycleDur * 0.92) {
          captionUpdated = true;
          if (capEl && block.endCaption) {
            capEl.textContent = block.endCaption;
            capEl.style.color = light ? "#059669" : "#6ee7b7";
          }
        }

        const p1 = (sec % cycleDur) / cycleDur;
        const p2 = ((sec + cycleDur * 0.5) % cycleDur) / cycleDur;

        const pt1 = fullRoute.getPointAtLength(routeLen * p1);
        const pt2 = fullRoute.getPointAtLength(routeLen * p2);

        const fade1 = p1 < 0.05 ? p1 / 0.05 : (p1 > 0.94 ? (1 - p1) / 0.06 : 1);
        const fade2 = sec < cycleDur * 0.5 ? 0 : (p2 < 0.05 ? p2 / 0.05 : (p2 > 0.94 ? (1 - p2) / 0.06 : 1));

        orb1.setAttribute("transform", `translate(${pt1.x.toFixed(1)},${pt1.y.toFixed(1)})`);
        orb1.setAttribute("opacity", fade1.toFixed(2));
        orb2.setAttribute("transform", `translate(${pt2.x.toFixed(1)},${pt2.y.toFixed(1)})`);
        orb2.setAttribute("opacity", (fade2 * 0.85).toFixed(2));

        const inPipe = (pt1.y > 80 && pt1.y < 144) || (sec >= cycleDur * 0.5 && pt2.y > 80 && pt2.y < 144);
        pipeGlow.setAttribute("opacity", inPipe ? "0.78" : "0.22");

        allNodes.forEach(n => {
          const d1 = Math.hypot(pt1.x - n.cx, pt1.y - n.y);
          const d2 = sec >= cycleDur * 0.5 ? Math.hypot(pt2.x - n.cx, pt2.y - n.y) : 999;
          const near = Math.min(d1, d2) < 38;
          n.glow.setAttribute("opacity", near ? "0.95" : "0");
        });

        Engine.requestAnimationFrame(anim);
      }

      Engine.setTimeout(() => Engine.requestAnimationFrame(anim), 240);
    }
  });
})(window.PlayerEngine);
