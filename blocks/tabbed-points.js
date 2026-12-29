/* ============================================================================
 * blocks/tabbed-points.js — 頂部子分頁＋同步打勾／切換卡
 * 適合「3 要素心智模型」「5 個缺點／雙面論證」「排查清單」，每數秒自動切換焦點
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-tp-wrap { display: flex; flex-direction: column; gap: 12px; }
    .blk-tp-tabs {
      display: flex;
      gap: 6px;
      flex-wrap: nowrap;
      overflow: hidden;
    }
    .blk-tp-tab {
      flex: 1;
      min-width: 0;
      padding: 6px 8px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: var(--text-sub);
      font-size: 11.5px;
      font-weight: 800;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: all 0.35s ease;
    }
    .stage-wrapper.is-light-stage .blk-tp-tab {
      background: #f4f1ea;
      border-color: #e2ddd3;
      color: #71717a;
    }
    .blk-tp-tab.done {
      color: #6ee7b7;
      border-color: rgba(52, 211, 153, 0.4);
    }
    .stage-wrapper.is-light-stage .blk-tp-tab.done {
      color: #059669;
      background: #ecfdf5;
    }
    .blk-tp-tab.active {
      background: rgba(212, 175, 55, 0.22);
      border-color: #f3d57a;
      color: #fef08a;
      transform: translateY(-1px);
    }
    .stage-wrapper.is-light-stage .blk-tp-tab.active {
      background: #18181b;
      border-color: #18181b;
      color: #facc15;
    }
    .blk-tp-stage {
      padding: 16px 18px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.04);
      border: 1.5px solid rgba(255, 255, 255, 0.12);
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-height: 112px;
      justify-content: center;
      transition: all 0.35s ease;
    }
    .stage-wrapper.is-light-stage .blk-tp-stage {
      background: #faf8f5;
      border-color: #e2ddd3;
      color: #18181b;
    }
    .blk-tp-badge {
      font-size: 11.5px;
      font-weight: 900;
      letter-spacing: 0.05em;
      color: #f3d57a;
    }
    .stage-wrapper.is-light-stage .blk-tp-badge { color: #b45309; }
    .blk-tp-title { font-size: 18px; font-weight: 900; line-height: 1.35; }
    .blk-tp-desc { font-size: 13.5px; opacity: 0.85; line-height: 1.55; }
    body.ratio-16x9 .blk-tp-title { font-size: 20px; }
    body.ratio-16x9 .blk-tp-desc { font-size: 15px; }
    .blk-tp-checklist {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .blk-tp-check-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid transparent;
      font-size: 13.5px;
      font-weight: 700;
      opacity: 0.42;
      transition: all 0.35s ease;
    }
    .stage-wrapper.is-light-stage .blk-tp-check-row {
      background: #ffffff;
      border-color: #e5e0d5;
      color: #18181b;
    }
    .blk-tp-check-row.active {
      opacity: 1;
      border-color: rgba(212, 175, 55, 0.55);
      background: rgba(212, 175, 55, 0.12);
    }
    .blk-tp-check-row.done { opacity: 0.88; }
    .blk-tp-box {
      width: 20px;
      height: 20px;
      border-radius: 6px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 900;
      flex-shrink: 0;
    }
    .stage-wrapper.is-light-stage .blk-tp-box { border-color: #a1a1aa; }
    .blk-tp-check-row.done .blk-tp-box,
    .blk-tp-check-row.active .blk-tp-box {
      background: #10b981;
      border-color: #10b981;
      color: #ffffff;
    }
  `;

  Engine.registerBlock("tabbed_points", {
    css: CSS,
    render(block, blockIdx) {
      const items = (block.items || [
        { tab: "重點 1", title: "第一項說明", desc: "補充細節與實戰觀察" },
        { tab: "重點 2", title: "第二項說明", desc: "補充細節與實戰觀察" },
        { tab: "重點 3", title: "第三項說明", desc: "補充細節與實戰觀察" }
      ]).slice(0, 6);
      const mode = block.mode === "checklist" ? "checklist" : "tabs";

      const tabsHtml = items.map((it, i) => `
        <div class="blk-tp-tab ${i === 0 ? "active" : ""}" id="tpTab-${blockIdx}-${i}">
          ${it.tab || `${i + 1}`}
        </div>
      `).join("");

      let bodyHtml = "";
      if (mode === "checklist") {
        bodyHtml = `<div class="blk-tp-checklist">` + items.map((it, i) => `
          <div class="blk-tp-check-row ${i === 0 ? "active" : ""}" id="tpChk-${blockIdx}-${i}">
            <div class="blk-tp-box" id="tpBox-${blockIdx}-${i}">${i === 0 ? "✓" : ""}</div>
            <div>
              <div>${it.title || ""}</div>
              ${it.desc ? `<div style="font-size:12px;opacity:0.75;font-weight:600;">${it.desc}</div>` : ""}
            </div>
          </div>
        `).join("") + `</div>`;
      } else {
        const first = items[0] || {};
        bodyHtml = `
          <div class="blk-tp-stage" id="tpStage-${blockIdx}">
            <div class="blk-tp-badge" id="tpBadge-${blockIdx}">${first.badge || `01 / 0${items.length}`}</div>
            <div class="blk-tp-title" id="tpTitle-${blockIdx}">${first.title || ""}</div>
            <div class="blk-tp-desc" id="tpDesc-${blockIdx}">${first.desc || ""}</div>
          </div>
        `;
      }

      const capHtml = block.caption ? `<div class="svg-caption">${block.caption}</div>` : "";
      const inner = `<div class="blk-tp-wrap"><div class="blk-tp-tabs">${tabsHtml}</div>${bodyHtml}</div>${capHtml}`;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "points_stepper.sys", inner);
    },
    init(block, blockIdx) {
      const items = (block.items || []).slice(0, 6);
      if (items.length <= 1) return;
      const mode = block.mode === "checklist" ? "checklist" : "tabs";
      const stepMs = block.stepMs || 2200;

      function activate(idx) {
        items.forEach((_, i) => {
          const tab = document.getElementById(`tpTab-${blockIdx}-${i}`);
          if (tab) {
            tab.classList.toggle("active", i === idx);
            tab.classList.toggle("done", i < idx);
          }
          if (mode === "checklist") {
            const row = document.getElementById(`tpChk-${blockIdx}-${i}`);
            const box = document.getElementById(`tpBox-${blockIdx}-${i}`);
            if (row) {
              row.classList.toggle("active", i === idx);
              row.classList.toggle("done", i < idx);
            }
            if (box) box.textContent = i <= idx ? "✓" : "";
          }
        });
        if (mode === "tabs") {
          const cur = items[idx] || {};
          const badgeEl = document.getElementById(`tpBadge-${blockIdx}`);
          const titleEl = document.getElementById(`tpTitle-${blockIdx}`);
          const descEl = document.getElementById(`tpDesc-${blockIdx}`);
          if (badgeEl) badgeEl.textContent = cur.badge || `0${idx + 1} / 0${items.length}`;
          if (titleEl) titleEl.textContent = cur.title || "";
          if (descEl) descEl.textContent = cur.desc || "";
        }
      }

      items.forEach((_, idx) => {
        if (idx === 0) return;
        Engine.setTimeout(() => activate(idx), idx * stepMs);
      });
    }
  });
})(window.PlayerEngine);
