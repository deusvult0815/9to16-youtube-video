/* ============================================================================
 * blocks/interlude-card.js — 章節呼吸過場卡（支援短片 mp4/webm、靜態圖或過渡問句）
 * 搭配 scene.layout = "interlude" 使用，在章節間提供 3~6 秒清緩存的視覺過場
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-il-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
      text-align: center;
      width: 100%;
    }
    .blk-il-media {
      width: min(100%, 560px);
      max-height: 280px;
      border-radius: 16px;
      overflow: hidden;
      border: 1.5px solid rgba(212, 175, 55, 0.35);
      box-shadow: 0 18px 42px rgba(0, 0, 0, 0.45);
      background: rgba(0, 0, 0, 0.35);
    }
    .blk-il-media video,
    .blk-il-media img {
      width: 100%;
      height: 100%;
      max-height: 280px;
      object-fit: cover;
      display: block;
    }
    .blk-il-media svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .blk-il-kicker {
      font-family: var(--font-mono);
      font-size: 12.5px;
      font-weight: 900;
      letter-spacing: 0.14em;
      color: #f3d57a;
      text-transform: uppercase;
    }
    .stage-wrapper.is-light-stage .blk-il-kicker { color: #b45309; }
    .blk-il-question {
      font-size: clamp(22px, 3vw, 34px);
      font-weight: 900;
      line-height: 1.32;
      max-width: 680px;
      text-wrap: balance;
    }
    .blk-il-sub {
      font-size: 14px;
      opacity: 0.78;
      max-width: 560px;
      line-height: 1.55;
    }
  `;

  Engine.registerBlock("interlude_card", {
    css: CSS,
    render(block, blockIdx) {
      let mediaHtml = "";
      if (block.video) {
        mediaHtml = `<div class="blk-il-media"><video id="ilVideo-${blockIdx}" src="${block.video}" muted playsinline loop autoplay></video></div>`;
      } else if (block.image) {
        mediaHtml = `<div class="blk-il-media"><img src="${block.image}" alt="interlude" /></div>`;
      } else if (block.svg) {
        mediaHtml = `<div class="blk-il-media" style="padding:12px;">${block.svg}</div>`;
      }
      return `
        <div class="blk-il-wrap">
          ${block.kicker ? `<div class="blk-il-kicker">${block.kicker}</div>` : ""}
          ${mediaHtml}
          ${block.question ? `<div class="blk-il-question">${block.question}</div>` : ""}
          ${block.sub ? `<div class="blk-il-sub">${block.sub}</div>` : ""}
        </div>
      `;
    },
    init(block, blockIdx) {
      const vid = document.getElementById(`ilVideo-${blockIdx}`);
      if (!vid) return;
      Engine.setInterval(() => {
        if (!document.body.contains(vid)) return;
        if (Engine.isPaused && Engine.isPaused()) {
          if (!vid.paused) vid.pause();
        } else {
          if (vid.paused) vid.play().catch(() => {});
        }
      }, 150);
    }
  });
})(window.PlayerEngine);
