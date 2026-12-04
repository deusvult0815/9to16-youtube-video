/* ============================================================================
 * blocks/custom-blocks.js — 客製積木追加區（免改 player.html 與 core-blocks.js）
 *
 * 使用方式：
 * 1. 直接把新積木的 PlayerEngine.registerBlock(...) 貼到本檔案下方即可；
 * 2. 或直接在 blocks/ 資料夾新增獨立 .js 檔（例如 blocks/balance-scale.js），
 *    推送至 GitHub 後 Actions 會自動掃描並加入 plugins-manifest.json。
 *
 * 可用核心工具（window.PlayerEngine）：
 * - Engine.registerBlock("my_block", { render(block, idx), init(block, idx) })
 * - Engine.injectCss("unique-id", `.my-box { ... }`)   // 自動注入專屬 CSS（只注入一次）
 * - Engine.wrapMacWindow(title, innerHtml)             // 套用標準視窗外框
 * - Engine.createSvgEl(tag, attrs)                     // 建立 SVG 元素
 * - Engine.isLightStage()                              // 判斷目前是否為淺色主題
 * - Engine.setTimeout / setInterval / requestAnimationFrame  // 換鏡時自動清理不洩漏
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  /* 範例（取消註解即可測試）：
  Engine.injectCss("demo-callout", `
    .demo-callout { padding: 16px; border-radius: 14px; border: 2px solid var(--accent-amber); font-weight: 800; }
  `);

  Engine.registerBlock("demo_callout", {
    render(block) {
      return `<div class="demo-callout">${block.text || "自訂積木示範"}</div>`;
    },
    init(block, blockIdx) {
      // 可在此加入 SVG 動畫或延遲特效
    }
  });
  */
})(window.PlayerEngine);
