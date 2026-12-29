/* ============================================================================
 * blocks/core-blocks.js — 內建 20 種穩定積木外掛（封存版，日常無需修改）
 * 透過 window.PlayerEngine.registerBlock() 向核心播放器註冊
 * ============================================================================ */
(function (Engine) {
  if (!Engine) {
    console.error("[core-blocks] 找不到 window.PlayerEngine，請確認載入順序。");
    return;
  }

  /* v3.0-patched */
  const { createSvgEl, wrapMacWindow, buildMarkOverlayHtml, isLightStage } = Engine;
  const setTimeout = (fn, ms) => Engine.setTimeout(fn, ms);
  const clearTimeout = (id) => Engine.clearTimeout && Engine.clearTimeout(id);
  const setInterval = (fn, ms) => Engine.setInterval(fn, ms);
  const clearInterval = (id) => Engine.clearInterval && Engine.clearInterval(id);
  const requestAnimationFrame = (fn) => Engine.requestAnimationFrame(fn);
  const activeTimeouts = { push: (id) => Engine.trackTimeout(id) };
  const activeIntervals = { push: (id) => Engine.trackInterval(id) };
  const activeBlockRafs = { push: (id) => Engine.trackRaf(id) };
  /* v3.2-motion-patched */
  if (Engine.injectCss) Engine.injectCss("core-motion-v32", '\n    /* ================= v3.2 智慧響應式對照卡（左舊右新 / 上舊下新自動判斷）＋電路流動 ================= */\n    .contrast-stack {\n      container-type: inline-size;\n      container-name: contrastBox;\n      display: flex;\n      flex-direction: column;\n      gap: 12px;\n      width: 100%;\n    }\n    .contrast-pair {\n      display: flex;\n      flex-direction: column;\n      align-items: stretch;\n      gap: 6px;\n      opacity: 0;\n      transform: translateY(12px);\n      animation: fadeSlideUp 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;\n    }\n    .contrast-box {\n      position: relative;\n      padding: 12px 14px;\n      border-radius: 13px;\n      display: flex;\n      flex-direction: column;\n      justify-content: center;\n      gap: 4px;\n      transition: opacity 0.55s ease, filter 0.55s ease, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.45s ease, box-shadow 0.45s ease;\n    }\n    .contrast-old {\n      background: linear-gradient(90deg, rgba(251, 113, 133, 0.16), rgba(19, 25, 38, 0.94));\n      border: 1.5px solid rgba(251, 113, 133, 0.52);\n    }\n    .stage-wrapper.is-light-stage .contrast-old {\n      background: #fff5f5;\n      border-color: #fca5a5;\n      color: #18181b;\n    }\n    .contrast-pair.is-contrasted .contrast-old {\n      opacity: 0.46;\n      filter: saturate(0.32);\n      transform: scale(0.975);\n      border-style: dashed;\n    }\n    .contrast-new {\n      opacity: 0;\n      transform: translateY(10px) scale(0.96);\n      background: linear-gradient(90deg, rgba(52, 211, 153, 0.18), rgba(19, 25, 38, 0.96));\n      border: 1.8px solid rgba(52, 211, 153, 0.65);\n    }\n    .contrast-new.cyan {\n      background: linear-gradient(90deg, rgba(56, 189, 248, 0.18), rgba(19, 25, 38, 0.96));\n      border-color: rgba(56, 189, 248, 0.65);\n    }\n    .contrast-new.amber {\n      background: linear-gradient(90deg, rgba(251, 191, 36, 0.18), rgba(19, 25, 38, 0.96));\n      border-color: rgba(251, 191, 36, 0.68);\n    }\n    .stage-wrapper.is-light-stage .contrast-new {\n      background: #ecfdf5;\n      border-color: #10b981;\n      color: #18181b;\n    }\n    .stage-wrapper.is-light-stage .contrast-new.cyan {\n      background: #eff6ff;\n      border-color: #0284c7;\n    }\n    .stage-wrapper.is-light-stage .contrast-new.amber {\n      background: #fefce8;\n      border-color: #d97706;\n    }\n    .contrast-pair.is-contrasted .contrast-new {\n      opacity: 1;\n      transform: translate(0, 0) scale(1);\n      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);\n    }\n    .contrast-badge {\n      font-size: 11px;\n      font-weight: 900;\n      letter-spacing: 0.04em;\n    }\n    .contrast-old .contrast-badge { color: var(--accent-red); }\n    .contrast-new .contrast-badge { color: var(--accent-green); }\n    .contrast-new.cyan .contrast-badge { color: var(--accent-cyan); }\n    .contrast-new.amber .contrast-badge { color: var(--accent-amber); }\n    .stage-wrapper.is-light-stage .contrast-old .contrast-badge { color: #dc2626; }\n    .stage-wrapper.is-light-stage .contrast-new .contrast-badge { color: #059669; }\n    .stage-wrapper.is-light-stage .contrast-new.amber .contrast-badge { color: #b45309; }\n    .contrast-text {\n      font-size: 13.5px;\n      font-weight: 800;\n      line-height: 1.45;\n      color: inherit;\n    }\n    body.ratio-16x9 .contrast-text { font-size: 14.5px; }\n\n    /* 中間電路流動連接器（預設垂直，寬度夠自動切換水平） */\n    .contrast-conn {\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      opacity: 0;\n      transition: opacity 0.45s ease 0.1s;\n    }\n    .contrast-pair.is-contrasted .contrast-conn { opacity: 1; }\n    .contrast-arrow-h { display: none; width: 40px; height: 22px; overflow: visible; }\n    .contrast-arrow-v { display: block; width: 24px; height: 26px; overflow: visible; }\n    .contrast-stream {\n      stroke-dasharray: 5 6;\n      animation: contrastFlow 0.85s linear infinite;\n    }\n    @keyframes contrastFlow {\n      from { stroke-dashoffset: 22; }\n      to { stroke-dashoffset: 0; }\n    }\n\n    /* 空間足夠時自動切為「左舊（壓暗）➔ 右新（亮框）」 */\n    @container contrastBox (min-width: 440px) {\n      .contrast-stack:not(.dense-text):not(.force-col) .contrast-pair {\n        display: grid;\n        grid-template-columns: minmax(0, 1fr) 40px minmax(0, 1fr);\n        align-items: stretch;\n        gap: 6px;\n      }\n      .contrast-stack:not(.dense-text):not(.force-col) .contrast-new {\n        transform: translateX(-12px) scale(0.96);\n      }\n      .contrast-stack:not(.dense-text):not(.force-col) .contrast-pair.is-contrasted .contrast-new {\n        transform: translateX(0) scale(1);\n      }\n      .contrast-stack:not(.dense-text):not(.force-col) .contrast-arrow-h { display: block; }\n      .contrast-stack:not(.dense-text):not(.force-col) .contrast-arrow-v { display: none; }\n    }\n    @container contrastBox (min-width: 540px) {\n      .contrast-stack.dense-text:not(.force-col) .contrast-pair {\n        display: grid;\n        grid-template-columns: minmax(0, 1fr) 40px minmax(0, 1fr);\n        align-items: stretch;\n        gap: 6px;\n      }\n      .contrast-stack.dense-text:not(.force-col) .contrast-new {\n        transform: translateX(-12px) scale(0.96);\n      }\n      .contrast-stack.dense-text:not(.force-col) .contrast-pair.is-contrasted .contrast-new {\n        transform: translateX(0) scale(1);\n      }\n      .contrast-stack.dense-text:not(.force-col) .contrast-arrow-h { display: block; }\n      .contrast-stack.dense-text:not(.force-col) .contrast-arrow-v { display: none; }\n    }\n    .contrast-stack.force-row .contrast-pair {\n      display: grid;\n      grid-template-columns: minmax(0, 1fr) 40px minmax(0, 1fr);\n      align-items: stretch;\n      gap: 6px;\n    }\n    .contrast-stack.force-row .contrast-arrow-h { display: block; }\n    .contrast-stack.force-row .contrast-arrow-v { display: none; }\n\n    /* flow_steps 箭頭持續流動電流＋亮起節點微幅呼吸 */\n    .flow-arrow-stream {\n      stroke: transparent;\n      stroke-width: 2.5;\n      stroke-dasharray: 4 6;\n      opacity: 0;\n      transition: opacity 0.35s ease;\n    }\n    .flow-arrow-svg.lit .flow-arrow-stream {\n      opacity: 0.95;\n      stroke: #fde047;\n      animation: contrastFlow 0.8s linear infinite;\n    }\n    .flow-arrow-svg.lit.bad .flow-arrow-stream { stroke: #fecaca; }\n    .flow-arrow-svg.lit.good .flow-arrow-stream { stroke: #a7f3d0; }\n    .flow-node.lit.bad {\n      animation: flowNodePulseBad 2.4s ease-in-out infinite;\n    }\n    .flow-node.lit.good {\n      animation: flowNodePulseGood 2.6s ease-in-out infinite;\n    }\n    @keyframes flowNodePulseBad {\n      0%, 100% { box-shadow: 0 0 14px rgba(251, 113, 133, 0.16); }\n      50% { box-shadow: 0 0 24px rgba(251, 113, 133, 0.36); }\n    }\n    @keyframes flowNodePulseGood {\n      0%, 100% { box-shadow: 0 0 14px rgba(52, 211, 153, 0.14); }\n      50% { box-shadow: 0 0 24px rgba(52, 211, 153, 0.32); }\n    }\n');


function renderBlock(block, blockIdx) {
  // 1. mac_chat
  if (block.type === "mac_chat") {
    const rowsHtml = (block.rows || []).map((r, i) => {
      const delay = r.delay ?? (0.3 + i * 0.55);
      const bubbleCls = r.style === "answer" ? "answer" : r.style === "wrong" ? "wrong" : "";
      let rightPart = "";
      if (r.countTo !== undefined) rightPart = `<span class="big-num hl-green" data-count-to="${r.countTo}">0</span>`;
      else if (r.badgeText) rightPart = `<span class="big-num ${r.style === "wrong" ? "hl-red" : "hl-green"}">${r.badgeText}</span>`;
      return `
        <div class="chat-row" style="animation-delay:${delay}s">
          <div class="chat-label">${r.label || ""}</div>
          <div class="chat-bubble ${bubbleCls}"><span>${r.text || ""}</span>${rightPart}</div>
        </div>
      `;
    }).join("");

    let guessHtml = "";
    if (block.guessBox) {
      guessHtml = `
        <div class="guess-box">
          <div>
            <div style="font-size:12px;color:#94a3b8;">${block.guessBox.subtitle || ""}</div>
            <div style="font-size:13.5px;font-weight:700;color:#fbbf24;margin-top:2px;">${block.guessBox.title || ""}</div>
          </div>
          <div class="guess-num" id="guessBox-${blockIdx}">?</div>
        </div>
      `;
    }
    return wrapMacWindow(block.windowTitle || "window.log", rowsHtml + guessHtml);
  }

  // 2. terminal
  if (block.type === "terminal") {
    return `
      <div class="terminal-box">
        <div class="mac-header">
          <div class="mac-dots"><span class="mac-dot r"></span><span class="mac-dot y"></span><span class="mac-dot g"></span></div>
          <div class="mac-title">${block.windowTitle || "terminal.sh"}</div>
        </div>
        <div class="terminal-body" id="termTarget-${blockIdx}"></div>
      </div>
    `;
  }

  // 3. cards（支援 mark: "strike"|"crack" 與 dimAfterMs）
  if (block.type === "cards") {
    const itemsHtml = (block.items || []).map((item, i) => {
      const delay = item.delay ?? (0.25 + i * 0.45);
      const markHtml = item.mark ? buildMarkOverlayHtml(item.mark, `cardMark-${blockIdx}-${i}`) : "";
      return `
        <div class="mini-card ${item.style || "info"}" id="miniCard-${blockIdx}-${i}" style="animation-delay:${delay}s">
          <div class="mini-card-head">${item.badge ? `<span>${item.badge}</span>` : ""}<span>${item.title || ""}</span></div>
          <div class="mini-card-desc">${item.desc || ""}</div>
          ${markHtml}
        </div>
      `;
    }).join("");
    return `<div class="split-cards">${itemsHtml}</div>`;
  }

  // 4. stat_bars
  if (block.type === "stat_bars") {
    const barsHtml = (block.bars || []).map(b => `
      <div class="stat-row">
        <div class="stat-head"><span>${b.label}</span><span style="color:${b.color || "#38bdf8"}">${b.valueText || (b.value + "%")}</span></div>
        <div class="stat-track"><div class="stat-fill" data-target-width="${b.value}%" style="background:${b.color || "#38bdf8"}"></div></div>
      </div>
    `).join("");
    return wrapMacWindow(block.windowTitle || "metrics.sys", barsHtml);
  }

  // 5. energy_split
  if (block.type === "energy_split") {
    const capHtml = block.caption ? `<div class="svg-caption" id="energyCap-${blockIdx}">${block.caption}</div>` : "";
    return wrapMacWindow(
      block.windowTitle || "energy_split.svg",
      `<div class="svg-stage-box"><svg id="energySvg-${blockIdx}" viewBox="0 0 520 198"></svg></div>${capHtml}`
    );
  }

  // 6. dot_dilution
  if (block.type === "dot_dilution") {
    return wrapMacWindow(
      block.windowTitle || "error_dilution.sim",
      `<div class="svg-stage-box"><svg id="diluteSvg-${blockIdx}" viewBox="0 0 520 190"></svg></div>
       <div class="svg-caption" id="diluteCap-${blockIdx}">${block.startLabel || "1 次失誤（100%）"}</div>`
    );
  }

  // 7. flow_steps（v3.2：支援持續流動電流箭頭＋mark）
  if (block.type === "flow_steps") {
    const nodes = block.nodes || [];
    const html = nodes.map((n, i) => {
      const arrow = i < nodes.length - 1 ? `
        <svg class="flow-arrow-svg ${n.status || "info"}" id="flowArrow-${blockIdx}-${i}" viewBox="0 0 24 22">
          <line class="flow-arrow-line" x1="12" y1="0" x2="12" y2="17" stroke-linecap="round"/>
          <line class="flow-arrow-stream" x1="12" y1="0" x2="12" y2="17" stroke-linecap="round"/>
          <polygon points="7,14 12,21 17,14" fill="rgba(148,163,184,0.4)" id="flowHead-${blockIdx}-${i}"/>
        </svg>` : "";
      const markHtml = n.mark ? buildMarkOverlayHtml(n.mark, `flowMark-${blockIdx}-${i}`) : "";
      return `
        <div class="flow-node ${n.status || "info"}" id="flowNode-${blockIdx}-${i}">
          <div class="flow-node-title">${n.label || ""}</div>
          ${n.sub ? `<div class="flow-node-sub">${n.sub}</div>` : ""}
          ${markHtml}
        </div>${arrow}
      `;
    }).join("");
    return wrapMacWindow(block.windowTitle || "flow_steps.svg", `<div class="flow-wrap">${html}</div>`);
  }

  // 8. path_race
  if (block.type === "path_race") {
    const capHtml = block.caption ? `<div class="svg-caption">${block.caption}</div>` : "";
    return wrapMacWindow(
      block.windowTitle || "path_race.svg",
      `<div class="svg-stage-box"><svg id="pathSvg-${blockIdx}" viewBox="0 0 520 175"></svg></div>${capHtml}`
    );
  }

  // 9. ring_gauge
  if (block.type === "ring_gauge") {
    const rings = block.rings || [];
    const txtCol = isLightStage() ? "#18181b" : "#f8fafc";
    const trackCol = isLightStage() ? "rgba(24,24,27,0.1)" : "rgba(255,255,255,0.1)";
    const itemsHtml = rings.map((r, i) => `
      <div class="ring-item">
        <svg width="108" height="108" viewBox="0 0 108 108">
          <circle cx="54" cy="54" r="42" fill="none" stroke="${trackCol}" stroke-width="10"/>
          <circle id="ringArc-${blockIdx}-${i}" cx="54" cy="54" r="42" fill="none" stroke="${r.color || "#38bdf8"}"
            stroke-width="10" stroke-linecap="round" stroke-dasharray="263.9" stroke-dashoffset="263.9"
            transform="rotate(-90 54 54)" style="transition: stroke-dashoffset 1.1s cubic-bezier(0.2, 0.8, 0.2, 1);"/>
          <text id="ringTxt-${blockIdx}-${i}" x="54" y="60" text-anchor="middle" fill="${txtCol}" font-size="20" font-weight="900" font-family="var(--font-mono)">0${r.unit || "%"}</text>
        </svg>
        <div class="ring-label">${r.label || ""}</div>
      </div>
    `).join("");
    const noteHtml = block.note ? `<div class="svg-caption">${block.note}</div>` : "";
    return wrapMacWindow(block.windowTitle || "ring_gauge.sys", `<div class="ring-grid">${itemsHtml}</div>${noteHtml}`);
  }

  // 10. quadrant_matrix
  if (block.type === "quadrant_matrix") {
    const capHtml = block.caption ? `<div class="svg-caption" id="quadCap-${blockIdx}">${block.caption}</div>` : "";
    return wrapMacWindow(
      block.windowTitle || "quadrant_matrix.svg",
      `<div class="svg-stage-box"><svg id="quadSvg-${blockIdx}" viewBox="0 0 520 220"></svg></div>${capHtml}`
    );
  }

  // 11. network_graph / node_network
  if (block.type === "network_graph" || block.type === "node_network") {
    const capHtml = block.caption ? `<div class="svg-caption" id="netCap-${blockIdx}">${block.caption}</div>` : "";
    return wrapMacWindow(
      block.windowTitle || "network_graph.svg",
      `<div class="svg-stage-box"><svg id="netSvg-${blockIdx}" viewBox="0 0 520 215"></svg></div>${capHtml}`
    );
  }

  // 12. curve_chart
  if (block.type === "curve_chart") {
    const capHtml = block.caption ? `<div class="svg-caption">${block.caption}</div>` : "";
    return wrapMacWindow(
      block.windowTitle || "curve_chart.svg",
      `<div class="svg-stage-box"><svg id="curveSvg-${blockIdx}" viewBox="0 0 520 205"></svg></div>${capHtml}`
    );
  }

  // 13. word_chunk
  if (block.type === "word_chunk") {
    const itemsHtml = (block.chunks || []).map(c => `
      <div class="chunk-item">
        <div class="chunk-pill ${c.style || "normal"}">${c.text || ""}</div>
        ${c.sub ? `<div class="chunk-sub ${c.style || "normal"}">${c.sub}</div>` : ""}
      </div>
    `).join("");
    const capHtml = block.caption ? `<div class="svg-caption">${block.caption}</div>` : "";
    return wrapMacWindow(
      block.windowTitle || "chunk_decode.sys",
      `<div class="chunk-stage" id="chunkStage-${blockIdx}">${itemsHtml}</div>${capHtml}`
    );
  }

  // 14. flip_compare（v3.2：預設升級為「舊壓暗留底＋旁/下生對照」，自動偵測寬度切換左舊右新／上舊下新；設 mode:"flip" 仍相容原翻牌）
  if (block.type === "flip_compare") {
    const cards = (block.cards || []).slice(0, 3);
    if (block.mode === "flip") {
      const html = cards.map((c, i) => `
        <div class="flip-card" id="flipCard-${blockIdx}-${i}" style="animation-delay:${0.2 + i * 0.25}s">
          <div class="flip-inner">
            <div class="flip-face flip-front">
              <div class="flip-badge">${c.frontBadge || "迷思 ✕"}</div>
              <div class="flip-text">${c.frontTitle || ""}</div>
            </div>
            <div class="flip-face flip-back ${c.backColor || "green"}">
              <div class="flip-badge">${c.backBadge || "真相 ✓"}</div>
              <div class="flip-text">${c.backTitle || ""}</div>
            </div>
          </div>
        </div>
      `).join("");
      return `<div class="flip-stack">${html}</div>`;
    }

    const maxLen = Math.max(0, ...cards.map(c => Math.max((c.frontTitle || "").length, (c.backTitle || "").length)));
    const denseCls = maxLen > 32 ? "dense-text" : "";
    const dirCls = block.direction === "row" ? "force-row" : (block.direction === "col" ? "force-col" : "");
    const strokeByCol = { green: "#34d399", cyan: "#38bdf8", amber: "#fbbf24" };

    const html = cards.map((c, i) => {
      const colHex = strokeByCol[c.backColor] || "#34d399";
      return `
        <div class="contrast-pair" id="contrastPair-${blockIdx}-${i}" style="animation-delay:${0.18 + i * 0.22}s">
          <div class="contrast-box contrast-old">
            <div class="contrast-badge">${c.frontBadge || "舊觀點 ✕"}</div>
            <div class="contrast-text">${c.frontTitle || ""}</div>
          </div>
          <div class="contrast-conn" aria-hidden="true">
            <svg class="contrast-arrow-h" viewBox="0 0 40 22">
              <line x1="2" y1="11" x2="31" y2="11" stroke="${colHex}" stroke-opacity="0.3" stroke-width="3" stroke-linecap="round"/>
              <line class="contrast-stream" x1="2" y1="11" x2="31" y2="11" stroke="${colHex}" stroke-width="2.6" stroke-linecap="round"/>
              <polygon points="29,6 38,11 29,16" fill="${colHex}"/>
            </svg>
            <svg class="contrast-arrow-v" viewBox="0 0 24 26">
              <line x1="12" y1="2" x2="12" y2="18" stroke="${colHex}" stroke-opacity="0.3" stroke-width="3" stroke-linecap="round"/>
              <line class="contrast-stream" x1="12" y1="2" x2="12" y2="18" stroke="${colHex}" stroke-width="2.6" stroke-linecap="round"/>
              <polygon points="7,16 12,24 17,16" fill="${colHex}"/>
            </svg>
          </div>
          <div class="contrast-box contrast-new ${c.backColor || "green"}">
            <div class="contrast-badge">${c.backBadge || "新視角 ✓"}</div>
            <div class="contrast-text">${c.backTitle || ""}</div>
          </div>
        </div>
      `;
    }).join("");
    return `<div class="contrast-stack ${denseCls} ${dirCls}">${html}</div>`;
  }

  // 15. svg_scene
  if (block.type === "svg_scene") {
    const capHtml = block.caption ? `<div class="svg-caption">${block.caption}</div>` : "";
    return wrapMacWindow(
      block.windowTitle || "custom_scene.svg",
      `<div class="svg-stage-box">${block.svg || ""}</div>${capHtml}`
    );
  }

  // 16. pixel_stage（8-bit 像素小劇場）
  if (block.type === "pixel_stage") {
    const badgesHtml = (block.badges || []).map((b, i) =>
      `<div class="px-badge ${b.color || "yellow"}" id="pxBadge-${blockIdx}-${i}">${b.text || ""}</div>`
    ).join("");
    const capHtml = block.caption ? `<div class="svg-caption" style="margin:0;border-radius:0;background:#111827;color:#facc15;border-top:3px solid #111827;">${block.caption}</div>` : "";
    return `
      <div class="pixel-stage-card">
        <div class="pixel-float-badges">${badgesHtml}</div>
        <svg id="pixelSvg-${blockIdx}" viewBox="0 0 360 200"></svg>
        ${capHtml}
      </div>
    `;
  }

  // 17. retro_table（粗黑框逐行清單表）
  if (block.type === "retro_table") {
    const rowsHtml = (block.rows || []).map((r, i) => `
      <div class="retro-row ${r.highlight ? "hl" : ""}" id="retroRow-${blockIdx}-${i}">
        <span>${r.label || ""}</span>
        ${r.value ? `<span class="retro-row-val ${r.status || ""}">${r.value}</span>` : ""}
      </div>
    `).join("");
    return `
      <div class="retro-table-card">
        <div class="retro-table-head">
          <span>${block.title || "分析與行動清單"}</span>
          <span>${block.badge || "CHECK"}</span>
        </div>
        <div class="retro-table-rows">${rowsHtml}</div>
      </div>
    `;
  }

  // 18. cta_comment（模擬留言輸入＋發送變已留言）
  if (block.type === "cta_comment") {
    return `
      <div class="cta-comment-box">
        <div class="cta-hint-line">${block.prompt || "在留言區輸入關鍵字，領取完整整理："}</div>
        <div class="cta-input-row">
          <div class="cta-typed" id="ctaTyped-${blockIdx}"></div>
          <div class="cta-send-btn" id="ctaBtn-${blockIdx}">${block.buttonText || "發送"}</div>
        </div>
      </div>
    `;
  }

  // 19. agenda_check（跨章節總綱進度檢核）
  if (block.type === "agenda_check") {
    const items = block.items || [];
    const activeIdx = typeof block.activeIndex === "number" ? block.activeIndex : 0;
    const doneCount = typeof block.doneCount === "number" ? block.doneCount : activeIdx;
    const html = items.map((it, i) => {
      const isDone = i < doneCount;
      const isActive = i === activeIdx;
      const cls = isDone ? "done" : (isActive ? "active" : "");
      return `
        <div class="agenda-item ${cls}" id="agendaItem-${blockIdx}-${i}">
          <div class="agenda-num">${isDone ? "✓" : (i + 1)}</div>
          <div>
            <div class="agenda-title">${it.title || ""}</div>
            ${it.answer && (isDone || isActive) ? `<div class="agenda-ans">${it.answer}</div>` : ""}
          </div>
        </div>
      `;
    }).join("");
    return `<div class="agenda-list">${html}</div>`;
  }

  // 20. evidence_card（引用證據／來源卡＋黃筆刷底線）
  if (block.type === "evidence_card") {
    let quoteHtml = block.quote || "";
    if (block.highlight) {
      quoteHtml = quoteHtml.replace(block.highlight, `<span class="brush-hl" id="evBrush-${blockIdx}">${block.highlight}</span>`);
    }
    const imgHtml = block.image ? `<img class="ev-img" src="${block.image}" alt="source" />` : "";
    return `
      <div class="evidence-card">
        <div class="ev-source">${block.source || "SOURCE"}</div>
        ${imgHtml}
        <div class="ev-quote">${quoteHtml}</div>
      </div>
    `;
  }

  return "";
}


function initPixelStage(block, blockIdx) {
  const svg = document.getElementById(`pixelSvg-${blockIdx}`);
  if (!svg) return;

  const preset = block.preset || "shake_basket";
  const skyColor = block.skyColor || (preset === "split_baskets" ? "#1e3a5f" : "#2c3545");
  const groundColor = block.groundColor || "#3f2e22";

  // 背景天空與像素城市剪影
  svg.appendChild(createSvgEl("rect", { x: 0, y: 0, width: 360, height: 200, fill: skyColor }));
  // 星星點綴
  [[30,24],[88,18],[156,30],[238,20],[310,28],[336,48]].forEach(([sx,sy]) => {
    svg.appendChild(createSvgEl("rect", { x: sx, y: sy, width: 3, height: 3, fill: "rgba(255,255,255,0.45)" }));
  });
  // 像素天際線剪影
  const blds = [[8,108,36,52],[48,92,42,68],[96,118,34,42],[226,102,44,58],[276,86,40,74],[320,114,32,46]];
  blds.forEach(([bx,by,bw,bh]) => {
    svg.appendChild(createSvgEl("rect", { x: bx, y: by, width: bw, height: bh, fill: "rgba(15,23,42,0.55)" }));
    for (let wy = by + 8; wy < by + bh - 10; wy += 12) {
      for (let wx = bx + 6; wx < bx + bw - 8; wx += 10) {
        svg.appendChild(createSvgEl("rect", { x: wx, y: wy, width: 4, height: 5, fill: "rgba(250,204,21,0.35)" }));
      }
    }
  });
  // 地板
  svg.appendChild(createSvgEl("rect", { x: 0, y: 158, width: 360, height: 42, fill: groundColor }));
  svg.appendChild(createSvgEl("rect", { x: 0, y: 158, width: 360, height: 4, fill: "#111827" }));

  function drawPixelHero(parent, x, y, mood = "normal") {
    const g = createSvgEl("g", { transform: `translate(${x},${y})` });
    // 陰影
    g.appendChild(createSvgEl("rect", { x: -12, y: 40, width: 24, height: 4, fill: "rgba(0,0,0,0.35)" }));
    // 頭與頭髮
    g.appendChild(createSvgEl("rect", { x: -10, y: 0, width: 20, height: 6, fill: "#111827" }));
    g.appendChild(createSvgEl("rect", { x: -10, y: 6, width: 20, height: 14, fill: "#fed7aa" }));
    // 眼睛
    const eyeY = mood === "shock" ? 10 : 11;
    g.appendChild(createSvgEl("rect", { x: -6, y: eyeY, width: 3, height: 3, fill: "#111827" }));
    g.appendChild(createSvgEl("rect", { x: 3, y: eyeY, width: 3, height: 3, fill: "#111827" }));
    // 嘴巴
    if (mood === "shock") g.appendChild(createSvgEl("rect", { x: -2, y: 15, width: 4, height: 4, fill: "#dc2626" }));
    else if (mood === "happy") g.appendChild(createSvgEl("rect", { x: -4, y: 15, width: 8, height: 2, fill: "#15803d" }));
    // 身體（領帶西裝／上衣）
    g.appendChild(createSvgEl("rect", { x: -11, y: 20, width: 22, height: 14, fill: "#38bdf8" }));
    g.appendChild(createSvgEl("rect", { x: -2, y: 20, width: 4, height: 10, fill: "#facc15" }));
    // 雙腳
    g.appendChild(createSvgEl("rect", { x: -8, y: 34, width: 6, height: 7, fill: "#1e293b" }));
    g.appendChild(createSvgEl("rect", { x: 2, y: 34, width: 6, height: 7, fill: "#1e293b" }));
    parent.appendChild(g);
    return g;
  }

  function drawBasket(parent, x, y, w = 68, h = 34, label = "") {
    const g = createSvgEl("g", { transform: `translate(${x},${y})` });
    g.appendChild(createSvgEl("rect", { x: -w/2, y: 0, width: w, height: h, fill: "#d97706", stroke: "#111827", "stroke-width": 3 }));
    // 編織條紋
    for (let bx = -w/2 + 12; bx < w/2 - 6; bx += 12) {
      g.appendChild(createSvgEl("rect", { x: bx, y: 3, width: 3, height: h - 6, fill: "#92400e" }));
    }
    g.appendChild(createSvgEl("rect", { x: -w/2 - 4, y: -4, width: w + 8, height: 8, fill: "#f59e0b", stroke: "#111827", "stroke-width": 2.5 }));
    if (label) {
      const t = createSvgEl("text", { x: 0, y: h + 16, "text-anchor": "middle", fill: "#fde047", "font-size": 11, "font-weight": 900 });
      t.textContent = label;
      g.appendChild(t);
    }
    parent.appendChild(g);
    return g;
  }

  function drawEgg(parent, x, y) {
    const g = createSvgEl("g", { transform: `translate(${x},${y})` });
    g.appendChild(createSvgEl("rect", { x: -6, y: -8, width: 12, height: 15, fill: "#fef9c3", stroke: "#111827", "stroke-width": 2 }));
    g.appendChild(createSvgEl("rect", { x: -3, y: -5, width: 3, height: 3, fill: "#ffffff" }));
    parent.appendChild(g);
    return g;
  }

  // 顯示浮動狀態標籤
  (block.badges || []).forEach((b, i) => {
    activeTimeouts.push(setTimeout(() => {
      const el = document.getElementById(`pxBadge-${blockIdx}-${i}`);
      if (el) el.classList.add("show");
    }, b.delayMs ?? (500 + i * 750)));
  });

  if (preset === "shake_basket") {
    const hero = drawPixelHero(svg, 94, 118, "shock");
    const basketWrap = createSvgEl("g", { transform: "translate(216, 126)" });
    svg.appendChild(basketWrap);
    drawBasket(basketWrap, 0, 0, 86, 34, block.basketLabel || "單一路徑");
    const eggs = [-24, -8, 8, 24, 0].map((ex, i) => drawEgg(basketWrap, ex, i === 4 ? -16 : -8));
    const fallingEgg = drawEgg(svg, 246, 112);
    fallingEgg.setAttribute("opacity", "0");

    let t0 = null;
    function animShake(ts) {
      if (!document.body.contains(svg)) return;
      if (!t0) t0 = ts;
      const s = (ts - t0) / 1000;
      const intensity = s > 1.0 ? 9 : 2.5;
      const rot = Math.sin(s * 18) * intensity;
      const dx = Math.sin(s * 24) * (intensity * 0.45);
      basketWrap.setAttribute("transform", `translate(${(216 + dx).toFixed(1)}, 126) rotate(${rot.toFixed(1)})`);
      hero.setAttribute("transform", `translate(94, ${(118 - Math.abs(Math.sin(s * 8)) * 4).toFixed(1)})`);

      if (s > 1.8) {
        const dropT = Math.min(1, (s - 1.8) / 0.75);
        const fx = 246 + dropT * 42;
        const fy = 112 + dropT * dropT * 46;
        fallingEgg.setAttribute("opacity", "1");
        fallingEgg.setAttribute("transform", `translate(${fx.toFixed(1)},${fy.toFixed(1)}) rotate(${(dropT * 110).toFixed(0)})`);
      }
      activeBlockRafs.push(requestAnimationFrame(animShake));
    }
    activeBlockRafs.push(requestAnimationFrame(animShake));
  }

  if (preset === "split_baskets") {
    const hero = drawPixelHero(svg, 54, 118, "happy");
    const labels = block.basketLabels || ["路線 A", "路線 B", "路線 C"];
    const xs = [138, 224, 310];
    xs.forEach((bx, i) => drawBasket(svg, bx, 126, 62, 30, labels[i] || ""));
    const fallingEggs = xs.map((bx, i) => ({
      el: drawEgg(svg, bx, 44),
      targetX: bx,
      delay: 0.35 + i * 0.45
    }));

    let t0 = null;
    function animSplit(ts) {
      if (!document.body.contains(svg)) return;
      if (!t0) t0 = ts;
      const s = (ts - t0) / 1000;
      hero.setAttribute("transform", `translate(54, ${(118 - Math.abs(Math.sin(s * 5)) * 5).toFixed(1)})`);
      fallingEggs.forEach(fe => {
        const lt = Math.max(0, Math.min(1, (s - fe.delay) / 0.7));
        const ease = 1 - Math.pow(1 - lt, 3);
        const cy = 38 + ease * 82;
        fe.el.setAttribute("transform", `translate(${fe.targetX},${cy.toFixed(1)})`);
      });
      activeBlockRafs.push(requestAnimationFrame(animSplit));
    }
    activeBlockRafs.push(requestAnimationFrame(animSplit));
  }

  if (preset === "single_pillar") {
    const hero = drawPixelHero(svg, 84, 118, "normal");
    const pillarG = createSvgEl("g", { transform: "translate(232, 62)" });
    svg.appendChild(pillarG);
    pillarG.appendChild(createSvgEl("rect", { x: -46, y: 0, width: 92, height: 96, fill: "#475569", stroke: "#111827", "stroke-width": 3 }));
    const pTxt = createSvgEl("text", { x: 0, y: 34, "text-anchor": "middle", fill: "#facc15", "font-size": 12, "font-weight": 900 });
    pTxt.textContent = block.pillarLabel || "單一依賴";
    pillarG.appendChild(pTxt);
    // 裂縫線
    const crack = createSvgEl("path", { d: "M 0 42 L -10 62 L 8 74 L -6 94", stroke: "#ef4444", "stroke-width": 4, fill: "none", opacity: 0 });
    pillarG.appendChild(crack);

    let t0 = null;
    function animPillar(ts) {
      if (!document.body.contains(svg)) return;
      if (!t0) t0 = ts;
      const s = (ts - t0) / 1000;
      const walkX = Math.min(148, 66 + s * 36);
      hero.setAttribute("transform", `translate(${walkX.toFixed(1)}, ${(118 - Math.abs(Math.sin(s * 9)) * 3).toFixed(1)})`);
      if (s > 1.7) {
        crack.setAttribute("opacity", "1");
        const sway = Math.sin(s * 22) * 3.5;
        pillarG.setAttribute("transform", `translate(${(232 + sway).toFixed(1)}, 62)`);
      }
      activeBlockRafs.push(requestAnimationFrame(animPillar));
    }
    activeBlockRafs.push(requestAnimationFrame(animPillar));
  }

  if (preset === "maze_walk") {
    // 像素角色遇路障改走上方高架橋
    svg.appendChild(createSvgEl("rect", { x: 168, y: 122, width: 22, height: 36, fill: "#ef4444", stroke: "#111827", "stroke-width": 3 }));
    const wallT = createSvgEl("text", { x: 179, y: 114, "text-anchor": "middle", fill: "#fca5a5", "font-size": 11, "font-weight": 900 });
    wallT.textContent = block.wallLabel || "路障";
    svg.appendChild(wallT);
    // 備用高架橋
    svg.appendChild(createSvgEl("path", { d: "M 92 156 Q 179 68 278 156", fill: "none", stroke: "#34d399", "stroke-width": 5, "stroke-dasharray": "8 4" }));
    const hero = drawPixelHero(svg, 46, 118, "happy");
    let t0 = null;
    function animMaze(ts) {
      if (!document.body.contains(svg)) return;
      if (!t0) t0 = ts;
      const s = (ts - t0) / 1000;
      const p = Math.min(1, s / 3.2);
      let hx = 46 + p * 264;
      let hy = 118;
      if (p > 0.2 && p < 0.85) {
        const arcP = (p - 0.2) / 0.65;
        hy = 118 - Math.sin(arcP * Math.PI) * 52;
      }
      hero.setAttribute("transform", `translate(${hx.toFixed(1)},${hy.toFixed(1)})`);
      activeBlockRafs.push(requestAnimationFrame(animMaze));
    }
    activeBlockRafs.push(requestAnimationFrame(animMaze));
  }
}

function initRetroTable(block, blockIdx) {
  const rows = block.rows || [];
  rows.forEach((_, i) => {
    activeTimeouts.push(setTimeout(() => {
      const el = document.getElementById(`retroRow-${blockIdx}-${i}`);
      if (el) el.classList.add("show");
    }, 350 + i * (block.stepMs || 480)));
  });
}

function initCtaComment(block, blockIdx) {
  const typedEl = document.getElementById(`ctaTyped-${blockIdx}`);
  const btnEl = document.getElementById(`ctaBtn-${blockIdx}`);
  if (!typedEl || !btnEl) return;
  const kw = block.keyword || "領取";
  let i = 0;
  activeTimeouts.push(setTimeout(() => {
    const iv = setInterval(() => {
      if (!document.body.contains(typedEl)) { clearInterval(iv); return; }
      if (i < kw.length) {
        typedEl.textContent += kw[i++];
      } else {
        clearInterval(iv);
        activeTimeouts.push(setTimeout(() => {
          btnEl.classList.add("sent");
          btnEl.textContent = block.sentText || "✓ 已留言";
        }, 450));
      }
    }, 120);
    activeIntervals.push(iv);
  }, 700));
}

/* ================= 原有進階 SVG 驅動引擎（自動適配深／淺底） ================= */
function initEnergySplit(block, blockIdx) {
  const svg = document.getElementById(`energySvg-${blockIdx}`);
  if (!svg) return;
  const capEl = document.getElementById(`energyCap-${blockIdx}`);
  const light = isLightStage();

  const leftColor = block.leftColor || (light ? "#dc2626" : "#fb7185");
  const rightColor = block.rightColor || (light ? "#0284c7" : "#38bdf8");
  const startRatio = block.startRatio ?? 0.84;
  const endRatio = block.endRatio ?? startRatio;
  const totalW = 496, gap = 8;

  const defs = createSvgEl("defs");
  const gradL = createSvgEl("linearGradient", { id: `gradL-${blockIdx}`, x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
  gradL.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": leftColor, "stop-opacity": light ? "0.24" : "0.42" }));
  gradL.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": leftColor, "stop-opacity": light ? "0.1" : "0.16" }));
  const gradR = createSvgEl("linearGradient", { id: `gradR-${blockIdx}`, x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
  gradR.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": rightColor, "stop-opacity": light ? "0.12" : "0.18" }));
  gradR.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": rightColor, "stop-opacity": light ? "0.26" : "0.42" }));

  const clipL = createSvgEl("clipPath", { id: `clipL-${blockIdx}` });
  const clipLRect = createSvgEl("rect", { x: 12, y: 38, width: 200, height: 146, rx: 12 });
  clipL.appendChild(clipLRect);
  const clipR = createSvgEl("clipPath", { id: `clipR-${blockIdx}` });
  const clipRRect = createSvgEl("rect", { x: 220, y: 38, width: 200, height: 146, rx: 12 });
  clipR.appendChild(clipRRect);

  defs.appendChild(gradL); defs.appendChild(gradR); defs.appendChild(clipL); defs.appendChild(clipR);
  svg.appendChild(defs);

  const lblL = createSvgEl("text", { x: 14, y: 24, fill: leftColor, "font-size": 12.5, "font-weight": 800 });
  lblL.textContent = block.leftLabel || "左側能量";
  const lblR = createSvgEl("text", { x: 506, y: 24, "text-anchor": "end", fill: rightColor, "font-size": 12.5, "font-weight": 800 });
  lblR.textContent = block.rightLabel || "右側能量";
  svg.appendChild(lblL); svg.appendChild(lblR);

  let pulseDot = null;
  if (block.showPulse) {
    pulseDot = createSvgEl("circle", { cx: 260, cy: 19, r: 4.5, fill: "#f59e0b" });
    svg.appendChild(pulseDot);
  }

  svg.appendChild(createSvgEl("rect", {
    x: 10, y: 36, width: 500, height: 150, rx: 14,
    fill: light ? "#f8f5ee" : "#090d16",
    stroke: light ? "#d6d1c4" : "rgba(255,255,255,0.16)", "stroke-width": 1.5
  }));
  const barL = createSvgEl("rect", { x: 12, y: 38, width: 200, height: 146, rx: 12, fill: `url(#gradL-${blockIdx})` });
  const barR = createSvgEl("rect", { x: 220, y: 38, width: 200, height: 146, rx: 12, fill: `url(#gradR-${blockIdx})` });
  svg.appendChild(barL); svg.appendChild(barR);

  const groupL = createSvgEl("g", { "clip-path": `url(#clipL-${blockIdx})` });
  const groupR = createSvgEl("g", { "clip-path": `url(#clipR-${blockIdx})` });
  svg.appendChild(groupL); svg.appendChild(groupR);

  function makeBubbles(texts, container, strokeColor, fillColor, textColor) {
    const list = texts || [];
    const wideCoords = [{ rx: 0.27, ry: 0.28 }, { rx: 0.72, ry: 0.30 }, { rx: 0.30, ry: 0.72 }, { rx: 0.71, ry: 0.70 }, { rx: 0.50, ry: 0.50 }];
    return list.map((txt, i) => {
      const c = wideCoords[i % wideCoords.length];
      const bw = Math.max(60, txt.length * 13 + 22);
      const g = createSvgEl("g");
      g.appendChild(createSvgEl("rect", { x: -bw / 2, y: -15, width: bw, height: 30, rx: 15, fill: fillColor, stroke: strokeColor, "stroke-width": 1.5 }));
      const t = createSvgEl("text", { y: 4.5, "text-anchor": "middle", fill: textColor, "font-size": 12.5, "font-weight": 800 });
      t.textContent = txt;
      g.appendChild(t);
      container.appendChild(g);
      return { el: g, wideRx: c.rx, wideRy: c.ry, narrowRy: (i + 1) / (list.length + 1), phase: i * 1.35, speed: 1.5 + (i % 3) * 0.3 };
    });
  }

  const bubblesL = makeBubbles(block.leftBubbles, groupL, leftColor, light ? "#fef2f2" : "rgba(127,29,29,0.78)", light ? "#991b1b" : "#f8fafc");
  const bubblesR = makeBubbles(block.rightBubbles, groupR, rightColor, light ? "#eff6ff" : "rgba(12,74,110,0.82)", light ? "#075985" : "#f8fafc");

  let curRatio = startRatio, targetRatio = startRatio;
  if (endRatio !== startRatio) {
    activeTimeouts.push(setTimeout(() => {
      targetRatio = endRatio;
      if (capEl && block.endCaption) { capEl.textContent = block.endCaption; capEl.style.color = light ? "#059669" : "#34d399"; }
    }, block.transitionDelayMs || 1600));
  }

  let t0 = null;
  function animate(ts) {
    if (!document.body.contains(svg)) return;
    if (!t0) t0 = ts;
    const sec = (ts - t0) / 1000;
    curRatio += (targetRatio - curRatio) * 0.065;

    const wL = Math.max(26, (totalW - gap) * curRatio);
    const wR = Math.max(26, totalW - gap - wL);
    const xR = 12 + wL + gap;

    barL.setAttribute("width", wL.toFixed(1)); clipLRect.setAttribute("width", wL.toFixed(1));
    barR.setAttribute("x", xR.toFixed(1)); barR.setAttribute("width", wR.toFixed(1));
    clipRRect.setAttribute("x", xR.toFixed(1)); clipRRect.setAttribute("width", wR.toFixed(1));
    if (pulseDot) pulseDot.setAttribute("r", (3.8 + Math.abs(Math.sin(sec * 5)) * 2.4).toFixed(2));

    const narrowL = wL < 145, narrowR = wR < 145;
    bubblesL.forEach(b => {
      const amp = narrowL ? 2 : 5;
      const bx = 12 + wL * (narrowL ? 0.5 : b.wideRx) + Math.sin(sec * b.speed + b.phase) * amp;
      const by = 38 + 146 * (narrowL ? b.narrowRy : b.wideRy) + Math.cos(sec * b.speed * 0.9 + b.phase) * (amp * 0.8);
      b.el.setAttribute("transform", `translate(${bx.toFixed(1)},${by.toFixed(1)})`);
    });
    bubblesR.forEach(b => {
      const amp = narrowR ? 2 : 5;
      const bx = xR + wR * (narrowR ? 0.5 : b.wideRx) + Math.sin(sec * b.speed + b.phase + 1) * amp;
      const by = 38 + 146 * (narrowR ? b.narrowRy : b.wideRy) + Math.cos(sec * b.speed * 0.9 + b.phase) * (amp * 0.8);
      b.el.setAttribute("transform", `translate(${bx.toFixed(1)},${by.toFixed(1)})`);
    });
    activeBlockRafs.push(requestAnimationFrame(animate));
  }
  activeBlockRafs.push(requestAnimationFrame(animate));
}

function initDotDilution(block, blockIdx) {
  const svg = document.getElementById(`diluteSvg-${blockIdx}`);
  const cap = document.getElementById(`diluteCap-${blockIdx}`);
  if (!svg) return;
  const light = isLightStage();

  const total = Math.min(200, Math.max(20, block.totalDots || 160));
  const errColor = block.errorColor || (light ? "#dc2626" : "#fb7185");
  const normColor = block.normalColor || (light ? "#0284c7" : "#38bdf8");

  const bigGroup = createSvgEl("g");
  bigGroup.appendChild(createSvgEl("circle", { cx: 260, cy: 95, r: 58, fill: errColor, opacity: 0.92, stroke: "#fecdd3", "stroke-width": 3 }));
  const bigTxt = createSvgEl("text", { x: 260, y: 101, "text-anchor": "middle", fill: "#ffffff", "font-size": 16, "font-weight": 900 });
  bigTxt.textContent = block.bigText || "1 次失誤";
  bigGroup.appendChild(bigTxt); svg.appendChild(bigGroup);

  const gridGroup = createSvgEl("g", { opacity: 0 });
  svg.appendChild(gridGroup);

  const cols = 20, rows = Math.ceil(total / cols);
  const stepX = 480 / cols, stepY = 156 / Math.max(1, rows);
  const radius = Math.max(3.2, Math.min(8.5, Math.min(stepX, stepY) * 0.34));

  const dotEls = [];
  let errHalo = null;
  for (let i = 0; i < total; i++) {
    const cx = 20 + stepX / 2 + (i % cols) * stepX;
    const cy = 18 + stepY / 2 + Math.floor(i / cols) * stepY;
    if (i === 0) {
      errHalo = createSvgEl("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: (radius + 5).toFixed(1), fill: "none", stroke: errColor, "stroke-width": 1.6, opacity: 0 });
      gridGroup.appendChild(errHalo);
    }
    const c = createSvgEl("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: (i === 0 ? Math.max(radius + 1, 5) : radius).toFixed(1), fill: i === 0 ? errColor : normColor, opacity: 0 });
    gridGroup.appendChild(c); dotEls.push(c);
  }

  activeTimeouts.push(setTimeout(() => {
    if (!document.body.contains(svg)) return;
    bigGroup.style.transition = "opacity 0.45s ease, transform 0.45s ease";
    bigGroup.style.transformOrigin = "260px 95px";
    bigGroup.style.opacity = "0"; bigGroup.style.transform = "scale(0.18)";
    gridGroup.setAttribute("opacity", "1");

    let shown = 0;
    const batch = Math.max(5, Math.ceil(total / 24));
    const iv = setInterval(() => {
      if (!document.body.contains(svg)) { clearInterval(iv); return; }
      for (let k = 0; k < batch && shown < total; k++, shown++) dotEls[shown].setAttribute("opacity", shown === 0 ? "1" : "0.82");
      if (shown >= total) {
        clearInterval(iv);
        if (cap && block.endLabel) { cap.textContent = block.endLabel; cap.style.color = light ? "#059669" : "#34d399"; }
        if (errHalo) {
          let t0 = null;
          function pulseErr(ts) {
            if (!document.body.contains(svg)) return;
            if (!t0) t0 = ts;
            const s = (ts - t0) / 1000;
            errHalo.setAttribute("r", (radius + 3 + Math.abs(Math.sin(s * 3.5)) * 4).toFixed(1));
            errHalo.setAttribute("opacity", (0.25 + Math.abs(Math.sin(s * 3.5)) * 0.65).toFixed(2));
            activeBlockRafs.push(requestAnimationFrame(pulseErr));
          }
          activeBlockRafs.push(requestAnimationFrame(pulseErr));
        }
      }
    }, 38);
    activeIntervals.push(iv);
  }, block.delayMs || 1400));
}

function initFlowSteps(block, blockIdx) {
  const nodes = block.nodes || [];
  const stepMs = block.stepIntervalMs || 1200;
  const colorMap = { bad: "#fb7185", good: "#34d399", warn: "#fbbf24", info: "#38bdf8" };
  nodes.forEach((n, i) => {
    if (i > 0) {
      activeTimeouts.push(setTimeout(() => {
        const arrEl = document.getElementById(`flowArrow-${blockIdx}-${i - 1}`);
        const headEl = document.getElementById(`flowHead-${blockIdx}-${i - 1}`);
        if (arrEl) arrEl.classList.add("lit");
        if (headEl) headEl.setAttribute("fill", colorMap[nodes[i - 1].status] || "#38bdf8");
      }, Math.max(150, 350 + i * stepMs - 280)));
    }
    activeTimeouts.push(setTimeout(() => {
      const nodeEl = document.getElementById(`flowNode-${blockIdx}-${i}`);
      if (nodeEl) nodeEl.classList.add("lit");
    }, 350 + i * stepMs));

    if (n.mark) {
      activeTimeouts.push(setTimeout(() => {
        const m = document.getElementById(`flowMark-${blockIdx}-${i}`);
        if (m) m.classList.add("active");
      }, n.markDelayMs || (900 + i * stepMs)));
    }
  });
}

function initPathRace(block, blockIdx) {
  const svg = document.getElementById(`pathSvg-${blockIdx}`);
  if (!svg) return;
  const light = isLightStage();
  const lanes = block.lanes || [];
  const rowH = 150 / Math.max(1, lanes.length);
  const runners = [];

  lanes.forEach((lane, i) => {
    const y = 26 + i * rowH + rowH * 0.45;
    const lbl = createSvgEl("text", { x: 14, y: y - 16, fill: light ? "#3f3f46" : "#cbd5e1", "font-size": 12.5, "font-weight": 800 });
    lbl.textContent = lane.label || "";
    svg.appendChild(lbl);

    const d = i % 2 === 0 ? `M 20 ${y} Q 180 ${y - 16} 300 ${y} T 480 ${y}` : `M 20 ${y} Q 180 ${y + 16} 300 ${y} T 480 ${y}`;
    svg.appendChild(createSvgEl("path", { d, fill: "none", stroke: light ? "rgba(24,24,27,0.12)" : "rgba(255,255,255,0.14)", "stroke-width": 4, "stroke-linecap": "round" }));

    const activeTrack = createSvgEl("path", { d, fill: "none", stroke: lane.color || "#38bdf8", "stroke-width": 4, "stroke-linecap": "round" });
    svg.appendChild(activeTrack);
    const len = activeTrack.getTotalLength();
    activeTrack.setAttribute("stroke-dasharray", len);
    activeTrack.setAttribute("stroke-dashoffset", len);

    const rawStop = lane.stopAt ?? (lane.mode === "deadend" ? 0.6 : 1.0);
    const stopAt = rawStop > 1 ? Math.min(1, rawStop / 100) : Math.max(0, rawStop);
    let wallSpark = null;
    if (lane.mode === "deadend") {
      const wallPt = activeTrack.getPointAtLength(len * stopAt);
      svg.appendChild(createSvgEl("line", { x1: wallPt.x + 8, y1: wallPt.y - 11, x2: wallPt.x + 8, y2: wallPt.y + 11, stroke: "#ef4444", "stroke-width": 3, "stroke-linecap": "round" }));
      wallSpark = createSvgEl("circle", { cx: wallPt.x + 4, cy: wallPt.y, r: 6, fill: "none", stroke: "#ef4444", "stroke-width": 2, opacity: 0 });
      svg.appendChild(wallSpark);
    }

    const halo = createSvgEl("circle", { r: 12, fill: lane.color || "#38bdf8", opacity: 0.25 });
    const dot = createSvgEl("circle", { r: 6.5, fill: lane.color || "#38bdf8", stroke: "#ffffff", "stroke-width": 2 });
    svg.appendChild(halo); svg.appendChild(dot);

    const loopOrb = createSvgEl("circle", { r: 4.5, fill: "#ffffff", stroke: lane.color || "#34d399", "stroke-width": 2, opacity: 0 });
    svg.appendChild(loopOrb);

    const badge = createSvgEl("text", { x: 504, y: y + 4, "text-anchor": "end", fill: lane.color || "#38bdf8", "font-size": 12.5, "font-weight": 900, opacity: 0 });
    badge.textContent = lane.badge || "";
    svg.appendChild(badge);

    runners.push({
      path: activeTrack, dot, halo, loopOrb, wallSpark, badge, len, stopAt,
      mode: lane.mode || "reach",
      speed: lane.mode === "slow" ? 0.22 : 0.42,
      progress: 0,
      doneSec: null
    });
  });

  let lastT = null;
  let elapsedSec = 0;
  function animate(ts) {
    if (!document.body.contains(svg)) return;
    if (!lastT) lastT = ts;
    const dt = Math.min(0.05, (ts - lastT) / 1000);
    lastT = ts;
    elapsedSec += dt;

    runners.forEach(r => {
      if (r.progress < r.stopAt) {
        r.progress = Math.min(r.stopAt, r.progress + dt * r.speed);
        const pt = r.path.getPointAtLength(r.len * r.progress);
        r.dot.setAttribute("cx", pt.x.toFixed(1)); r.dot.setAttribute("cy", pt.y.toFixed(1));
        r.halo.setAttribute("cx", pt.x.toFixed(1)); r.halo.setAttribute("cy", pt.y.toFixed(1));
        r.path.setAttribute("stroke-dashoffset", (r.len * (1 - r.progress)).toFixed(1));
      } else {
        if (r.doneSec === null) r.doneSec = elapsedSec;
        r.badge.setAttribute("opacity", "1");
        const localT = elapsedSec - r.doneSec;

        if (r.mode === "deadend") {
          const bumpP = (localT % 1.4) / 1.4;
          const recoil = bumpP < 0.22 ? Math.sin((bumpP / 0.22) * Math.PI) * 0.032 : 0;
          const pt = r.path.getPointAtLength(r.len * Math.max(0.05, r.stopAt - recoil));
          r.dot.setAttribute("cx", pt.x.toFixed(1)); r.dot.setAttribute("cy", pt.y.toFixed(1));
          r.halo.setAttribute("cx", pt.x.toFixed(1)); r.halo.setAttribute("cy", pt.y.toFixed(1));
          if (r.wallSpark) {
            if (bumpP < 0.4) {
              const u = bumpP / 0.4;
              r.wallSpark.setAttribute("r", (6 + u * 12).toFixed(1));
              r.wallSpark.setAttribute("opacity", ((1 - u) * 0.85).toFixed(2));
            } else {
              r.wallSpark.setAttribute("opacity", "0");
            }
          }
        } else {
          const lp = (localT % 2.0) / 2.0;
          const lpt = r.path.getPointAtLength(r.len * lp);
          const lOp = lp < 0.08 ? lp / 0.08 : (lp > 0.9 ? (1 - lp) / 0.1 : 1);
          r.loopOrb.setAttribute("cx", lpt.x.toFixed(1));
          r.loopOrb.setAttribute("cy", lpt.y.toFixed(1));
          r.loopOrb.setAttribute("opacity", lOp.toFixed(2));
          r.halo.setAttribute("r", (11 + Math.sin(localT * 4) * 3).toFixed(1));
        }
      }
    });
    activeBlockRafs.push(requestAnimationFrame(animate));
  }
  activeBlockRafs.push(requestAnimationFrame(animate));
}

function initRingGauge(block, blockIdx) {
  const rings = block.rings || [];
  const circ = 263.9;
  rings.forEach((r, i) => {
    const arc = document.getElementById(`ringArc-${blockIdx}-${i}`);
    const txt = document.getElementById(`ringTxt-${blockIdx}-${i}`);
    const target = Math.max(0, Math.min(100, Number(r.value) || 0));
    const unit = r.unit ?? "%";
    activeTimeouts.push(setTimeout(() => {
      if (arc) arc.setAttribute("stroke-dashoffset", (circ * (1 - target / 100)).toFixed(1));
      let cur = 0;
      const step = Math.max(1, Math.ceil(target / 22));
      const iv = setInterval(() => {
        if (!txt || !document.body.contains(txt)) { clearInterval(iv); return; }
        cur += step;
        if (cur >= target) { cur = target; clearInterval(iv); }
        txt.textContent = cur + unit;
      }, 35);
      activeIntervals.push(iv);
    }, 280 + i * 200));
  });
}

function initQuadrantMatrix(block, blockIdx) {
  const svg = document.getElementById(`quadSvg-${blockIdx}`);
  if (!svg) return;
  const light = isLightStage();

  const axisTextCol = light ? "#52525b" : "#94a3b8";
  const axisLineCol = light ? "rgba(24,24,27,0.18)" : "rgba(255,255,255,0.18)";
  const cellFillBase = light ? "#faf8f5" : "rgba(255,255,255,0.04)";
  const cellStrokeBase = light ? "#e2ddd3" : "rgba(255,255,255,0.12)";
  const subTextCol = light ? "#52525b" : "#cbd5e1";

  const xLbl = createSvgEl("text", { x: 274, y: 214, "text-anchor": "middle", fill: axisTextCol, "font-size": 11.5, "font-weight": 700 });
  xLbl.textContent = block.xLabel || "橫軸維度 →";
  svg.appendChild(xLbl);

  const yLbl = createSvgEl("text", { x: 14, y: 102, "text-anchor": "middle", fill: axisTextCol, "font-size": 11.5, "font-weight": 700, transform: "rotate(-90 14 102)" });
  yLbl.textContent = block.yLabel || "縱軸維度 →";
  svg.appendChild(yLbl);

  svg.appendChild(createSvgEl("line", { x1: 274, y1: 12, x2: 274, y2: 194, stroke: axisLineCol, "stroke-width": 1.5, "stroke-dasharray": "4 4" }));
  svg.appendChild(createSvgEl("line", { x1: 36, y1: 103, x2: 512, y2: 103, stroke: axisLineCol, "stroke-width": 1.5, "stroke-dasharray": "4 4" }));

  const coords = {
    tl: { x: 42, y: 14, cx: 152, cy: 56 },
    tr: { x: 284, y: 14, cx: 394, cy: 56 },
    bl: { x: 42, y: 110, cx: 152, cy: 152 },
    br: { x: 284, y: 110, cx: 394, cy: 152 }
  };
  const posOrder = ["tl", "tr", "bl", "br"];

  const rawItems = block.quadrants || (block.cells || []).map((c, i) => ({
    pos: posOrder[i] || "tl",
    title: c.badge ? `${c.badge} ${c.title || ""}` : (c.title || ""),
    sub: c.sub || "",
    color: c.color || "#38bdf8",
    highlight: c.highlight
  }));

  let highlightPos = block.highlightPos;
  const cellMap = {};
  rawItems.slice(0, 4).forEach((q, idx) => {
    const pos = q.pos || posOrder[idx] || "tl";
    if (!highlightPos && q.highlight) highlightPos = pos;
    const c = coords[pos] || coords.tl;
    const col = q.color || "#38bdf8";
    const g = createSvgEl("g", { opacity: 0.15, style: "transition: opacity 0.45s ease;" });
    const rect = createSvgEl("rect", {
      x: c.x, y: c.y, width: 222, height: 84, rx: 12,
      fill: cellFillBase, stroke: cellStrokeBase, "stroke-width": 1.5,
      style: "transition: all 0.45s ease;"
    });
    const t1 = createSvgEl("text", { x: c.cx, y: c.y + 36, "text-anchor": "middle", fill: col, "font-size": 15, "font-weight": 900 });
    t1.textContent = q.title || "";
    const t2 = createSvgEl("text", { x: c.cx, y: c.y + 60, "text-anchor": "middle", fill: subTextCol, "font-size": 12, "font-weight": 600 });
    t2.textContent = q.sub || "";
    g.appendChild(rect); g.appendChild(t1); g.appendChild(t2);
    svg.appendChild(g);
    cellMap[pos] = { g, rect, col, c };
    activeTimeouts.push(setTimeout(() => { g.setAttribute("opacity", "0.84"); }, 220 + idx * 240));
  });

  function focusCell(pos) {
    Object.entries(cellMap).forEach(([k, item]) => {
      const isTarget = k === pos;
      item.g.setAttribute("opacity", isTarget ? "1" : "0.34");
      item.rect.setAttribute("stroke", isTarget ? item.col : cellStrokeBase);
      item.rect.setAttribute("stroke-width", isTarget ? "2.6" : "1.2");
      item.rect.setAttribute("fill", isTarget ? `${item.col}${light ? "18" : "26"}` : cellFillBase);
    });
  }

  if (highlightPos && cellMap[highlightPos]) {
    activeTimeouts.push(setTimeout(() => focusCell(highlightPos), 1300));
  }
  if (highlightPos && block.shiftToPos && cellMap[highlightPos] && cellMap[block.shiftToPos]) {
    activeTimeouts.push(setTimeout(() => {
      const from = cellMap[highlightPos].c;
      const to = cellMap[block.shiftToPos].c;
      const toCol = cellMap[block.shiftToPos].col;
      const arrowPath = createSvgEl("path", {
        d: `M ${from.cx} ${from.cy} Q 274 103 ${to.cx} ${to.cy}`,
        fill: "none", stroke: toCol, "stroke-width": 3, "stroke-linecap": "round"
      });
      svg.appendChild(arrowPath);
      const len = arrowPath.getTotalLength();
      arrowPath.setAttribute("stroke-dasharray", len);
      arrowPath.setAttribute("stroke-dashoffset", len);
      requestAnimationFrame(() => {
        arrowPath.style.transition = "stroke-dashoffset 0.7s ease";
        arrowPath.setAttribute("stroke-dashoffset", "0");
      });
      activeTimeouts.push(setTimeout(() => {
        svg.appendChild(createSvgEl("circle", { cx: to.cx, cy: to.cy, r: 6, fill: toCol, stroke: "#fff", "stroke-width": 2 }));
        focusCell(block.shiftToPos);
      }, 600));
    }, 2600));
  }
}

function initNetworkGraph(block, blockIdx) {
  const svg = document.getElementById(`netSvg-${blockIdx}`);
  if (!svg) return;
  const capEl = document.getElementById(`netCap-${blockIdx}`);
  const light = isLightStage();

  const cx = 260, cy = 108, R = 74;
  const centerText = block.centerLabel || (block.center && block.center.label) || "核心";
  const centerColor = (block.center && block.center.color) || (light ? "#0284c7" : "#38bdf8");
  const nodes = (block.nodes || block.satellites || []).slice(0, 6);
  const count = Math.max(1, nodes.length);

  const pts = nodes.map((n, i) => {
    const ang = (-Math.PI / 2) + (i * 2 * Math.PI) / count;
    const label = n.label || "";
    const bw = Math.max(60, label.length * 13 + 20);
    const rawX = cx + Math.cos(ang) * (R * 1.72);
    const rawY = cy + Math.sin(ang) * R;
    const x = Math.max(bw / 2 + 8, Math.min(520 - bw / 2 - 8, rawX));
    const y = Math.max(20, Math.min(195, rawY));
    return { x, y, bw, label, color: n.color || "#38bdf8" };
  });

  const edgeGroup = createSvgEl("g");
  const nodeGroup = createSvgEl("g");
  svg.appendChild(edgeGroup);
  svg.appendChild(nodeGroup);

  const useCross = block.crossLinks !== false || block.ringLinks === true;
  const ringEdges = [];
  if (useCross && pts.length >= 3) {
    pts.forEach((p, i) => {
      const next = pts[(i + 1) % pts.length];
      const line = createSvgEl("line", {
        x1: p.x.toFixed(1), y1: p.y.toFixed(1), x2: next.x.toFixed(1), y2: next.y.toFixed(1),
        stroke: light ? "rgba(100,116,139,0.35)" : "rgba(148,163,184,0.32)", "stroke-width": 1.8,
        "stroke-dasharray": "260", "stroke-dashoffset": "260",
        style: "transition: stroke-dashoffset 0.7s ease, stroke 0.4s ease, stroke-width 0.4s ease;"
      });
      edgeGroup.appendChild(line);
      ringEdges.push(line);
    });
  }

  const spokeEdges = pts.map(p => {
    const line = createSvgEl("line", {
      x1: cx, y1: cy, x2: p.x.toFixed(1), y2: p.y.toFixed(1),
      stroke: p.color, "stroke-width": 2.2, opacity: 0.78, "stroke-dasharray": "260", "stroke-dashoffset": "260",
      style: "transition: stroke-dashoffset 0.6s ease, stroke 0.4s ease;"
    });
    edgeGroup.appendChild(line);
    return line;
  });

  const halo = createSvgEl("circle", { cx, cy, r: 34, fill: centerColor, opacity: 0.16 });
  nodeGroup.appendChild(halo);
  const centerW = Math.max(72, centerText.length * 14 + 24);
  const centerG = createSvgEl("g", { transform: `translate(${cx},${cy})` });
  centerG.appendChild(createSvgEl("rect", {
    x: -centerW / 2, y: -20, width: centerW, height: 40, rx: 20,
    fill: light ? "#18181b" : "#1e293b", stroke: centerColor, "stroke-width": 2.4
  }));
  const centerT = createSvgEl("text", { y: 5, "text-anchor": "middle", fill: "#ffffff", "font-size": 13.5, "font-weight": 900 });
  centerT.textContent = centerText;
  centerG.appendChild(centerT);
  nodeGroup.appendChild(centerG);

  const nodeEls = pts.map(p => {
    const g = createSvgEl("g", { transform: `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`, opacity: 0, style: "transition: opacity 0.4s ease;" });
    g.appendChild(createSvgEl("rect", {
      x: -p.bw / 2, y: -14, width: p.bw, height: 28, rx: 14,
      fill: light ? "#ffffff" : "#0f172a", stroke: p.color, "stroke-width": 1.8
    }));
    const t = createSvgEl("text", { y: 4.5, "text-anchor": "middle", fill: light ? "#18181b" : "#f8fafc", "font-size": 12, "font-weight": 800 });
    t.textContent = p.label;
    g.appendChild(t);
    nodeGroup.appendChild(g);
    return g;
  });

  spokeEdges.forEach((line, i) => {
    activeTimeouts.push(setTimeout(() => {
      line.setAttribute("stroke-dashoffset", "0");
      nodeEls[i].setAttribute("opacity", "1");
    }, 280 + i * 220));
  });

  activeTimeouts.push(setTimeout(() => {
    ringEdges.forEach(line => line.setAttribute("stroke-dashoffset", "0"));
  }, 420 + spokeEdges.length * 220));

  if (typeof block.faultIndex === "number" && spokeEdges[block.faultIndex]) {
    const fi = block.faultIndex;
    activeTimeouts.push(setTimeout(() => {
      const broken = spokeEdges[fi];
      broken.setAttribute("stroke", "#ef4444");
      broken.setAttribute("stroke-dasharray", "5 5");
      const mx = (cx + pts[fi].x) / 2, my = (cy + pts[fi].y) / 2;
      const errMark = createSvgEl("text", { x: mx, y: my + 5, "text-anchor": "middle", fill: "#ef4444", "font-size": 17, "font-weight": 900 });
      errMark.textContent = "✕";
      nodeGroup.appendChild(errMark);

      const prevIdx = (fi - 1 + pts.length) % pts.length;
      if (spokeEdges[prevIdx]) { spokeEdges[prevIdx].setAttribute("stroke", "#10b981"); spokeEdges[prevIdx].setAttribute("stroke-width", "3.2"); }
      if (ringEdges[prevIdx]) { ringEdges[prevIdx].setAttribute("stroke", "#10b981"); ringEdges[prevIdx].setAttribute("stroke-width", "3.2"); }
      if (capEl && block.faultCaption) { capEl.textContent = block.faultCaption; capEl.style.color = light ? "#059669" : "#34d399"; }
    }, 1150 + spokeEdges.length * 220));
  }

  // 鏡內持續流動訊號球（無斷鏈時循環中心↔衛星；有斷鏈時沿綠色備援繞路持續流動）
  const flowOrb = createSvgEl("circle", { r: 5, fill: "#ffffff", stroke: "#34d399", "stroke-width": 2.4, opacity: 0 });
  nodeGroup.appendChild(flowOrb);
  let bypassReady = false;
  let faultIdxRef = (typeof block.faultIndex === "number" && spokeEdges[block.faultIndex]) ? block.faultIndex : -1;
  if (faultIdxRef >= 0) {
    activeTimeouts.push(setTimeout(() => { bypassReady = true; }, 1250 + spokeEdges.length * 220));
  }

  let t0 = null;
  function pulse(ts) {
    if (!document.body.contains(svg)) return;
    if (!t0) t0 = ts;
    const s = (ts - t0) / 1000;
    halo.setAttribute("r", (34 + Math.sin(s * 3) * 5).toFixed(1));

    if (faultIdxRef >= 0 && bypassReady) {
      const prevIdx = (faultIdxRef - 1 + pts.length) % pts.length;
      const pMid = pts[prevIdx];
      const pEnd = pts[faultIdxRef];
      const u = (s % 2.1) / 2.1;
      let ox, oy;
      if (u < 0.5) {
        const k = u * 2;
        ox = cx + (pMid.x - cx) * k;
        oy = cy + (pMid.y - cy) * k;
      } else {
        const k = (u - 0.5) * 2;
        ox = pMid.x + (pEnd.x - pMid.x) * k;
        oy = pMid.y + (pEnd.y - pMid.y) * k;
      }
      flowOrb.setAttribute("cx", ox.toFixed(1));
      flowOrb.setAttribute("cy", oy.toFixed(1));
      flowOrb.setAttribute("stroke", "#10b981");
      flowOrb.setAttribute("opacity", (u < 0.08 ? u / 0.08 : (u > 0.9 ? (1 - u) / 0.1 : 1)).toFixed(2));
    } else if (faultIdxRef < 0 && pts.length > 0 && s > 1.2) {
      const segDur = 1.25;
      const idx = Math.floor((s - 1.2) / segDur) % pts.length;
      const k = ((s - 1.2) % segDur) / segDur;
      const tgt = pts[idx];
      const ox = cx + (tgt.x - cx) * k;
      const oy = cy + (tgt.y - cy) * k;
      flowOrb.setAttribute("cx", ox.toFixed(1));
      flowOrb.setAttribute("cy", oy.toFixed(1));
      flowOrb.setAttribute("stroke", tgt.color || "#38bdf8");
      flowOrb.setAttribute("opacity", (k < 0.1 ? k / 0.1 : (k > 0.88 ? (1 - k) / 0.12 : 0.95)).toFixed(2));
    }

    activeBlockRafs.push(requestAnimationFrame(pulse));
  }
  activeBlockRafs.push(requestAnimationFrame(pulse));
}

function initCurveChart(block, blockIdx) {
  const svg = document.getElementById(`curveSvg-${blockIdx}`);
  if (!svg) return;
  const light = isLightStage();

  const padL = 46, padR = 68, padT = 26, padB = 34;
  const plotW = 520 - padL - padR;
  const plotH = 205 - padT - padB;
  const gridCol = light ? "rgba(24,24,27,0.08)" : "rgba(255,255,255,0.08)";
  const axisCol = light ? "rgba(24,24,27,0.28)" : "rgba(255,255,255,0.25)";
  const tickCol = light ? "#52525b" : "#94a3b8";

  [0, 50, 100].forEach(v => {
    const y = padT + plotH * (1 - v / 100);
    svg.appendChild(createSvgEl("line", { x1: padL, y1: y, x2: 520 - padR, y2: y, stroke: gridCol, "stroke-width": 1 }));
    const t = createSvgEl("text", { x: padL - 8, y: y + 4, "text-anchor": "end", fill: tickCol, "font-size": 10.5, "font-family": "var(--font-mono)" });
    t.textContent = v + "%";
    svg.appendChild(t);
  });
  svg.appendChild(createSvgEl("line", { x1: padL, y1: padT, x2: padL, y2: padT + plotH, stroke: axisCol, "stroke-width": 1.5 }));
  svg.appendChild(createSvgEl("line", { x1: padL, y1: padT + plotH, x2: 520 - padR, y2: padT + plotH, stroke: axisCol, "stroke-width": 1.5 }));

  if (block.xTicks && block.xTicks.length) {
    block.xTicks.forEach((tk, i, arr) => {
      const x = padL + (arr.length > 1 ? (plotW * i) / (arr.length - 1) : plotW / 2);
      const t = createSvgEl("text", { x, y: 196, "text-anchor": "middle", fill: tickCol, "font-size": 11, "font-weight": 700 });
      t.textContent = tk;
      svg.appendChild(t);
    });
  } else {
    const xLbl = createSvgEl("text", { x: padL + plotW / 2, y: 196, "text-anchor": "middle", fill: tickCol, "font-size": 11.5, "font-weight": 700 });
    xLbl.textContent = block.xLabel || "時間進程 →";
    svg.appendChild(xLbl);
  }

  const curveList = block.curves || block.series || [];
  const runners = [];
  curveList.forEach((c, ci) => {
    const rawPts = c.points || [80, 50, 30];
    const pts = rawPts.map((val, i, arr) => ({
      x: padL + (plotW * i) / Math.max(1, arr.length - 1),
      y: padT + plotH * (1 - Math.max(0, Math.min(100, val)) / 100),
      val
    }));

    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const mx = (p0.x + p1.x) / 2;
      d += ` C ${mx.toFixed(1)} ${p0.y.toFixed(1)}, ${mx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    const color = c.color || (ci === 0 ? "#ef4444" : "#10b981");
    const path = createSvgEl("path", { d, fill: "none", stroke: color, "stroke-width": 3.5, "stroke-linecap": "round" });
    svg.appendChild(path);
    const len = path.getTotalLength();
    path.setAttribute("stroke-dasharray", len);
    path.setAttribute("stroke-dashoffset", len);

    const legX = padL + 8 + ci * 165;
    svg.appendChild(createSvgEl("circle", { cx: legX, cy: 12, r: 4.5, fill: color }));
    const legT = createSvgEl("text", { x: legX + 10, y: 16, fill: light ? "#18181b" : "#e2e8f0", "font-size": 11.5, "font-weight": 800 });
    legT.textContent = c.label || "";
    svg.appendChild(legT);

    const dot = createSvgEl("circle", { r: 5.5, fill: color, stroke: "#ffffff", "stroke-width": 1.8 });
    svg.appendChild(dot);

    const endPt = pts[pts.length - 1];
    const badge = createSvgEl("text", { x: endPt.x + 8, y: endPt.y + 4, fill: color, "font-size": 12, "font-weight": 900, "font-family": "var(--font-mono)", opacity: 0 });
    badge.textContent = c.endBadge || `${endPt.val}%`;
    svg.appendChild(badge);

    runners.push({ path, dot, badge, len, progress: 0 });
  });

  let lastT = null;
  function animate(ts) {
    if (!document.body.contains(svg)) return;
    if (!lastT) lastT = ts;
    const dt = Math.min(0.05, (ts - lastT) / 1000);
    lastT = ts;
    let moving = false;
    runners.forEach(r => {
      if (r.progress < 1) { r.progress = Math.min(1, r.progress + dt * 0.55); moving = true; }
      else r.badge.setAttribute("opacity", "1");
      const pt = r.path.getPointAtLength(r.len * r.progress);
      r.dot.setAttribute("cx", pt.x.toFixed(1));
      r.dot.setAttribute("cy", pt.y.toFixed(1));
      r.path.setAttribute("stroke-dashoffset", (r.len * (1 - r.progress)).toFixed(1));
    });
    if (moving) activeBlockRafs.push(requestAnimationFrame(animate));
  }
  activeTimeouts.push(setTimeout(() => activeBlockRafs.push(requestAnimationFrame(animate)), 260));
}

function initWordChunk(block, blockIdx) {
  const stage = document.getElementById(`chunkStage-${blockIdx}`);
  if (!stage) return;
  activeTimeouts.push(setTimeout(() => {
    if (document.body.contains(stage)) stage.classList.add("split");
  }, block.splitDelayMs || 950));
}

function initFlipCompare(block, blockIdx) {
  const cards = (block.cards || []).slice(0, 3);
  const baseDelay = block.flipDelayMs || 1400;
  const stagger = block.staggerMs || 900;
  if (block.mode === "flip") {
    cards.forEach((_, i) => {
      activeTimeouts.push(setTimeout(() => {
        const el = document.getElementById(`flipCard-${blockIdx}-${i}`);
        if (el) el.classList.add("is-flipped");
      }, baseDelay + i * stagger));
    });
    return;
  }
  cards.forEach((_, i) => {
    activeTimeouts.push(setTimeout(() => {
      const el = document.getElementById(`contrastPair-${blockIdx}-${i}`);
      if (el) el.classList.add("is-contrasted");
    }, Math.min(baseDelay, 1600) + i * Math.min(stagger, 1000)));
  });
}


  function initTerminal(block, blockIdx) {
    if (!block.lines) return;
    const target = document.getElementById(`termTarget-${blockIdx}`);
    if (!target) return;
    let lineIdx = 0, charIdx = 0, currentDiv = null;
    const cursor = document.createElement("span");
    cursor.className = "term-cursor";

    const timer = setInterval(() => {
      if (!document.body.contains(target) || lineIdx >= block.lines.length) { clearInterval(timer); return; }
      const lineObj = block.lines[lineIdx];
      if (!currentDiv) {
        currentDiv = document.createElement("div");
        currentDiv.className = "term-line";
        const termPalette = { cyan: "#38bdf8", green: "#34d399", amber: "#fbbf24", red: "#fb7185", normal: "#e2e8f0" };
        currentDiv.style.color = termPalette[lineObj.color] || lineObj.color || "#f8fafc";
        target.appendChild(currentDiv);
      }
      if (charIdx < lineObj.text.length) {
        if (cursor.parentNode) cursor.parentNode.removeChild(cursor);
        currentDiv.textContent += lineObj.text[charIdx];
        currentDiv.appendChild(cursor);
        charIdx++;
      } else { lineIdx++; charIdx = 0; currentDiv = null; }
    }, block.speedMs || 28);
    activeIntervals.push(timer);
  }

  function initMacChat(block, blockIdx) {
    if (!block.guessBox || !block.guessBox.sequence) return;
    const el = document.getElementById(`guessBox-${blockIdx}`);
    if (!el) return;
    const seq = block.guessBox.sequence;
    let idx = 0;
    const timer = setInterval(() => {
      if (!document.body.contains(el)) { clearInterval(timer); return; }
      el.textContent = seq[idx];
      el.style.color = seq[idx].includes("✓") ? "#34d399" : "#fbbf24";
      idx++;
      if (idx >= seq.length) clearInterval(timer);
    }, block.guessBox.intervalMs || 360);
    activeIntervals.push(timer);
  }

  function initCards(block, blockIdx) {
    (block.items || []).forEach((item, i) => {
      if (item.mark) {
        activeTimeouts.push(setTimeout(() => {
          const m = document.getElementById(`cardMark-${blockIdx}-${i}`);
          if (m) m.classList.add("active");
        }, item.markDelayMs || (1200 + i * 450)));
      }
      if (item.dimAfterMs) {
        activeTimeouts.push(setTimeout(() => {
          const cardEl = document.getElementById(`miniCard-${blockIdx}-${i}`);
          if (cardEl) cardEl.classList.add("is-dimmed");
        }, item.dimAfterMs));
      }
    });
  }

  function initEvidenceCard(block, blockIdx) {
    if (!block.highlight) return;
    activeTimeouts.push(setTimeout(() => {
      const bEl = document.getElementById(`evBrush-${blockIdx}`);
      if (bEl) bEl.classList.add("lit");
    }, 750));
  }

  const initMap = {
    mac_chat: initMacChat,
    terminal: initTerminal,
    cards: initCards,
    stat_bars: null,
    energy_split: initEnergySplit,
    dot_dilution: initDotDilution,
    flow_steps: initFlowSteps,
    path_race: initPathRace,
    ring_gauge: initRingGauge,
    quadrant_matrix: initQuadrantMatrix,
    network_graph: initNetworkGraph,
    node_network: initNetworkGraph,
    curve_chart: initCurveChart,
    word_chunk: initWordChunk,
    flip_compare: initFlipCompare,
    svg_scene: null,
    pixel_stage: initPixelStage,
    retro_table: initRetroTable,
    cta_comment: initCtaComment,
    agenda_check: null,
    evidence_card: initEvidenceCard
  };

  Object.keys(initMap).forEach((type) => {
    Engine.registerBlock(type, {
      render: (block, blockIdx) => renderBlock(block, blockIdx),
      init: initMap[type]
    });
  });
})(window.PlayerEngine);
