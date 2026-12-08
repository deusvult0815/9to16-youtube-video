/* ============================================================================
 * blocks/layered-hierarchy.js — 立體三層流程架構展開（總覽 ➔ 第二層 ➔ 第三層）
 * 對應參考動畫：單層平面流程圖向上浮起並逐層展開為多層立體子流程系統
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-lh-wrap { display: flex; flex-direction: column; gap: 6px; }
    .blk-lh-svg { width: 100%; height: auto; display: block; }
    .blk-lh-tier {
      opacity: 0;
      transform: translateY(-14px);
      transition: opacity 0.55s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.55s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .blk-lh-tier.lit { opacity: 1; transform: translateY(0); }
    .blk-lh-badge {
      opacity: 0;
      transform: scale(0.85);
      transform-box: fill-box;
      transform-origin: center;
      transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.2, 0.9, 0.25, 1.2);
    }
    .blk-lh-badge.lit { opacity: 1; transform: scale(1); }
  `;

  Engine.registerBlock("layered_hierarchy", {
    css: CSS,
    render(block, blockIdx) {
      const capHtml = block.caption ? `<div class="svg-caption">${block.caption}</div>` : "";
      const inner = `
        <div class="blk-lh-wrap">
          <svg class="blk-lh-svg" id="lhSvg-${blockIdx}" viewBox="0 0 520 245"></svg>
        </div>
        ${capHtml}
      `;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "layered_system.svg", inner);
    },
    init(block, blockIdx) {
      const svg = document.getElementById(`lhSvg-${blockIdx}`);
      if (!svg) return;

      const light = Engine.isLightStage();
      const topBadges = (block.topBadges || []).slice(0, 2);
      const topNodes = (block.topNodes || ["總覽 A", "總覽 B", "總覽 C"]).slice(0, 3);
      const tierLabels = block.tierLabels || ["總覽", "第二層", "第三層"];
      const nodeColors = block.colors || ["#60a5fa", "#fb923c", "#4ade80"];
      const frameColor = light ? "#b45309" : "#d98236";
      const shelfBg = light ? "#f4f1ea" : "rgba(15, 23, 42, 0.65)";
      const shelfStroke = light ? "#d6d1c4" : "rgba(255, 255, 255, 0.16)";
      const labelBg = "#c87434";

      // 外側兩根立柱（立體貨架支撐感）
      const railYTop = topBadges.length ? 42 : 20;
      svg.appendChild(Engine.createSvgEl("line", { x1: 38, y1: railYTop, x2: 38, y2: 234, stroke: frameColor, "stroke-width": 4, "stroke-linecap": "round" }));
      svg.appendChild(Engine.createSvgEl("line", { x1: 492, y1: railYTop, x2: 492, y2: 234, stroke: frameColor, "stroke-width": 4, "stroke-linecap": "round" }));

      // 選填：頂部實例招牌（例如「電影公司」「半導體廠」）
      const badgeEls = [];
      if (topBadges.length) {
        const bw = 128, gap = 14;
        const startX = 265 - ((topBadges.length * bw + (topBadges.length - 1) * gap) / 2);
        topBadges.forEach((txt, i) => {
          const g = Engine.createSvgEl("g", { class: "blk-lh-badge" });
          const x = startX + i * (bw + gap);
          g.appendChild(Engine.createSvgEl("rect", {
            x, y: 4, width: bw, height: 26, rx: 6,
            fill: light ? "#18181b" : "#0d2e29", stroke: "#fbbf24", "stroke-width": 2
          }));
          const t = Engine.createSvgEl("text", {
            x: x + bw / 2, y: 21, "text-anchor": "middle",
            fill: "#fde047", "font-size": 12.5, "font-weight": 900
          });
          t.textContent = txt;
          g.appendChild(t);
          svg.appendChild(g);
          badgeEls.push(g);
        });
      }

      function addTierTag(parent, y, text) {
        parent.appendChild(Engine.createSvgEl("rect", {
          x: 12, y, width: 64, height: 24, rx: 6,
          fill: labelBg, stroke: "#1c1917", "stroke-width": 1.8
        }));
        const t = Engine.createSvgEl("text", {
          x: 44, y: y + 16, "text-anchor": "middle",
          fill: "#fffdf7", "font-size": 11.5, "font-weight": 900
        });
        t.textContent = text;
        parent.appendChild(t);
      }

      // ===== 第 1 層：總覽主流程 =====
      const t1 = Engine.createSvgEl("g", { class: "blk-lh-tier" });
      const y1 = topBadges.length ? 44 : 26;
      t1.appendChild(Engine.createSvgEl("polygon", {
        points: `46,${y1} 484,${y1} 498,${y1 + 44} 32,${y1 + 44}`,
        fill: shelfBg, stroke: frameColor, "stroke-width": 2
      }));
      // 水平連線
      t1.appendChild(Engine.createSvgEl("line", {
        x1: 120, y1: y1 + 22, x2: 410, y2: y1 + 22,
        stroke: light ? "#52525b" : "#fde68a", "stroke-width": 2.5
      }));
      const colXs = [132, 265, 398];
      topNodes.forEach((lbl, i) => {
        const cx = colXs[i] || 265;
        t1.appendChild(Engine.createSvgEl("rect", {
          x: cx - 50, y: y1 + 6, width: 100, height: 32, rx: 8,
          fill: nodeColors[i % nodeColors.length], stroke: "#1c1917", "stroke-width": 1.8
        }));
        const txt = Engine.createSvgEl("text", {
          x: cx, y: y1 + 27, "text-anchor": "middle",
          fill: "#0f172a", "font-size": 13.5, "font-weight": 900
        });
        txt.textContent = lbl;
        t1.appendChild(txt);
      });
      addTierTag(t1, y1 + 10, tierLabels[0] || "總覽");
      svg.appendChild(t1);

      // ===== 第 2 層：3 組子流程模組 =====
      const t2 = Engine.createSvgEl("g", { class: "blk-lh-tier" });
      const y2 = y1 + 64;
      // 垂直展開導線
      colXs.forEach((cx, i) => {
        t2.appendChild(Engine.createSvgEl("line", {
          x1: cx, y1: y1 + 44, x2: cx, y2: y2 + 4,
          stroke: nodeColors[i % nodeColors.length], "stroke-width": 2, "stroke-dasharray": "4 3"
        }));
      });
      t2.appendChild(Engine.createSvgEl("polygon", {
        points: `46,${y2} 484,${y2} 498,${y2 + 48} 32,${y2 + 48}`,
        fill: shelfBg, stroke: shelfStroke, "stroke-width": 1.8
      }));
      colXs.forEach((cx, i) => {
        const bx = cx - 56;
        t2.appendChild(Engine.createSvgEl("rect", {
          x: bx, y: y2 + 7, width: 112, height: 34, rx: 7,
          fill: light ? "#ffffff" : "rgba(15, 23, 42, 0.85)",
          stroke: nodeColors[i % nodeColors.length], "stroke-width": 1.6
        }));
        // 內含 3 顆子步驟方塊
        t2.appendChild(Engine.createSvgEl("line", {
          x1: bx + 16, y1: y2 + 24, x2: bx + 96, y2: y2 + 24,
          stroke: light ? "#94a3b8" : "rgba(255,255,255,0.35)", "stroke-width": 2
        }));
        [0, 1, 2].forEach(k => {
          t2.appendChild(Engine.createSvgEl("rect", {
            x: bx + 10 + k * 34, y: y2 + 15, width: 24, height: 18, rx: 4,
            fill: nodeColors[(i + k) % nodeColors.length], opacity: 0.92
          }));
        });
      });
      addTierTag(t2, y2 + 12, tierLabels[1] || "第二層");
      svg.appendChild(t2);

      // ===== 第 3 層：更細微的執行流程卡片 =====
      const t3 = Engine.createSvgEl("g", { class: "blk-lh-tier" });
      const y3 = y2 + 66;
      colXs.forEach((cx, i) => {
        t3.appendChild(Engine.createSvgEl("line", {
          x1: cx, y1: y2 + 48, x2: cx, y2: y3 + 4,
          stroke: nodeColors[i % nodeColors.length], "stroke-width": 2, "stroke-dasharray": "4 3"
        }));
      });
      t3.appendChild(Engine.createSvgEl("polygon", {
        points: `46,${y3} 484,${y3} 498,${y3 + 52} 32,${y3 + 52}`,
        fill: shelfBg, stroke: shelfStroke, "stroke-width": 1.8
      }));
      colXs.forEach((cx, i) => {
        const bx = cx - 56;
        t3.appendChild(Engine.createSvgEl("rect", {
          x: bx, y: y3 + 7, width: 112, height: 38, rx: 7,
          fill: light ? "#ffffff" : "rgba(15, 23, 42, 0.85)",
          stroke: shelfStroke, "stroke-width": 1.5
        }));
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 4; c++) {
            t3.appendChild(Engine.createSvgEl("rect", {
              x: bx + 10 + c * 24, y: y3 + 13 + r * 15, width: 18, height: 10, rx: 3,
              fill: nodeColors[(i + c + r) % nodeColors.length], opacity: 0.88
            }));
          }
        }
      });
      addTierTag(t3, y3 + 14, tierLabels[2] || "第三層");
      svg.appendChild(t3);

      // 依序展開三層與頂部實例標籤
      const stepMs = block.stepMs || 750;
      [t1, t2, t3].forEach((el, idx) => {
        Engine.setTimeout(() => {
          if (document.body.contains(svg)) el.classList.add("lit");
        }, 250 + idx * stepMs);
      });
      badgeEls.forEach((b, idx) => {
        Engine.setTimeout(() => {
          if (document.body.contains(svg)) b.classList.add("lit");
        }, 250 + 3 * stepMs + idx * 280);
      });
    }
  });
})(window.PlayerEngine);
