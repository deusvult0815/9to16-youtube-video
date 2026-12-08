/* ============================================================================
 * blocks/decision-branch.js — 菱形判斷點與異常分流跳轉（寫在判斷點上）
 * 對應參考動畫：流程球進入菱形判斷點觸發異常警訊，彈出條件標籤並跳轉至指定備援目標
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-db-svg { width: 100%; height: auto; display: block; }
  `;

  Engine.registerBlock("decision_branch", {
    css: CSS,
    render(block, blockIdx) {
      const capHtml = block.caption ? `<div class="svg-caption" id="dbCap-${blockIdx}">${block.caption}</div>` : "";
      const inner = `<svg class="blk-db-svg" id="dbSvg-${blockIdx}" viewBox="0 0 520 220"></svg>${capHtml}`;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "decision_router.svg", inner);
    },
    init(block, blockIdx) {
      const svg = document.getElementById(`dbSvg-${blockIdx}`);
      if (!svg) return;
      const capEl = document.getElementById(`dbCap-${blockIdx}`);

      const light = Engine.isLightStage();
      const boardBg = light ? "#faf8f5" : "rgba(15, 23, 42, 0.72)";
      const boardStroke = light ? "#d6d1c4" : "#c87434";
      const lineCol = light ? "#94a3b8" : "rgba(255,255,255,0.35)";
      const txtMain = light ? "#18181b" : "#fffdf7";

      const startLabel = block.startLabel || "執行步驟";
      const passLabel = block.passLabel || "通過交付";
      const decisionLabel = block.decisionLabel || "判斷點";
      const routeLabel = block.routeLabel || "異常 ➔ 退回修正";
      const targets = (block.targets || [
        { label: "退回第 2 張", sub: "重查條件" },
        { label: "退回第 3 張", sub: "拆解重算", active: true }
      ]).slice(0, 3);

      // 主流程面板
      svg.appendChild(Engine.createSvgEl("rect", { x: 24, y: 14, width: 472, height: 102, rx: 12, fill: boardBg, stroke: boardStroke, "stroke-width": 2 }));
      svg.appendChild(Engine.createSvgEl("line", { x1: 112, y1: 65, x2: 416, y2: 65, stroke: lineCol, "stroke-width": 3.5 }));

      // 起點方塊
      svg.appendChild(Engine.createSvgEl("rect", { x: 46, y: 47, width: 104, height: 36, rx: 8, fill: "#60a5fa", stroke: "#1c1917", "stroke-width": 1.8 }));
      const stTxt = Engine.createSvgEl("text", { x: 98, y: 70, "text-anchor": "middle", fill: "#0f172a", "font-size": 12.5, "font-weight": 900 });
      stTxt.textContent = startLabel;
      svg.appendChild(stTxt);

      // 終點方塊
      svg.appendChild(Engine.createSvgEl("rect", { x: 370, y: 47, width: 104, height: 36, rx: 8, fill: "#4ade80", stroke: "#1c1917", "stroke-width": 1.8, opacity: 0.72 }));
      const edTxt = Engine.createSvgEl("text", { x: 422, y: 70, "text-anchor": "middle", fill: "#0f172a", "font-size": 12.5, "font-weight": 900 });
      edTxt.textContent = passLabel;
      svg.appendChild(edTxt);

      // 中央菱形判斷點
      const diamond = Engine.createSvgEl("polygon", {
        points: "260,26 298,65 260,104 222,65",
        fill: "#fbbf24", stroke: "#1c1917", "stroke-width": 2.2,
        style: "transition: fill 0.35s ease;"
      });
      svg.appendChild(diamond);
      const dmTxt = Engine.createSvgEl("text", { x: 260, y: 71, "text-anchor": "middle", fill: "#1c1917", "font-size": 13, "font-weight": 900 });
      dmTxt.textContent = decisionLabel;
      svg.appendChild(dmTxt);

      // 下方目標跳轉卡片區
      const count = targets.length;
      const cardW = count === 2 ? 186 : 142;
      const gap = 18;
      const startX = 260 - (count * cardW + (count - 1) * gap) / 2;
      let activeIdx = targets.findIndex(t => t.active);
      if (activeIdx < 0) activeIdx = count - 1;

      const targetCards = targets.map((tg, i) => {
        const x = startX + i * (cardW + gap);
        const y = 152;
        const g = Engine.createSvgEl("g", { opacity: 0.45, style: "transition: all 0.4s ease;" });
        const rect = Engine.createSvgEl("rect", {
          x, y, width: cardW, height: 54, rx: 10,
          fill: boardBg, stroke: boardStroke, "stroke-width": 1.8,
          style: "transition: all 0.4s ease;"
        });
        const t1 = Engine.createSvgEl("text", { x: x + cardW / 2, y: y + (tg.sub ? 25 : 32), "text-anchor": "middle", fill: txtMain, "font-size": 13.5, "font-weight": 900 });
        t1.textContent = tg.label || "";
        g.appendChild(rect);
        g.appendChild(t1);
        if (tg.sub) {
          const t2 = Engine.createSvgEl("text", { x: x + cardW / 2, y: y + 43, "text-anchor": "middle", fill: light ? "#52525b" : "#cbd5e1", "font-size": 11, "font-weight": 700 });
          t2.textContent = tg.sub;
          g.appendChild(t2);
        }
        svg.appendChild(g);
        return { g, rect, cx: x + cardW / 2, y };
      });

      // 跳轉虛線箭頭與異常規則膠囊（延遲點亮）
      const activeTarget = targetCards[activeIdx];
      const jumpPath = Engine.createSvgEl("path", {
        d: `M 260 104 Q 260 132 ${activeTarget.cx.toFixed(1)} ${activeTarget.y}`,
        fill: "none", stroke: "#ef4444", "stroke-width": 3.2, "stroke-linecap": "round"
      });
      svg.appendChild(jumpPath);
      const jLen = jumpPath.getTotalLength();
      jumpPath.setAttribute("stroke-dasharray", jLen);
      jumpPath.setAttribute("stroke-dashoffset", jLen);

      const pillG = Engine.createSvgEl("g", { opacity: 0, style: "transition: opacity 0.35s ease;" });
      const pW = Math.max(116, routeLabel.length * 13 + 22);
      pillG.appendChild(Engine.createSvgEl("rect", { x: 260 - pW / 2, y: 112, width: pW, height: 24, rx: 12, fill: "#dc2626", stroke: "#fecaca", "stroke-width": 1.6 }));
      const pTxt = Engine.createSvgEl("text", { x: 260, y: 128, "text-anchor": "middle", fill: "#ffffff", "font-size": 11.5, "font-weight": 900 });
      pTxt.textContent = routeLabel;
      pillG.appendChild(pTxt);
      svg.appendChild(pillG);

      // 滾動白球：由起點滾入菱形判斷點觸發異常
      const ball = Engine.createSvgEl("circle", { cx: 98, cy: 65, r: 7.5, fill: "#fffdf7", stroke: "#1c1917", "stroke-width": 2 });
      svg.appendChild(ball);

      let t0 = null;
      let triggered = false;
      function animBall(ts) {
        if (!document.body.contains(svg)) return;
        if (!t0) t0 = ts;
        const sec = (ts - t0) / 1000;
        const p = Math.min(1, sec / 1.15);
        const ease = 1 - Math.pow(1 - p, 2.5);
        const bx = 98 + (260 - 98) * ease;
        ball.setAttribute("cx", bx.toFixed(1));

        if (p >= 1 && !triggered) {
          triggered = true;
          ball.setAttribute("opacity", "0");
          diamond.setAttribute("fill", "#ef4444");
          dmTxt.setAttribute("fill", "#ffffff");
          dmTxt.setAttribute("font-size", "22");
          dmTxt.textContent = "!";
          pillG.setAttribute("opacity", "1");

          jumpPath.style.transition = "stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1)";
          jumpPath.setAttribute("stroke-dashoffset", "0");

          Engine.setTimeout(() => {
            if (!document.body.contains(svg)) return;
            activeTarget.g.setAttribute("opacity", "1");
            activeTarget.rect.setAttribute("stroke", "#fbbf24");
            activeTarget.rect.setAttribute("stroke-width", "3");
            activeTarget.rect.setAttribute("fill", light ? "#fef9c3" : "rgba(251, 191, 36, 0.22)");
            if (capEl && block.endCaption) {
              capEl.textContent = block.endCaption;
              capEl.style.color = light ? "#b45309" : "#fde047";
            }
          }, 520);
          return;
        }
        Engine.requestAnimationFrame(animBall);
      }
      Engine.setTimeout(() => Engine.requestAnimationFrame(animBall), 350);
    }
  });
})(window.PlayerEngine);
