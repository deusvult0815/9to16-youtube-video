/* ============================================================================
 * blocks/tier-matrix-focus.js — 分級矩陣掃描與聚光鎖定（Tier List Spotlight）
 * 對應參考動畫：彩色分級矩陣先呈現全局，隨後壓暗背景並依序將紅框／金框焦點
 * 鎖定並放大至指定目標格（支援從對照格跳轉至核心格）
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-tmf-grid {
      display: flex;
      flex-direction: column;
      gap: 4px;
      position: relative;
    }
    .blk-tmf-row {
      display: grid;
      grid-template-columns: 74px repeat(var(--tmf-cols, 3), minmax(0, 1fr));
      gap: 4px;
      align-items: stretch;
    }
    body.ratio-16x9 .blk-tmf-row {
      grid-template-columns: 92px repeat(var(--tmf-cols, 3), minmax(0, 1fr));
      gap: 5px;
    }
    .blk-tmf-tier {
      border-radius: 7px;
      padding: 6px 5px;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      font-size: 11px;
      font-weight: 900;
      line-height: 1.2;
      color: #0f172a;
      transition: opacity 0.45s ease, filter 0.45s ease;
    }
    body.ratio-16x9 .blk-tmf-tier { font-size: 12px; padding: 7px 6px; }
    .blk-tmf-cell {
      border-radius: 7px;
      padding: 6px 5px;
      background: rgba(15, 23, 42, 0.82);
      border: 1.5px solid rgba(255, 255, 255, 0.1);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 2px;
      transition: all 0.48s cubic-bezier(0.2, 0.85, 0.25, 1.15);
      position: relative;
    }
    .stage-wrapper.theme-editorial-ppt .blk-tmf-cell {
      background: #faf8f5;
      border-color: #e2ddd3;
    }
    .blk-tmf-main {
      font-family: var(--font-mono);
      font-size: 11.5px;
      font-weight: 900;
      color: #f8fafc;
      line-height: 1.2;
      word-break: break-word;
    }
    .stage-wrapper.theme-editorial-ppt .blk-tmf-main { color: #18181b; }
    .blk-tmf-sub {
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
      line-height: 1.2;
    }
    .stage-wrapper.theme-editorial-ppt .blk-tmf-sub { color: #52525b; }
    body.ratio-16x9 .blk-tmf-main { font-size: 13px; }
    body.ratio-16x9 .blk-tmf-sub { font-size: 11px; }

    /* 壓暗與聚光高亮 */
    .blk-tmf-grid.dim-others .blk-tmf-cell:not(.is-focus) {
      opacity: 0.24;
      filter: grayscale(0.45);
      transform: scale(0.97);
    }
    .blk-tmf-grid.dim-others .blk-tmf-tier:not(.row-focus) {
      opacity: 0.34;
    }
    .blk-tmf-cell.is-focus {
      z-index: 4;
      opacity: 1 !important;
      filter: none !important;
      transform: scale(1.08);
      border: 2.5px solid var(--tmf-focus-col, #f87171);
      background: rgba(15, 23, 42, 0.98);
      box-shadow: 0 0 24px var(--tmf-focus-glow, rgba(248, 113, 113, 0.55));
    }
    .stage-wrapper.theme-editorial-ppt .blk-tmf-cell.is-focus {
      background: #ffffff;
    }
    .blk-tmf-cell.is-focus .blk-tmf-main {
      color: var(--tmf-focus-txt, #fde68a);
    }
    .stage-wrapper.theme-editorial-ppt .blk-tmf-cell.is-focus .blk-tmf-main {
      color: #b91c1c;
    }
  `;

  Engine.registerBlock("tier_matrix_focus", {
    css: CSS,
    render(block, blockIdx) {
      const defaultTiers = [
        { label: "S 級\n最致命", color: "#fb7185", items: [{ main: "基礎破口", sub: "全盤失守" }, { main: "核心公式", sub: "關鍵防線" }, { main: "底層邏輯", sub: "連鎖崩盤" }] },
        { label: "A 級\n高風險", color: "#fb923c", items: [{ main: "題型微調", sub: "套路失效" }, { main: "條件漏看", sub: "算式偏離" }, { main: "邊界例外", sub: "漏掉增根" }] },
        { label: "B 級\n需校準", color: "#facc15", items: [{ main: "模糊猜對", sub: "假性學會" }, { main: "步驟跳步", sub: "粗心扣分" }, { main: "單位換算", sub: "符號未接地" }] },
        { label: "C 級\n一般題", color: "#4ade80", items: [{ main: "計算疏失", sub: "驗算可救" }, { main: "名詞背錯", sub: "複習即可" }, { main: "版面凌亂", sub: "整理改善" }] }
      ];

      const tiers = (block.tiers && block.tiers.length ? block.tiers : defaultTiers).slice(0, 5);
      const maxCols = Math.min(4, Math.max(2, ...tiers.map(t => (t.items || []).length)));

      const rowsHtml = tiers.map((t, rIdx) => {
        const items = (t.items || []).slice(0, maxCols);
        const cellsHtml = items.map((it, cIdx) => `
          <div class="blk-tmf-cell" id="tmfCell-${blockIdx}-${rIdx}-${cIdx}">
            <div class="blk-tmf-main">${it.main || ""}</div>
            ${it.sub ? `<div class="blk-tmf-sub">${it.sub}</div>` : ""}
          </div>
        `).join("");
        return `
          <div class="blk-tmf-row" style="--tmf-cols:${maxCols}">
            <div class="blk-tmf-tier" id="tmfTier-${blockIdx}-${rIdx}" style="background:${t.color || "#38bdf8"}">${(t.label || "").replace(/\n/g, "<br>")}</div>
            ${cellsHtml}
          </div>
        `;
      }).join("");

      const capHtml = block.caption ? `<div class="svg-caption" id="tmfCap-${blockIdx}">${block.caption}</div>` : "";
      const inner = `<div class="blk-tmf-grid" id="tmfGrid-${blockIdx}">${rowsHtml}</div>${capHtml}`;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "tier_ranking.matrix", inner);
    },
    init(block, blockIdx) {
      const grid = document.getElementById(`tmfGrid-${blockIdx}`);
      if (!grid) return;
      const capEl = document.getElementById(`tmfCap-${blockIdx}`);

      // steps: [{ row, col, color, caption, delayMs }]
      const steps = block.focusSteps && block.focusSteps.length
        ? block.focusSteps
        : [{ row: block.focusRow ?? 0, col: block.focusCol ?? 1, color: block.focusColor || "#f87171", delayMs: 1100 }];

      function setSpotlight(row, col, colHex, captionText) {
        if (!document.body.contains(grid)) return;
        grid.classList.add("dim-others");
        grid.querySelectorAll(".blk-tmf-cell").forEach(el => el.classList.remove("is-focus"));
        grid.querySelectorAll(".blk-tmf-tier").forEach(el => el.classList.remove("row-focus"));

        const targetCell = document.getElementById(`tmfCell-${blockIdx}-${row}-${col}`);
        const targetTier = document.getElementById(`tmfTier-${blockIdx}-${row}`);
        if (targetTier) targetTier.classList.add("row-focus");
        if (targetCell) {
          const hex = colHex || "#f87171";
          targetCell.style.setProperty("--tmf-focus-col", hex);
          targetCell.style.setProperty("--tmf-focus-glow", `${hex}88`);
          targetCell.classList.add("is-focus");
        }
        if (capEl && captionText) {
          capEl.textContent = captionText;
        }
      }

      steps.forEach((st, i) => {
        const delay = st.delayMs ?? (1050 + i * 1850);
        Engine.setTimeout(() => {
          setSpotlight(st.row ?? 0, st.col ?? 0, st.color || (i === steps.length - 1 ? "#f87171" : "#38bdf8"), st.caption);
        }, delay);
      });
    }
  });
})(window.PlayerEngine);
