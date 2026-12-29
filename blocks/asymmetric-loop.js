/* ============================================================================
 * blocks/asymmetric-loop.js — 單向順推容易 vs 逆向反推卡死（v3.2 鏡內流光循環版）
 * 左側青綠順推弧線持續循環輸送光球，右側警戒紅弧線持續試探反推並在紅叉處反彈消散
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-al-svg { width: 100%; height: auto; display: block; }
  `;

  Engine.registerBlock("asymmetric_loop", {
    css: CSS,
    render(block, blockIdx) {
      const capHtml = block.caption ? `<div class="svg-caption" id="alCap-${blockIdx}">${block.caption}</div>` : "";
      const inner = `<svg class="blk-al-svg" id="alSvg-${blockIdx}" viewBox="0 0 520 225"></svg>${capHtml}`;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "one_way_trapdoor.svg", inner);
    },
    init(block, blockIdx) {
      const svg = document.getElementById(`alSvg-${blockIdx}`);
      if (!svg) return;
      const capEl = document.getElementById(`alCap-${blockIdx}`);
      const light = Engine.isLightStage();

      const topTitle = block.topTitle || "Q = 公開結果";
      const topSub = block.topSub || "人人都看得見";
      const botTitle = block.bottomTitle || "k = 核心密鑰";
      const botSub = block.bottomSub || "隱藏・難以反推";
      const fwdLabel = block.forwardLabel || "順推容易 ✓";
      const revLabel = block.reverseLabel || "逆推卡死 ?";

      const fwdCol = block.forwardColor || (light ? "#059669" : "#2dd4bf");
      const revCol = block.reverseColor || (light ? "#dc2626" : "#f87171");
      const goldCol = light ? "#b45309" : "#fde68a";
      const txtMain = light ? "#18181b" : "#f8fafc";
      const txtSub = light ? "#52525b" : "#94a3b8";
      const nodeFill = light ? "#ffffff" : "#0b192c";

      const topCy = 56, botCy = 170, iconCx = 186;

      const topG = Engine.createSvgEl("g", { opacity: 0, style: "transition: opacity 0.45s ease;" });
      const topOrbit = Engine.createSvgEl("circle", { cx: iconCx, cy: topCy, r: 34, fill: "none", stroke: fwdCol, "stroke-width": 1.2, opacity: 0.35 });
      topG.appendChild(topOrbit);
      topG.appendChild(Engine.createSvgEl("circle", { cx: iconCx, cy: topCy, r: 24, fill: nodeFill, stroke: fwdCol, "stroke-width": 2 }));
      topG.appendChild(Engine.createSvgEl("ellipse", { cx: iconCx, cy: topCy, rx: 10, ry: 24, fill: "none", stroke: fwdCol, "stroke-width": 1.2, opacity: 0.7 }));
      topG.appendChild(Engine.createSvgEl("line", { x1: iconCx - 24, y1: topCy, x2: iconCx + 24, y2: topCy, stroke: fwdCol, "stroke-width": 1.2, opacity: 0.7 }));

      const t1 = Engine.createSvgEl("text", { x: iconCx + 42, y: topCy - 2, fill: txtMain, "font-size": 16.5, "font-weight": 900 });
      t1.textContent = topTitle;
      const t2 = Engine.createSvgEl("text", { x: iconCx + 42, y: topCy + 17, fill: txtSub, "font-size": 12, "font-weight": 700 });
      t2.textContent = topSub;
      topG.appendChild(t1); topG.appendChild(t2);
      svg.appendChild(topG);

      const botG = Engine.createSvgEl("g", { opacity: 0, style: "transition: opacity 0.45s ease;" });
      const hexR = 26;
      const hexPts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        return `${(iconCx + Math.cos(a) * hexR).toFixed(1)},${(botCy + Math.sin(a) * hexR).toFixed(1)}`;
      }).join(" ");
      botG.appendChild(Engine.createSvgEl("polygon", { points: hexPts, fill: nodeFill, stroke: goldCol, "stroke-width": 2.2 }));
      botG.appendChild(Engine.createSvgEl("circle", { cx: iconCx - 7, cy: botCy, r: 5.5, fill: "none", stroke: goldCol, "stroke-width": 2 }));
      botG.appendChild(Engine.createSvgEl("path", { d: `M ${iconCx - 1} ${botCy} L ${iconCx + 12} ${botCy} M ${iconCx + 6} ${botCy} L ${iconCx + 6} ${botCy + 5} M ${iconCx + 10} ${botCy} L ${iconCx + 10} ${botCy + 5}`, stroke: goldCol, "stroke-width": 2, "stroke-linecap": "round", fill: "none" }));

      const b1 = Engine.createSvgEl("text", { x: iconCx + 42, y: botCy - 2, fill: goldCol, "font-size": 16.5, "font-weight": 900 });
      b1.textContent = botTitle;
      const b2 = Engine.createSvgEl("text", { x: iconCx + 42, y: botCy + 17, fill: txtSub, "font-size": 12, "font-weight": 700 });
      b2.textContent = botSub;
      botG.appendChild(b1); botG.appendChild(b2);
      svg.appendChild(botG);

      const fwdPath = Engine.createSvgEl("path", {
        d: `M ${iconCx - 28} ${botCy - 6} C 88 156, 88 70, ${iconCx - 30} ${topCy + 6}`,
        fill: "none", stroke: fwdCol, "stroke-width": 3, "stroke-linecap": "round"
      });
      svg.appendChild(fwdPath);
      const fLen = fwdPath.getTotalLength();
      fwdPath.setAttribute("stroke-dasharray", fLen);
      fwdPath.setAttribute("stroke-dashoffset", fLen);

      const fwdHead = Engine.createSvgEl("polygon", {
        points: `${iconCx - 38},${topCy + 1} ${iconCx - 26},${topCy + 5} ${iconCx - 34},${topCy + 15}`,
        fill: fwdCol, opacity: 0, style: "transition: opacity 0.3s ease;"
      });
      svg.appendChild(fwdHead);

      const fwdTxt = Engine.createSvgEl("text", {
        x: 56, y: 117, "text-anchor": "middle", fill: fwdCol,
        "font-size": 13, "font-weight": 900, opacity: 0, style: "transition: opacity 0.35s ease;"
      });
      fwdTxt.textContent = fwdLabel;
      svg.appendChild(fwdTxt);

      const revPath = Engine.createSvgEl("path", {
        d: `M 382 ${topCy + 8} C 438 82, 438 118, 412 138`,
        fill: "none", stroke: revCol, "stroke-width": 3, "stroke-linecap": "round"
      });
      svg.appendChild(revPath);
      const rLen = revPath.getTotalLength();
      revPath.setAttribute("stroke-dasharray", rLen);
      revPath.setAttribute("stroke-dashoffset", rLen);

      const blockMarkG = Engine.createSvgEl("g", { opacity: 0, style: "transition: opacity 0.35s ease;" });
      blockMarkG.appendChild(Engine.createSvgEl("path", { d: "M 398 128 L 424 154 M 424 128 L 398 154", stroke: revCol, "stroke-width": 4.2, "stroke-linecap": "round" }));
      const revTxt = Engine.createSvgEl("text", { x: 454, y: 146, "text-anchor": "middle", fill: revCol, "font-size": 13, "font-weight": 900 });
      revTxt.textContent = revLabel;
      blockMarkG.appendChild(revTxt);
      svg.appendChild(blockMarkG);

      const fwdOrb = Engine.createSvgEl("circle", { r: 5.5, fill: "#ffffff", stroke: fwdCol, "stroke-width": 2.5, opacity: 0 });
      const revOrb = Engine.createSvgEl("circle", { r: 5, fill: "#ffffff", stroke: revCol, "stroke-width": 2.5, opacity: 0 });
      const hitRing = Engine.createSvgEl("circle", { cx: 411, cy: 141, r: 8, fill: "none", stroke: revCol, "stroke-width": 2, opacity: 0 });
      svg.appendChild(fwdOrb);
      svg.appendChild(revOrb);
      svg.appendChild(hitRing);

      let fwdReady = false;
      let revReady = false;

      Engine.setTimeout(() => { if (document.body.contains(svg)) topG.setAttribute("opacity", "1"); }, 220);
      Engine.setTimeout(() => { if (document.body.contains(svg)) botG.setAttribute("opacity", "1"); }, 620);

      Engine.setTimeout(() => {
        if (!document.body.contains(svg)) return;
        fwdPath.style.transition = "stroke-dashoffset 0.75s cubic-bezier(0.22, 1, 0.36, 1)";
        fwdPath.setAttribute("stroke-dashoffset", "0");
        Engine.setTimeout(() => {
          if (!document.body.contains(svg)) return;
          fwdHead.setAttribute("opacity", "1");
          fwdTxt.setAttribute("opacity", "1");
          fwdReady = true;
        }, 560);
      }, 1100);

      Engine.setTimeout(() => {
        if (!document.body.contains(svg)) return;
        revPath.style.transition = "stroke-dashoffset 0.65s ease-out";
        revPath.setAttribute("stroke-dashoffset", "0");
        Engine.setTimeout(() => {
          if (!document.body.contains(svg)) return;
          blockMarkG.setAttribute("opacity", "1");
          revReady = true;
          if (capEl && block.endCaption) {
            capEl.textContent = block.endCaption;
            capEl.style.color = revCol;
          }
        }, 500);
      }, 2050);

      let t0 = null;
      function pulse(ts) {
        if (!document.body.contains(svg)) return;
        if (!t0) t0 = ts;
        const s = (ts - t0) / 1000;
        topOrbit.setAttribute("r", (32 + Math.sin(s * 2.8) * 3.5).toFixed(1));

        if (fwdReady) {
          const fp = (s % 1.9) / 1.9;
          const pt = fwdPath.getPointAtLength(fLen * fp);
          const fOp = fp < 0.08 ? fp / 0.08 : (fp > 0.9 ? (1 - fp) / 0.1 : 1);
          fwdOrb.setAttribute("cx", pt.x.toFixed(1));
          fwdOrb.setAttribute("cy", pt.y.toFixed(1));
          fwdOrb.setAttribute("opacity", fOp.toFixed(2));
        }

        if (revReady) {
          const rp = (s % 2.3) / 2.3;
          if (rp < 0.62) {
            const u = rp / 0.62;
            const pt = revPath.getPointAtLength(rLen * u);
            revOrb.setAttribute("cx", pt.x.toFixed(1));
            revOrb.setAttribute("cy", pt.y.toFixed(1));
            revOrb.setAttribute("opacity", (u < 0.1 ? u / 0.1 : 1).toFixed(2));
            hitRing.setAttribute("opacity", "0");
          } else {
            const u = (rp - 0.62) / 0.38;
            const pt = revPath.getPointAtLength(rLen * Math.max(0.7, 1 - u * 0.25));
            revOrb.setAttribute("cx", pt.x.toFixed(1));
            revOrb.setAttribute("cy", pt.y.toFixed(1));
            revOrb.setAttribute("opacity", Math.max(0, 1 - u * 1.4).toFixed(2));
            hitRing.setAttribute("r", (8 + u * 20).toFixed(1));
            hitRing.setAttribute("opacity", Math.max(0, (1 - u) * 0.85).toFixed(2));
          }
        }

        Engine.requestAnimationFrame(pulse);
      }
      Engine.requestAnimationFrame(pulse);
    }
  });
})(window.PlayerEngine);
