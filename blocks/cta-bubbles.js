/* ============================================================================
 * blocks/cta-bubbles.js — 升級版互動留言 CTA（範例留言氣泡＋自動打字送出）
 * 降低觀眾思考「我要留什麼」的阻力，提升留言互動率
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-ctab-wrap {
      display: flex;
      flex-direction: column;
      gap: 12px;
      width: 100%;
    }
    .blk-ctab-bubbles {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
    }
    .blk-ctab-bubble {
      padding: 7px 13px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(212, 175, 55, 0.42);
      color: #f6f4ee;
      font-size: 12.5px;
      font-weight: 700;
      opacity: 0;
      transform: translateY(10px) scale(0.95);
      transition: all 0.42s cubic-bezier(0.2, 0.9, 0.25, 1.15);
    }
    .stage-wrapper.is-light-stage .blk-ctab-bubble {
      background: #ffffff;
      border-color: #d6d1c4;
      color: #18181b;
    }
    .blk-ctab-bubble.show {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  `;

  Engine.registerBlock("cta_bubbles", {
    css: CSS,
    render(block, blockIdx) {
      const examples = (block.examples || [
        "「我常在物理受力分析卡住」",
        "「想看數學變形題怎麼拆」",
        "「已經試過問題矩陣！」"
      ]).slice(0, 4);
      const bubblesHtml = examples.map((txt, i) =>
        `<div class="blk-ctab-bubble" id="ctabBub-${blockIdx}-${i}">${txt}</div>`
      ).join("");
      return `
        <div class="blk-ctab-wrap">
          <div class="blk-ctab-bubbles">${bubblesHtml}</div>
          <div class="cta-comment-box">
            <div class="cta-hint-line">${block.prompt || "你最常卡在哪一科？留言告訴我："}</div>
            <div class="cta-input-row">
              <div class="cta-typed" id="ctabTyped-${blockIdx}"></div>
              <div class="cta-send-btn" id="ctabBtn-${blockIdx}">${block.buttonText || "留言"}</div>
            </div>
          </div>
        </div>
      `;
    },
    init(block, blockIdx) {
      const examples = (block.examples || []).slice(0, 4);
      const count = examples.length || 3;
      for (let i = 0; i < count; i++) {
        Engine.setTimeout(() => {
          const el = document.getElementById(`ctabBub-${blockIdx}-${i}`);
          if (el) el.classList.add("show");
        }, 350 + i * 450);
      }

      const typedEl = document.getElementById(`ctabTyped-${blockIdx}`);
      const btnEl = document.getElementById(`ctabBtn-${blockIdx}`);
      if (!typedEl || !btnEl) return;
      const kw = block.keyword || "我想試試問題矩陣！";
      let idx = 0;
      Engine.setTimeout(() => {
        Engine.setInterval(() => {
          if (!document.body.contains(typedEl)) return;
          if (idx < kw.length) {
            typedEl.textContent += kw[idx++];
          } else {
            btnEl.classList.add("sent");
            btnEl.textContent = block.sentText || "✓ 已送出";
          }
        }, 95);
      }, 900);
    }
  });
})(window.PlayerEngine);
