/* ============================================================================
 * blocks/grid-chunk-split.js — 巨量流程切小（單張不超過 9 格）
 * 對應參考動畫：將高密度巨型面板拆分成小面板，並對焦點面板依序點亮編號 1–9
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-gc-wrap { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 4px 0; }
    .blk-gc-header-pill {
      padding: 4px 14px; border-radius: 999px; font-size: 13px; font-weight: 900;
      background: #d97706; color: #fffdf7; border: 2px solid #fde68a;
      box-shadow: 0 3px 0 rgba(0, 0, 0, 0.35);
    }
    .blk-gc-stage {
      width: 100%; display: flex; flex-direction: column; align-items: center; gap: 0px;
      transition: gap 0.65s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .blk-gc-stage.split { gap: 12px; }
    .blk-gc-board {
      width: 78%; max-width: 310px; padding: 10px; border-radius: 12px;
      background: rgba(15, 23, 42, 0.72); border: 2px solid #c87434;
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
      transition: all 0.55s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .stage-wrapper.theme-editorial-ppt .blk-gc-board {
      background: #ffffff; border-color: #d6d1c4;
    }
    .blk-gc-stage.split .blk-gc-board.primary {
      transform: scale(1.04);
      border-color: #fbbf24;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.32);
    }
    .blk-gc-sub-row {
      width: 100%; display: flex; justify-content: center; gap: 0px;
      transition: gap 0.65s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .blk-gc-stage.split .blk-gc-sub-row { gap: 12px; }
    .blk-gc-board.mini {
      width: 44%; max-width: 170px; padding: 7px; gap: 4px; opacity: 0.9;
    }
    .blk-gc-stage.split .blk-gc-board.mini { opacity: 0.58; transform: scale(0.95); }
    .blk-gc-cell {
      height: 28px; border-radius: 6px; display: flex; align-items: center; justify-content: center;
      font-family: var(--font-mono); font-size: 13px; font-weight: 900; color: #0f172a;
      opacity: 0.55; transform: scale(0.92);
      transition: all 0.32s cubic-bezier(0.2, 0.9, 0.25, 1.2);
    }
    .blk-gc-board.mini .blk-gc-cell { height: 14px; font-size: 0; opacity: 0.72; }
    .blk-gc-cell.lit { opacity: 1; transform: scale(1); box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28); }
  `;

  Engine.registerBlock("grid_chunk_split", {
    css: CSS,
    render(block, blockIdx) {
      const palette = block.colors || ["#60a5fa", "#fb923c", "#4ade80", "#38bdf8", "#fbbf24", "#fb923c", "#4ade80", "#60a5fa", "#a78bfa"];
      const count = Math.min(9, Math.max(3, Number(block.maxCells) || 9));
      const labels = block.cellLabels || [];

      const mainCells = Array.from({ length: count }, (_, i) => {
        const col = palette[i % palette.length];
        const txt = labels[i] !== undefined ? labels[i] : String(i + 1);
        return `<div class="blk-gc-cell" id="gcCell-${blockIdx}-${i}" style="background:${col}">${txt}</div>`;
      }).join("");

      const miniCells = Array.from({ length: 9 }, (_, i) =>
        `<div class="blk-gc-cell" style="background:${palette[(i + 2) % palette.length]}"></div>`
      ).join("");

      const badgeHtml = block.badge ? `<div class="blk-gc-header-pill">${block.badge}</div>` : "";
      const capHtml = block.caption ? `<div class="svg-caption">${block.caption}</div>` : "";

      const inner = `
        <div class="blk-gc-wrap">
          ${badgeHtml}
          <div class="blk-gc-stage" id="gcStage-${blockIdx}">
            <div class="blk-gc-board primary">${mainCells}</div>
            <div class="blk-gc-sub-row">
              <div class="blk-gc-board mini">${miniCells}</div>
              <div class="blk-gc-board mini">${miniCells}</div>
            </div>
          </div>
        </div>
        ${capHtml}
      `;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "chunk_limit.grid", inner);
    },
    init(block, blockIdx) {
      const stage = document.getElementById(`gcStage-${blockIdx}`);
      if (!stage) return;
      const count = Math.min(9, Math.max(3, Number(block.maxCells) || 9));

      // 第一步：巨型疊加板拆開成獨立小圖
      Engine.setTimeout(() => {
        if (document.body.contains(stage)) stage.classList.add("split");
      }, block.splitDelayMs || 700);

      // 第二步：主面板依序點亮 1..9 編號驗證上限
      const baseMs = (block.splitDelayMs || 700) + 450;
      for (let i = 0; i < count; i++) {
        Engine.setTimeout(() => {
          const cell = document.getElementById(`gcCell-${blockIdx}-${i}`);
          if (cell && document.body.contains(cell)) cell.classList.add("lit");
        }, baseMs + i * (block.cellStepMs || 140));
      }
    }
  });
})(window.PlayerEngine);
