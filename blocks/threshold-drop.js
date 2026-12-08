/* ============================================================================
 * blocks/threshold-drop.js — 警戒線跌破／臨界突破折線圖（Threshold Breach）
 * 對應參考動畫：金色折線沿虛線防線推進，突破警戒線瞬間轉為霓虹紅漸層並彈出落點數值
 * 支援 mode: "drop"（向下跌破防線，預設）或 "spike"（向上衝破過載線）
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-td-svg { width: 100%; height: auto; display: block; }
  `;

  Engine.registerBlock("threshold_drop", {
    css: CSS,
    render(block, blockIdx) {
      const capHtml = block.caption ? `<div class="svg-caption" id="tdCap-${blockIdx}">${block.caption}</div>` : "";
      const inner = `<svg class="blk-td-svg" id="tdSvg-${blockIdx}" viewBox="0 0 520 205"></svg>${capHtml}`;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "threshold_alert.svg", inner);
    },
    init(block, blockIdx) {
      const svg = document.getElementById(`tdSvg-${blockIdx}`);
      if (!svg) return;
      const capEl = document.getElementById(`tdCap-${blockIdx}`);
      const light = Engine.isLightStage();

      const mode = block.mode === "spike" ? "spike" : "drop";
      const points = (block.points && block.points.length >= 3)
        ? block.points
        : (mode === "spike" ? [28, 42, 38, 56, 68, 84, 94] : [82, 88, 72, 85, 62, 42, 24]);
      const threshold = typeof block.threshold === "number" ? block.threshold : (mode === "spike" ? 60 : 55);
      const thresholdLabel = block.thresholdLabel || (mode === "spike" ? "負荷警戒線" : "及格防線");
      const endValueText = block.endValueText || (mode === "spike" ? "94% ▲ 爆表" : "24% ▼ 跌破");
      const safeCol = block.safeColor || (light ? "#d97706" : "#fde047");
      const breachCol = block.breachColor || (light ? "#dc2626" : "#f87171");

      const padL = 24, padR = 98, padT = 24, padB = 26;
      const plotW = 520 - padL - padR;
      const plotH = 205 - padT - padB;

      const toX = (i) => padL + (plotW * i) / Math.max(1, points.length - 1);
      const toY = (v) => padT + plotH * (1 - Math.max(0, Math.min(100, v)) / 100);
      const threshY = toY(threshold);

      // Defs：區域漸層與發光濾鏡
      const defs = Engine.createSvgEl("defs");
      const gradSafe = Engine.createSvgEl("linearGradient", { id: `tdGradSafe-${blockIdx}`, x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
      gradSafe.appendChild(Engine.createSvgEl("stop", { offset: "0%", "stop-color": safeCol, "stop-opacity": "0.26" }));
      gradSafe.appendChild(Engine.createSvgEl("stop", { offset: "100%", "stop-color": safeCol, "stop-opacity": "0" }));

      const gradBreach = Engine.createSvgEl("linearGradient", { id: `tdGradBreach-${blockIdx}`, x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
      gradBreach.appendChild(Engine.createSvgEl("stop", { offset: "0%", "stop-color": breachCol, "stop-opacity": "0.34" }));
      gradBreach.appendChild(Engine.createSvgEl("stop", { offset: "100%", "stop-color": breachCol, "stop-opacity": "0" }));

      const clipReveal = Engine.createSvgEl("clipPath", { id: `tdClip-${blockIdx}` });
      const clipRect = Engine.createSvgEl("rect", { x: padL - 4, y: 0, width: 0, height: 205 });
      clipReveal.appendChild(clipRect);

      defs.appendChild(gradSafe);
      defs.appendChild(gradBreach);
      defs.appendChild(clipReveal);
      svg.appendChild(defs);

      // 警戒區背景底色（跌破線下方或過載線上方）
      const dangerY = mode === "spike" ? padT : threshY;
      const dangerH = mode === "spike" ? Math.max(0, threshY - padT) : Math.max(0, padT + plotH - threshY);
      const dangerBg = Engine.createSvgEl("rect", {
        x: padL, y: dangerY, width: plotW, height: dangerH,
        fill: breachCol, opacity: 0, style: "transition: opacity 0.45s ease;"
      });
      svg.appendChild(dangerBg);

      // 水平虛線警戒線
      const threshLine = Engine.createSvgEl("line", {
        x1: padL, y1: threshY.toFixed(1), x2: padL + plotW, y2: threshY.toFixed(1),
        stroke: light ? "#71717a" : "rgba(226, 232, 240, 0.55)",
        "stroke-width": 1.8, "stroke-dasharray": "6 5",
        style: "transition: stroke 0.35s ease;"
      });
      svg.appendChild(threshLine);

      const threshTxt = Engine.createSvgEl("text", {
        x: padL + plotW + 10, y: (threshY + 4).toFixed(1),
        fill: light ? "#52525b" : "#cbd5e1", "font-size": 12, "font-weight": 800, "font-family": "var(--font-mono)",
        style: "transition: fill 0.35s ease;"
      });
      threshTxt.textContent = thresholdLabel;
      svg.appendChild(threshTxt);

      // 計算折線與首次突破交點
      const coords = points.map((v, i) => ({ x: toX(i), y: toY(v), v }));
      const isBreachedVal = (v) => (mode === "spike" ? v > threshold : v < threshold);

      let safePts = [];
      let breachPts = [];
      let crossPt = null;

      for (let i = 0; i < coords.length; i++) {
        const cur = coords[i];
        if (!crossPt) {
          if (isBreachedVal(cur.v) && i > 0) {
            const prev = coords[i - 1];
            const ratio = (threshold - prev.v) / (cur.v - prev.v || 1);
            crossPt = {
              x: prev.x + (cur.x - prev.x) * ratio,
              y: threshY
            };
            safePts.push(crossPt);
            breachPts.push(crossPt, cur);
          } else {
            safePts.push(cur);
          }
        } else {
          breachPts.push(cur);
        }
      }

      function buildLineD(arr) {
        return arr.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
      }
      function buildAreaD(arr) {
        if (arr.length < 2) return "";
        const baseY = (padT + plotH).toFixed(1);
        return buildLineD(arr) + ` L ${arr[arr.length - 1].x.toFixed(1)} ${baseY} L ${arr[0].x.toFixed(1)} ${baseY} Z`;
      }

      const revealGroup = Engine.createSvgEl("g", { "clip-path": `url(#tdClip-${blockIdx})` });
      svg.appendChild(revealGroup);

      if (safePts.length >= 2) {
        revealGroup.appendChild(Engine.createSvgEl("path", { d: buildAreaD(safePts), fill: `url(#tdGradSafe-${blockIdx})` }));
        revealGroup.appendChild(Engine.createSvgEl("path", { d: buildLineD(safePts), fill: "none", stroke: safeCol, "stroke-width": 3.2, "stroke-linejoin": "round", "stroke-linecap": "round" }));
      }
      if (breachPts.length >= 2) {
        revealGroup.appendChild(Engine.createSvgEl("path", { d: buildAreaD(breachPts), fill: `url(#tdGradBreach-${blockIdx})` }));
        revealGroup.appendChild(Engine.createSvgEl("path", { d: buildLineD(breachPts), fill: "none", stroke: breachCol, "stroke-width": 3.5, "stroke-linejoin": "round", "stroke-linecap": "round" }));
      }

      // 移動發光前導點
      const fullLine = Engine.createSvgEl("path", { d: buildLineD(coords), fill: "none", stroke: "none" });
      svg.appendChild(fullLine);
      const totalLen = fullLine.getTotalLength();

      const headHalo = Engine.createSvgEl("circle", { r: 13, fill: safeCol, opacity: 0.32 });
      const headDot = Engine.createSvgEl("circle", { r: 5.5, fill: "#ffffff", stroke: safeCol, "stroke-width": 2.5 });
      svg.appendChild(headHalo);
      svg.appendChild(headDot);

      // 終點警報標籤
      const lastPt = coords[coords.length - 1];
      const badgeG = Engine.createSvgEl("g", { opacity: 0, style: "transition: opacity 0.4s ease;" });
      const bW = Math.max(82, endValueText.length * 10 + 18);
      const bx = Math.min(514 - bW, lastPt.x + 10);
      const by = Math.max(16, Math.min(174, lastPt.y - 13));
      badgeG.appendChild(Engine.createSvgEl("rect", { x: bx, y: by, width: bW, height: 26, rx: 7, fill: breachCol }));
      const bTxt = Engine.createSvgEl("text", { x: bx + bW / 2, y: by + 17, "text-anchor": "middle", fill: "#ffffff", "font-size": 12, "font-weight": 900, "font-family": "var(--font-mono)" });
      bTxt.textContent = endValueText;
      badgeG.appendChild(bTxt);
      svg.appendChild(badgeG);

      // 逐幀沿折線推進
      let t0 = null;
      const dur = 2.4;
      let breachedNow = false;

      function animate(ts) {
        if (!document.body.contains(svg)) return;
        if (!t0) t0 = ts;
        const p = Math.min(1, ((ts - t0) / 1000) / dur);
        const pt = fullLine.getPointAtLength(totalLen * p);

        clipRect.setAttribute("width", Math.max(0, pt.x - padL + 6).toFixed(1));
        headDot.setAttribute("cx", pt.x.toFixed(1));
        headDot.setAttribute("cy", pt.y.toFixed(1));
        headHalo.setAttribute("cx", pt.x.toFixed(1));
        headHalo.setAttribute("cy", pt.y.toFixed(1));

        if (!breachedNow && crossPt && pt.x >= crossPt.x) {
          breachedNow = true;
          headHalo.setAttribute("fill", breachCol);
          headDot.setAttribute("stroke", breachCol);
          threshLine.setAttribute("stroke", breachCol);
          threshTxt.setAttribute("fill", breachCol);
          dangerBg.setAttribute("opacity", light ? "0.1" : "0.14");
        }

        if (p >= 1) {
          badgeG.setAttribute("opacity", "1");
          if (capEl && block.endCaption) {
            capEl.textContent = block.endCaption;
            capEl.style.color = breachCol;
          }
          return;
        }
        Engine.requestAnimationFrame(animate);
      }
      Engine.setTimeout(() => Engine.requestAnimationFrame(animate), 280);
    }
  });
})(window.PlayerEngine);
