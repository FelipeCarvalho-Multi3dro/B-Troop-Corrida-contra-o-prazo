window.BTroop = window.BTroop || {};

BTroop.Renderer = (function () {
  function drawBackground(ctx, width, height, groundY, scroll, phase, time, state) {
    // Céu / janela gradiente
    const grad = ctx.createLinearGradient(0, 0, 0, groundY);
    grad.addColorStop(0, phase.skyTop);
    grad.addColorStop(1, phase.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, groundY);

    // Raios na sexta 17h59
    if (phase.id === 'friday' && Math.sin(time * 7.3) > 0.96) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, 0, width, groundY);
    }

    // Parallax camada 1: Prédios distantes pela janela
    const cityScroll = (scroll * 0.14) % 160;
    ctx.fillStyle = phase.id === 'deploy' || phase.id === 'friday' ? '#0f172a' : 'rgba(100,116,139,0.28)';
    for (let x = -cityScroll; x < width + 160; x += 80) {
      const bh = 110 + ((Math.round((x + cityScroll) / 80) * 37) % 90);
      ctx.fillRect(x, groundY - 90 - bh, 64, bh + 90);
      // Janelinhas
      ctx.fillStyle = phase.id === 'deploy' || phase.id === 'friday' ? '#fde047' : 'rgba(255,255,255,0.35)';
      for (let wy = groundY - 70 - bh; wy < groundY - 120; wy += 20) {
        ctx.fillRect(x + 12, wy, 10, 10);
        ctx.fillRect(x + 36, wy, 10, 10);
      }
      ctx.fillStyle = phase.id === 'deploy' || phase.id === 'friday' ? '#0f172a' : 'rgba(100,116,139,0.28)';
    }

    // Parallax camada 2: Parede do escritório com quadros e janelões
    const wallY = groundY - 170;
    ctx.fillStyle = phase.wallColor;
    ctx.fillRect(0, wallY, width, 170);

    // Moldura de topo da parede
    ctx.fillStyle = phase.wallStripe;
    ctx.fillRect(0, wallY, width, 8);
    ctx.fillRect(0, groundY - 10, width, 10);

    const propSpacing = 220;
    const propScroll = (scroll * 0.45) % propSpacing;
    for (let x = -propScroll; x < width + propSpacing; x += propSpacing) {
      // Quadro branco / Kanban
      ctx.fillStyle = '#334155';
      ctx.fillRect(x + 20, wallY + 26, 92, 58);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x + 24, wallY + 30, 84, 50);
      // Post-its no quadro
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x + 30, wallY + 38, 14, 12);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + 50, wallY + 38, 14, 12);
      ctx.fillStyle = phase.id === 'qa' || phase.id === 'deploy' ? '#ef4444' : '#4ade80';
      ctx.fillRect(x + 70, wallY + 38, 14, 12);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(x + 30, wallY + 56, 22, 12);

      // Vaso de planta ou rack de servidor conforme a fase
      if (phase.id === 'deploy' || phase.id === 'friday') {
        ctx.fillStyle = '#111827';
        ctx.fillRect(x + 148, groundY - 94, 42, 94);
        for (let ry = 0; ry < 4; ry++) {
          ctx.fillStyle = Math.sin(time * 9 + ry) > 0 ? '#ef4444' : '#facc15';
          ctx.fillRect(x + 156, groundY - 82 + ry * 20, 8, 6);
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(x + 170, groundY - 82 + ry * 20, 12, 4);
        }
      } else {
        // Planta de escritório
        ctx.fillStyle = '#b45309';
        ctx.fillRect(x + 154, groundY - 34, 24, 34);
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(x + 148, groundY - 58, 36, 26);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(x + 156, groundY - 72, 20, 18);
      }

      // Mesa com monitor
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x + 28, groundY - 42, 76, 8);
      ctx.fillRect(x + 34, groundY - 34, 8, 34);
      ctx.fillRect(x + 90, groundY - 34, 8, 34);
      // Monitor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x + 50, groundY - 70, 32, 22);
      ctx.fillStyle = phase.id === 'dev' ? '#22c55e' : (phase.id === 'deploy' ? '#ef4444' : '#38bdf8');
      ctx.fillRect(x + 53, groundY - 67, 26, 16);
      ctx.fillStyle = '#475569';
      ctx.fillRect(x + 63, groundY - 48, 6, 6);
    }

    // Easter egg no fundo: rival de Morgan / Bia!
    if (state && state.mode === 'playing') {
      const charId = state.character.id;
      if (charId === 'morgan' || charId === 'bia') {
        const cameoId = charId === 'morgan' ? 'bia' : 'morgan';
        const cameoX = width - ((scroll * 0.3) % (width + 260)) + 40;
        ctx.save();
        ctx.globalAlpha = 0.65;
        BTroop.Sprites.drawCharacter(ctx, cameoId, cameoX, groundY - 12, 2.2, 'idle', time, { shadow: false });
        // Balãozinho de interação
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(cameoX - 42, groundY - 94, 84, 22);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.strokeRect(cameoX - 42, groundY - 94, 84, 22);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(cameoId === 'bia' ? 'Anotando...' : 'Tsc, tsc...', cameoX, groundY - 79);
        ctx.restore();
      }
    }

    // Piso corporativo
    ctx.fillStyle = phase.floorTop;
    ctx.fillRect(0, groundY, width, 16);
    ctx.fillStyle = phase.floorBody;
    ctx.fillRect(0, groundY + 16, width, height - groundY - 16);

    // Linhas de movimento no chão
    const tileW = 64;
    const floorScroll = scroll % tileW;
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let x = -floorScroll; x < width + tileW; x += tileW) {
      ctx.fillRect(x, groundY + 4, 28, 6);
      ctx.fillRect(x + 20, groundY + 34, 16, 4);
    }

    // Evento "Morgan e Bia discutindo": sirene colorida
    if (state && state.activeEvent && state.activeEvent.id === 'morgan_bia') {
      const flash = Math.sin(time * 18) > 0;
      ctx.fillStyle = flash ? 'rgba(56,189,248,0.14)' : 'rgba(244,114,182,0.14)';
      ctx.fillRect(0, 0, width, height);
    }
  }

  function drawTitleSquad(ctx, width, groundY, time) {
    const chars = BTroop.DATA.characters;
    const spacing = Math.min(100, (width - 80) / chars.length);
    const startX = (width - spacing * (chars.length - 1)) / 2;

    chars.forEach((c, idx) => {
      const x = startX + idx * spacing;
      const anim = (c.id === 'lucao' || c.id === 'felipe' || c.id === 'manza') ? 'idle' : 'run';
      BTroop.Sprites.drawCharacter(ctx, c.id, x, groundY + 8, 2.5, anim, time + idx * 0.4, { shadow: true });
    });
  }

  function drawEffects(ctx, state) {
    // Projéteis de código (Morgan)
    for (const proj of state.projectiles) {
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(proj.x, proj.y, proj.w, proj.h);
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      ctx.strokeRect(proj.x, proj.y, proj.w, proj.h);
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(proj.text, proj.x + 6, proj.y + 16);
      ctx.restore();
    }

    // Ondas de choque (Bruninha / Cesar)
    for (const wv of state.waves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, wv.alpha);
      ctx.strokeStyle = wv.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(wv.x, wv.y, wv.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Partículas
    for (const pt of state.particles) {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // Textos flutuantes
    for (const ft of state.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(ft.text, ft.x + 2, ft.y + 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  return {
    drawBackground,
    drawTitleSquad,
    drawEffects
  };
})();
