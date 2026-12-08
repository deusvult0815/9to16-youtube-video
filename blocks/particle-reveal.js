/* ============================================================================
 * blocks/particle-reveal.js — 微粒風暴聚合成核心公式／關鍵字（Particle Morph）
 * 對應參考動畫（Sim Duel 開場與 π 揭曉）：數百顆青藍洋紅與金黃微粒從混沌散亂中
 * 高速聚攏，拼出任意關鍵字、數字或數學符號（支援中英數與公式），並亮起幾何外環
 * ============================================================================ */
(function (Engine) {
  if (!Engine) return;

  const CSS = `
    .blk-pr-wrap { display: flex; flex-direction: column; gap: 8px; }
    .blk-pr-canvas {
      width: 100%; height: auto; display: block;
      border-radius: 12px; background: #06070d;
    }
    .stage-wrapper.theme-editorial-ppt .blk-pr-canvas {
      background: #faf8f5; border: 1px solid #e2ddd3;
    }
    .blk-pr-formula {
      text-align: center;
      font-family: var(--font-mono);
      font-size: 16px;
      font-weight: 900;
      color: #ffd84d;
      opacity: 0;
      transform: translateY(6px);
      transition: all 0.55s ease;
    }
    .stage-wrapper.theme-editorial-ppt .blk-pr-formula {
      color: #b45309;
    }
    .blk-pr-formula.show { opacity: 1; transform: translateY(0); }
    body.ratio-16x9 .blk-pr-formula { font-size: 18px; }
  `;

  function spectrumColor(t, goldMode) {
    if (goldMode) {
      return t > 0.65 ? "#ffd84d" : (t > 0.3 ? "#fbbf24" : "#fef08a");
    }
    const u = Math.max(0, Math.min(1, t));
    if (u < 0.5) {
      const k = u * 2;
      return `rgb(${Math.round(34 + 45 * k)},${Math.round(211 - 141 * k)},${Math.round(238 - 9 * k)})`;
    }
    const k = (u - 0.5) * 2;
    return `rgb(${Math.round(79 + 153 * k)},${Math.round(70 + 15 * k)},${Math.round(229 - 16 * k)})`;
  }

  Engine.registerBlock("particle_reveal", {
    css: CSS,
    render(block, blockIdx) {
      const formulaHtml = block.formula ? `<div class="blk-pr-formula" id="prFormula-${blockIdx}">${block.formula}</div>` : "";
      const capHtml = block.caption ? `<div class="svg-caption">${block.caption}</div>` : "";
      const inner = `
        <div class="blk-pr-wrap">
          <canvas class="blk-pr-canvas" id="prCanvas-${blockIdx}" width="520" height="205"></canvas>
          ${formulaHtml}
        </div>
        ${capHtml}
      `;
      return block.noWindow ? inner : Engine.wrapMacWindow(block.windowTitle || "particle_morph.sim", inner);
    },
    init(block, blockIdx) {
      const canvas = document.getElementById(`prCanvas-${blockIdx}`);
      const formulaEl = document.getElementById(`prFormula-${blockIdx}`);
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const light = Engine.isLightStage();

      const text = String(block.text || "π");
      const subText = block.subText || "";
      const goldMode = block.colorMode === "gold";
      const showRing = block.showRing !== false;
      const W = canvas.width, H = canvas.height;

      // 透過離屏 Canvas 採樣目標文字點雲（支援中文字、英文、數字與數學符號）
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const octx = off.getContext("2d");
      const fontSize = text.length <= 2 ? 124 : (text.length <= 5 ? 84 : (text.length <= 8 ? 60 : 44));
      octx.fillStyle = "#ffffff";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.font = `900 ${fontSize}px "PingFang TC", "Noto Sans TC", sans-serif`;
      octx.fillText(text, W / 2, subText ? H * 0.44 : H * 0.5);

      const img = octx.getImageData(0, 0, W, H).data;
      const step = text.length <= 2 ? 4 : 3;
      const particles = [];
      let seed = 8821 + blockIdx * 41;
      const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          if (img[(y * W + x) * 4 + 3] > 128) {
            const ang = rand() * Math.PI * 2;
            const dist = 120 + rand() * 210;
            particles.push({
              tx: x,
              ty: y,
              x: W / 2 + Math.cos(ang) * dist,
              y: H / 2 + Math.sin(ang) * dist,
              col: light ? (goldMode ? "#b45309" : spectrumColor(x / W, false)) : spectrumColor(x / W, goldMode),
              sz: text.length <= 2 ? 2.4 : 2.0,
              phase: rand() * Math.PI * 2
            });
          }
        }
      }

      // 控制粒子上限避免效能浪費
      const maxP = 1400;
      if (particles.length > maxP) {
        const stride = particles.length / maxP;
        const sampled = [];
        for (let i = 0; i < maxP; i++) sampled.push(particles[Math.floor(i * stride)]);
        particles.length = 0;
        sampled.forEach(p => particles.push(p));
      }

      let t0 = null;
      let formulaShown = false;

      function animate(ts) {
        if (!document.body.contains(canvas)) return;
        if (!t0) t0 = ts;
        const sec = (ts - t0) / 1000;
        const gatherP = Math.min(1, sec / 1.45);
        const ease = 1 - Math.pow(1 - gatherP, 3.2);

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = light ? "#faf8f5" : "#06070d";
        ctx.fillRect(0, 0, W, H);

        // 幾何虛線光環
        if (showRing) {
          ctx.save();
          ctx.translate(W / 2, subText ? H * 0.44 : H * 0.5);
          ctx.rotate(sec * 0.18);
          ctx.setLineDash([5, 6]);
          ctx.strokeStyle = light ? "rgba(24,24,27,0.18)" : "rgba(56,232,255,0.28)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, 82, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 粒子聚攏與就定位微幅呼吸
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const curX = p.x + (p.tx - p.x) * ease + (gatherP >= 1 ? Math.sin(sec * 3 + p.phase) * 0.7 : 0);
          const curY = p.y + (p.ty - p.y) * ease + (gatherP >= 1 ? Math.cos(sec * 2.6 + p.phase) * 0.7 : 0);
          ctx.fillStyle = p.col;
          ctx.fillRect(curX, curY, p.sz, p.sz);
        }

        // 副標浮現
        if (subText && gatherP > 0.75) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (gatherP - 0.75) / 0.25);
          ctx.fillStyle = light ? "#3f3f46" : "#cbd5e1";
          ctx.font = "800 13.5px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(subText, W / 2, H - 20);
          ctx.restore();
        }

        if (gatherP >= 0.9 && !formulaShown && formulaEl) {
          formulaShown = true;
          formulaEl.classList.add("show");
        }

        Engine.requestAnimationFrame(animate);
      }

      Engine.setTimeout(() => Engine.requestAnimationFrame(animate), 180);
    }
  });
})(window.PlayerEngine);
