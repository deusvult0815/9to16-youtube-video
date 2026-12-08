/* ============================================================================
 * blocks/exponential-bruteforce.js — 指數級暴力試錯雷達與算力鎖死
 * 對應參考動畫：背景數字矩陣高速跳動，中央雷達掃描旋轉，指數計數器狂飆至 10^N，
 * 最終觸發紅色大叉鎖死，呈現「靠蠻力窮舉／死背變形題永遠算不完」
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-eb-box {
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      background: #050c18;
      border: 1px solid rgba(56, 189, 248, 0.25);
    }
    .stage-wrapper.theme-editorial-ppt .blk-eb-box {
      background: #f4f1ea;
      border-color: #d6d1c4;
    }
    .blk-eb-svg { width: 100%; height: auto; display: block; }
  `;

  Engine.registerBlock("exponential_bruteforce", {
    css: CSS,
    render(block, blockIdx) {
      const capHtml = block.caption ? `<div class="svg-caption" id="ebCap-${blockIdx}">${block.caption}</div>` : "";
      const inner = `
        <div class="blk-eb-box">
          <svg class="blk-eb-svg" id="ebSvg-${blockIdx}" viewBox="0 0 520 215"></svg>
        </div>
        ${capHtml}
      `;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "complexity_radar.sim", inner);
    },
    init(block, blockIdx) {
      const svg = document.getElementById(`ebSvg-${blockIdx}`);
      if (!svg) return;
      const capEl = document.getElementById(`ebCap-${blockIdx}`);
      const light = Engine.isLightStage();

      const headerLabel = block.headerLabel || "嘗試暴力窮舉所有變形...";
      const targetExp = Number(block.targetExponent) || 77;
      const unitLabel = block.unitLabel || "次運算";
      const subLabel = block.subLabel || "遠超有限時間與大腦容量";
      const accentCol = light ? "#dc2626" : "#f87171";
      const ringCol = light ? "rgba(24,24,27,0.18)" : "rgba(125,211,252,0.22)";
      const matrixCol = light ? "rgba(24,24,27,0.12)" : "rgba(125,211,252,0.18)";
      const textMain = light ? "#18181b" : "#f8fafc";

      // 背景隨機數字流
      const matrixLines = [];
      for (let r = 0; r < 6; r++) {
        const t = Engine.createSvgEl("text", {
          x: 260, y: 26 + r * 34, "text-anchor": "middle",
          fill: matrixCol, "font-size": 11, "font-family": "var(--font-mono)", "letter-spacing": "2"
        });
        t.textContent = "0000000000000000000000000000000000000000";
        svg.appendChild(t);
        matrixLines.push(t);
      }

      // 頂部標題提示
      const headT = Engine.createSvgEl("text", {
        x: 260, y: 26, "text-anchor": "middle",
        fill: light ? "#b45309" : "#fde68a", "font-size": 13, "font-weight": 900
      });
      headT.textContent = headerLabel;
      svg.appendChild(headT);

      // 中央同心雷達與旋轉掃描線
      const cx = 260, cy = 96;
      [34, 52, 70].forEach((r, idx) => {
        svg.appendChild(Engine.createSvgEl("circle", {
          cx, cy, r, fill: "none", stroke: ringCol,
          "stroke-width": idx === 1 ? 1.4 : 1,
          "stroke-dasharray": idx === 2 ? "6 6" : "none"
        }));
      });

      const beam = Engine.createSvgEl("line", {
        x1: cx, y1: cy, x2: cx + 76, y2: cy,
        stroke: accentCol, "stroke-width": 2.4, "stroke-linecap": "round"
      });
      svg.appendChild(beam);

      // 六角核心與紅叉鎖死標誌
      const hexR = 24;
      const hexPts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        return `${(cx + Math.cos(a) * hexR).toFixed(1)},${(cy + Math.sin(a) * hexR).toFixed(1)}`;
      }).join(" ");
      const coreHex = Engine.createSvgEl("polygon", {
        points: hexPts, fill: light ? "#ffffff" : "#0b192c",
        stroke: light ? "#0284c7" : "#38bdf8", "stroke-width": 2.2,
        style: "transition: stroke 0.35s ease, fill 0.35s ease;"
      });
      svg.appendChild(coreHex);

      const lockX = Engine.createSvgEl("path", {
        d: `M ${cx - 10} ${cy - 10} L ${cx + 10} ${cy + 10} M ${cx + 10} ${cy - 10} L ${cx - 10} ${cy + 10}`,
        stroke: accentCol, "stroke-width": 3.8, "stroke-linecap": "round",
        opacity: 0, style: "transition: opacity 0.35s ease;"
      });
      svg.appendChild(lockX);

      // 下方指數計數器（≈ 10^XX 次運算）
      const counterTxt = Engine.createSvgEl("text", {
        x: 260, y: 184, "text-anchor": "middle",
        fill: textMain, "font-size": 21, "font-weight": 900, "font-family": "var(--font-mono)"
      });
      const tsPre = Engine.createSvgEl("tspan");
      tsPre.textContent = "≈ 10";
      const tsExp = Engine.createSvgEl("tspan", { dy: -8, "font-size": 14, fill: accentCol });
      tsExp.textContent = "1";
      const tsUnit = Engine.createSvgEl("tspan", { dy: 8 });
      tsUnit.textContent = ` ${unitLabel}`;
      counterTxt.appendChild(tsPre);
      counterTxt.appendChild(tsExp);
      counterTxt.appendChild(tsUnit);
      svg.appendChild(counterTxt);

      const subTxt = Engine.createSvgEl("text", {
        x: 260, y: 204, "text-anchor": "middle",
        fill: accentCol, "font-size": 12, "font-weight": 800,
        opacity: 0, style: "transition: opacity 0.4s ease;"
      });
      subTxt.textContent = subLabel;
      svg.appendChild(subTxt);

      // 背景數字流跳動
      function randDigits(len) {
        let s = "";
        for (let i = 0; i < len; i++) s += Math.floor(Math.random() * 10);
        return s;
      }
      Engine.setInterval(() => {
        if (!document.body.contains(svg)) return;
        matrixLines.forEach(t => { t.textContent = randDigits(42); });
      }, 95);

      // 雷達旋轉與指數狂飆動畫
      let t0 = null;
      const rampDur = 2.1;
      let locked = false;

      function anim(ts) {
        if (!document.body.contains(svg)) return;
        if (!t0) t0 = ts;
        const sec = (ts - t0) / 1000;
        const p = Math.min(1, sec / rampDur);

        // 掃描雷達旋轉（鎖死前加速，鎖死後停在右側）
        const ang = locked ? 0 : sec * 5.2;
        beam.setAttribute("x2", (cx + Math.cos(ang) * 76).toFixed(1));
        beam.setAttribute("y2", (cy + Math.sin(ang) * 76).toFixed(1));

        const curExp = Math.max(1, Math.round(1 + (targetExp - 1) * (1 - Math.pow(1 - p, 2.2))));
        tsExp.textContent = String(curExp);

        if (p >= 1 && !locked) {
          locked = true;
          coreHex.setAttribute("stroke", accentCol);
          coreHex.setAttribute("fill", light ? "#fef2f2" : "rgba(239, 68, 68, 0.2)");
          lockX.setAttribute("opacity", "1");
          subTxt.setAttribute("opacity", "1");
          if (capEl && block.endCaption) {
            capEl.textContent = block.endCaption;
            capEl.style.color = accentCol;
          }
          return;
        }
        Engine.requestAnimationFrame(anim);
      }
      Engine.setTimeout(() => Engine.requestAnimationFrame(anim), 240);
    }
  });
})(window.PlayerEngine);
