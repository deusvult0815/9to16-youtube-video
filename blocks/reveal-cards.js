/* ============================================================================
 * blocks/reveal-cards.js — 開場 3 張「?」神秘翻牌（前 20 秒價值承諾鎖定）
 * 支援 2~4 張卡片，先以「?」背面進場，再依序 3D 翻轉揭曉本集帶走重點
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-rcard-grid {
      display: grid;
      grid-template-columns: repeat(var(--rc-cols, 3), minmax(0, 1fr));
      gap: 12px;
      perspective: 1100px;
    }
    body:not(.ratio-16x9) .blk-rcard-grid {
      grid-template-columns: 1fr;
      gap: 10px;
    }
    .blk-rcard-item {
      min-height: 148px;
      opacity: 0;
      transform: translateY(14px);
      animation: fadeSlideUp 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
    }
    body:not(.ratio-16x9) .blk-rcard-item { min-height: 92px; }
    .blk-rcard-inner {
      position: relative;
      width: 100%;
      height: 100%;
      display: grid;
      grid-template: 1fr / 1fr;
      transform-style: preserve-3d;
      transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .blk-rcard-item.revealed .blk-rcard-inner {
      transform: rotateY(180deg);
    }
    .blk-rcard-face {
      grid-area: 1 / 1;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      border-radius: 14px;
      padding: 16px 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 8px;
    }
    .blk-rcard-back {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.06), rgba(15, 23, 42, 0.72));
      border: 1.5px dashed rgba(212, 175, 55, 0.55);
      color: #f3d57a;
    }
    .stage-wrapper.is-light-stage .blk-rcard-back {
      background: #f4f1ea;
      border-color: #d97706;
      color: #b45309;
    }
    .blk-rcard-q {
      font-family: var(--font-mono);
      font-size: 38px;
      font-weight: 900;
      line-height: 1;
    }
    .blk-rcard-num {
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      opacity: 0.78;
    }
    .blk-rcard-front {
      transform: rotateY(180deg);
      background: var(--card-bg);
      border: 1.5px solid rgba(212, 175, 55, 0.52);
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
    }
    .stage-wrapper.is-light-stage .blk-rcard-front {
      background: #ffffff;
      border-color: #d6d1c4;
      color: #18181b;
      box-shadow: 0 10px 24px rgba(24, 24, 27, 0.08);
    }
    .blk-rcard-icon { font-size: 26px; line-height: 1; }
    .blk-rcard-title { font-size: 15.5px; font-weight: 900; line-height: 1.3; }
    .blk-rcard-sub { font-size: 12.5px; opacity: 0.8; line-height: 1.45; }
    body.ratio-16x9 .blk-rcard-title { font-size: 17px; }
    body.ratio-16x9 .blk-rcard-sub { font-size: 13.5px; }
  `;

  Engine.registerBlock("reveal_cards", {
    css: CSS,
    render(block, blockIdx) {
      const cards = (block.cards || [
        { icon: "🎯", title: "核心觀念", sub: "3 步驟看懂底層邏輯" },
        { icon: "🧩", title: "實戰範例", sub: "直接套用的拆解骨架" },
        { icon: "🛡️", title: "避坑邊界", sub: "先講清楚限制與盲區" }
      ]).slice(0, 4);
      const html = cards.map((c, i) => `
        <div class="blk-rcard-item" id="rcardItem-${blockIdx}-${i}" style="animation-delay:${0.15 + i * 0.14}s">
          <div class="blk-rcard-inner">
            <div class="blk-rcard-face blk-rcard-back">
              <div class="blk-rcard-q">?</div>
              <div class="blk-rcard-num">${c.backLabel || `重點 0${i + 1}`}</div>
            </div>
            <div class="blk-rcard-face blk-rcard-front">
              ${c.icon ? `<div class="blk-rcard-icon">${c.icon}</div>` : ""}
              <div class="blk-rcard-title">${c.title || ""}</div>
              ${c.sub ? `<div class="blk-rcard-sub">${c.sub}</div>` : ""}
            </div>
          </div>
        </div>
      `).join("");
      const capHtml = block.caption ? `<div class="svg-caption">${block.caption}</div>` : "";
      const inner = `<div class="blk-rcard-grid" style="--rc-cols:${cards.length}">${html}</div>${capHtml}`;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "takeaways.cards", inner);
    },
    init(block, blockIdx) {
      const cards = (block.cards || []).slice(0, 4);
      const startDelay = block.startDelayMs ?? 900;
      const stepMs = block.stepMs ?? 1200;
      const count = cards.length || 3;
      for (let i = 0; i < count; i++) {
        Engine.setTimeout(() => {
          const el = document.getElementById(`rcardItem-${blockIdx}-${i}`);
          if (el) el.classList.add("revealed");
        }, startDelay + i * stepMs);
      }
    }
  });
})(window.PlayerEngine);
