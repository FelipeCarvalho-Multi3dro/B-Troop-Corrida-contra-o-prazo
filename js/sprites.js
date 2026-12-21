window.BTroop = window.BTroop || {};

BTroop.Sprites = (function () {
  // Helper para desenhar retângulos alinhados em grade pixel art
  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Paletas baseadas diretamente na imagem de referência enviada
  const PAL = {
    morgan: { skin: '#f5cfa8', hair: '#231a16', beard: '#2b201b', shirt: '#1f2937', shirt2: '#111827', pants: '#0f172a', shoe: '#38bdf8' },
    bia:    { skin: '#f6d2b1', hair: '#2a1c17', beard: null,      shirt: '#556b2f', shirt2: '#3f4f22', pants: '#1e293b', shoe: '#a3e635' },
    cesar:  { skin: '#b97f54', hair: '#261b14', beard: '#261b14', shirt: '#2563eb', shirt2: '#1d4ed8', pants: '#111827', shoe: '#f8fafc' },
    manza:  { skin: '#f4cfb0', hair: '#30241d', beard: '#2d211a', shirt: '#f8fafc', shirt2: '#cbd5e1', pants: '#334155', shoe: '#7f1d1d' },
    felipe: { skin: '#f3cfb0', hair: '#d4a353', beard: '#8c6936', shirt: '#18181b', shirt2: '#27272a', pants: '#1d4ed8', shoe: '#78350f' },
    lins:   { skin: '#c48a5b', hair: '#231b16', beard: '#261d17', shirt: '#f97316', shirt2: '#f8fafc', pants: '#1f2937', shoe: '#fb923c' },
    bruninha:{skin: '#f6d3b4', hair: '#6b442a', beard: null,      shirt: '#f8fafc', shirt2: '#e2e8f0', pants: '#1e293b', shoe: '#2dd4bf' },
    lucao:  { skin: '#efc4a8', hair: '#241c18', beard: '#241c18', shirt: '#18181b', shirt2: '#4c1d95', pants: '#0f172a', shoe: '#c084fc' }
  };

  /**
   * Desenha um personagem da B-Troop em coordenadas de base (centro X, pés Y).
   * state: 'idle' | 'run' | 'jump' | 'duck' | 'special' | 'defeat'
   */
  function drawCharacter(ctx, id, cx, footY, scale = 3, state = 'run', time = 0, opts = {}) {
    const p = PAL[id] || PAL.morgan;
    const u = scale; // 1 pixel lógico
    ctx.save();

    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;

    // Efeitos de aura/estado
    const isBia = id === 'bia';
    const isBruninha = id === 'bruninha';
    const isMorgan = id === 'morgan';
    const isCesar = id === 'cesar';
    const isManza = id === 'manza';
    const isFelipe = id === 'felipe';
    const isLins = id === 'lins';
    const isLucao = id === 'lucao';

    const heightBonus = isMorgan ? 3 : isCesar ? 2 : (isBia || isBruninha) ? -2 : 0;
    const isWide = isLins || isLucao;
    const isDuck = state === 'duck';
    const isDefeat = state === 'defeat';
    const isRun = state === 'run';
    const isJump = state === 'jump';
    const isSpecial = state === 'special';

    // Ciclo de pernas
    const stride = isRun ? Math.sin(time * 16) : 0;
    const bob = isRun ? Math.abs(Math.cos(time * 16)) * -1.2 : (state === 'idle' ? Math.sin(time * 3.5) * 0.6 : 0);
    const hunch = isManza && !isJump ? 1.2 : 0;

    ctx.translate(Math.round(cx), Math.round(footY + bob * u));

    if (isDefeat) {
      // Caído / derrotado girando levemente
      ctx.translate(0, -6 * u);
      ctx.rotate(-0.42);
      ctx.translate(0, 6 * u);
    }

    // Sombra no chão quando não está pulando no ar
    if (opts.shadow) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(-7 * u, -1 * u, 14 * u, 2 * u);
    }

    const bodyYOffset = isDuck ? 5 : 0;
    const legH = isDuck ? 3 : (5 + Math.max(0, heightBonus * 0.4));
    const torsoH = isDuck ? 5 : (7 + Math.max(0, heightBonus * 0.6));
    const torsoW = isWide ? 10 : 8;
    const headW = 9;
    const headH = 8;

    const legTopY = -legH;
    const torsoTopY = legTopY - torsoH + (isDuck ? 1 : 0);
    const headTopY = torsoTopY - headH;

    // ====== PERNAS ======
    const leftSwing = isRun ? Math.round(stride * 3) : (isJump ? -2 : 0);
    const rightSwing = isRun ? Math.round(-stride * 3) : (isJump ? 2 : 0);

    // Perna esquerda
    px(ctx, (-3 + leftSwing) * u, legTopY * u, 3 * u, legH * u, p.pants);
    px(ctx, (-3 + leftSwing) * u, -1.5 * u, 4 * u, 1.5 * u, p.shoe);
    // Perna direita
    px(ctx, (1 + rightSwing) * u, legTopY * u, 3 * u, legH * u, p.pants);
    px(ctx, (1 + rightSwing) * u, -1.5 * u, 4 * u, 1.5 * u, p.shoe);

    // ====== TRONCO ======
    const tx = (-torsoW / 2) + hunch * 0.5;
    px(ctx, tx * u, torsoTopY * u, torsoW * u, torsoH * u, p.shirt);

    // Detalhes únicos do tronco
    if (isLins) {
      // Camiseta listrada laranja e branca (referência!)
      for (let sy = 1; sy < torsoH; sy += 2) {
        px(ctx, tx * u, (torsoTopY + sy) * u, torsoW * u, 1 * u, '#f8fafc');
      }
    } else if (isManza) {
      // Camisa branca social + gravata vermelha (referência!)
      px(ctx, (tx + 3.4) * u, torsoTopY * u, 1.5 * u, (torsoH - 1) * u, '#b91c1c');
      px(ctx, (tx + 3.2) * u, torsoTopY * u, 1.9 * u, 1.3 * u, '#991b1b');
    } else if (isMorgan) {
      // Moletom/jaqueta preta com zíper
      px(ctx, (tx + 3.7) * u, torsoTopY * u, 0.8 * u, torsoH * u, '#475569');
      px(ctx, (tx + 0.5) * u, torsoTopY * u, 7 * u, 1.5 * u, '#111827');
    } else if (isFelipe) {
      // Camiseta preta com colar fino (referência!) + lenço caipira discreto
      px(ctx, (tx + 2.5) * u, torsoTopY * u, 3 * u, 1 * u, '#9ca3af');
      px(ctx, (tx + 3.5) * u, (torsoTopY + 1) * u, 1 * u, 1.2 * u, '#d4af37');
      px(ctx, (tx + 1) * u, (torsoTopY + torsoH - 2) * u, 6 * u, 2 * u, '#dc2626');
    } else if (isCesar) {
      // Camisa esportiva azul com gola/detalhe branco
      px(ctx, (tx + 2.5) * u, torsoTopY * u, 3 * u, 1.2 * u, '#f8fafc');
      px(ctx, (tx + 2.5) * u, (torsoTopY + 2.5) * u, 3 * u, 2 * u, '#93c5fd');
    } else if (isLucao) {
      // Camiseta de rock preta com estampa roxa/branca
      px(ctx, (tx + 2) * u, (torsoTopY + 2) * u, 6 * u, 2.5 * u, '#a855f7');
      px(ctx, (tx + 3) * u, (torsoTopY + 2.5) * u, 4 * u, 1.5 * u, '#fde047');
    } else if (isBruninha) {
      // Regata branca (referência!) + prancheta
      px(ctx, tx * u, torsoTopY * u, 1.4 * u, torsoH * u, p.skin);
      px(ctx, (tx + torsoW - 1.4) * u, torsoTopY * u, 1.4 * u, torsoH * u, p.skin);
    } else if (isBia) {
      // Regata verde oliva (referência!)
      px(ctx, tx * u, torsoTopY * u, 1.4 * u, torsoH * u, p.skin);
      px(ctx, (tx + torsoW - 1.4) * u, torsoTopY * u, 1.4 * u, torsoH * u, p.skin);
    }

    // ====== BRAÇOS ======
    const armW = isWide ? 2.6 : 1.8;
    const armSwing = isRun ? Math.round(-stride * 2.2) : 0;
    const armY = torsoTopY + 1 + armSwing * 0.4;

    // Braço de trás
    px(ctx, (tx - armW + 0.5) * u, armY * u, armW * u, 4.5 * u, p.skin);
    // Braço da frente
    const frontArmX = tx + torsoW - 0.5;
    px(ctx, frontArmX * u, (torsoTopY + 1 - armSwing * 0.35) * u, armW * u, 4.5 * u, p.skin);

    // Tatuagem colorida no braço da Bruninha (referência!)
    if (isBruninha) {
      px(ctx, frontArmX * u, (torsoTopY + 2) * u, 1.8 * u, 1.2 * u, '#06b6d4');
      px(ctx, frontArmX * u, (torsoTopY + 3.1) * u, 1.5 * u, 1.1 * u, '#ef4444');
    }

    // ====== CABEÇA ======
    const hx = (-headW / 2) + hunch;
    const hy = headTopY + (isDuck ? 0.8 : 0);

    // Cabelo comprido atrás (Bia e Bruninha)
    if (isBia) {
      px(ctx, (hx - 1.2) * u, (hy + 1) * u, (headW + 2.2) * u, 9.5 * u, p.hair);
    } else if (isBruninha) {
      px(ctx, (hx - 1.4) * u, (hy + 0.8) * u, (headW + 2.4) * u, 9 * u, p.hair);
      px(ctx, (hx - 2) * u, (hy + 5) * u, 1.6 * u, 4 * u, '#52321e');
    }

    // Rosto
    px(ctx, hx * u, hy * u, headW * u, headH * u, p.skin);

    // Orelha + argola dourada da Bruninha
    if (isBruninha) {
      px(ctx, (hx - 0.6) * u, (hy + 4.4) * u, 1.1 * u, 1.1 * u, '#facc15');
    }

    // Cabelo topo
    if (isMorgan) {
      px(ctx, (hx - 0.5) * u, (hy - 2) * u, (headW + 1) * u, 3.2 * u, p.hair);
      px(ctx, (hx + 1) * u, (hy - 3.3) * u, 3 * u, 1.5 * u, p.hair);
      px(ctx, (hx + 5) * u, (hy - 3.0) * u, 2.5 * u, 1.4 * u, p.hair);
    } else if (isBia) {
      px(ctx, (hx - 1) * u, (hy - 1) * u, (headW + 2) * u, 3 * u, p.hair);
      px(ctx, (hx + 7) * u, (hy + 1) * u, 1.6 * u, 5 * u, p.hair);
    } else if (isBruninha) {
      px(ctx, (hx - 1) * u, (hy - 1.2) * u, (headW + 2) * u, 3 * u, p.hair);
      px(ctx, (hx + 6.5) * u, (hy + 0.8) * u, 2 * u, 3 * u, '#8b5a3c');
    } else if (isCesar) {
      px(ctx, hx * u, (hy - 0.8) * u, headW * u, 2.1 * u, p.hair);
    } else if (isManza) {
      px(ctx, (hx - 0.3) * u, (hy - 1.4) * u, (headW + 0.6) * u, 2.8 * u, p.hair);
      px(ctx, (hx + 2) * u, (hy - 2.1) * u, 5 * u, 1 * u, p.hair);
    } else if (isLins) {
      px(ctx, (hx - 0.4) * u, (hy - 1.8) * u, (headW + 0.8) * u, 3 * u, p.hair);
      px(ctx, (hx + 1) * u, (hy - 2.5) * u, 6 * u, 1 * u, p.hair);
    } else if (isFelipe) {
      // Cabelo loiro arrepiado (referência!) + chapéu de palha por cima
      px(ctx, (hx - 0.5) * u, (hy - 1) * u, (headW + 1) * u, 2.8 * u, p.hair);
      // Chapéu de palha
      px(ctx, (hx - 2.5) * u, (hy - 1.8) * u, (headW + 5) * u, 1.4 * u, '#eab308');
      px(ctx, (hx + 0.2) * u, (hy - 4.2) * u, (headW - 0.4) * u, 2.6 * u, '#facc15');
      px(ctx, (hx + 0.2) * u, (hy - 2.5) * u, (headW - 0.4) * u, 0.9 * u, '#dc2626');
    } else if (isLucao) {
      // Chapéu fedora preto de rockeiro (referência da foto!)
      px(ctx, (hx - 2.4) * u, (hy - 1.3) * u, (headW + 4.8) * u, 1.4 * u, '#18181b');
      px(ctx, (hx - 0.1) * u, (hy - 4.1) * u, (headW + 0.2) * u, 3 * u, '#27272a');
      px(ctx, (hx - 0.1) * u, (hy - 2.1) * u, (headW + 0.2) * u, 0.9 * u, '#7e22ce');
    }

    // Olhos / Óculos
    const eyeY = hy + 3.1;
    if (isMorgan) {
      // Óculos escuros icônicos (referência!)
      px(ctx, (hx + 2) * u, (eyeY - 0.5) * u, 7.2 * u, 2.3 * u, '#09090b');
      px(ctx, (hx + 2.5) * u, eyeY * u, 2.6 * u, 1.2 * u, '#1e293b');
      px(ctx, (hx + 6.1) * u, eyeY * u, 2.6 * u, 1.2 * u, '#1e293b');
      px(ctx, (hx + 3) * u, eyeY * u, 1 * u, 0.6 * u, '#94a3b8');
    } else if (isManza) {
      // Óculos de grau pretos (referência!)
      px(ctx, (hx + 2) * u, (eyeY - 0.6) * u, 3.2 * u, 2.5 * u, '#111827');
      px(ctx, (hx + 5.9) * u, (eyeY - 0.6) * u, 3.1 * u, 2.5 * u, '#111827');
      px(ctx, (hx + 5.1) * u, (eyeY + 0.3) * u, 1 * u, 0.6 * u, '#111827');
      px(ctx, (hx + 2.6) * u, eyeY * u, 2 * u, 1.3 * u, '#e0f2fe');
      px(ctx, (hx + 6.4) * u, eyeY * u, 2 * u, 1.3 * u, '#e0f2fe');
      px(ctx, (hx + 3.6) * u, (eyeY + 0.2) * u, 0.9 * u, 0.9 * u, '#0f172a');
      px(ctx, (hx + 7.2) * u, (eyeY + 0.2) * u, 0.9 * u, 0.9 * u, '#0f172a');
    } else {
      const eyeColor = isBruninha ? '#15803d' : '#1e1b18';
      if (isDefeat) {
        // Olhos "X" na derrota
        px(ctx, (hx + 2.8) * u, eyeY * u, 1.6 * u, 0.6 * u, '#0f172a');
        px(ctx, (hx + 6.2) * u, eyeY * u, 1.6 * u, 0.6 * u, '#0f172a');
      } else {
        px(ctx, (hx + 2.8) * u, eyeY * u, 1.4 * u, 1.5 * u, eyeColor);
        px(ctx, (hx + 6.2) * u, eyeY * u, 1.4 * u, 1.5 * u, eyeColor);
        px(ctx, (hx + 3.2) * u, eyeY * u, 0.5 * u, 0.5 * u, '#ffffff');
        px(ctx, (hx + 6.6) * u, eyeY * u, 0.5 * u, 0.5 * u, '#ffffff');
      }
      if (isLins) {
        // Sobrancelha indignada! (sem óculos)
        px(ctx, (hx + 2) * u, (eyeY - 1.3) * u, 2.8 * u, 0.8 * u, '#1c1917');
        px(ctx, (hx + 5.7) * u, (eyeY - 1.1) * u, 2.8 * u, 0.8 * u, '#1c1917');
      }
    }

    // Barba / Bigode
    if (p.beard) {
      if (isFelipe) {
        px(ctx, (hx + 3.6) * u, (hy + 5.5) * u, 3.6 * u, 1.1 * u, p.beard);
        px(ctx, (hx + 4.3) * u, (hy + 6.6) * u, 2.2 * u, 1.1 * u, p.beard);
      } else if (isCesar || isLucao) {
        px(ctx, (hx + 2.4) * u, (hy + 5.4) * u, 5.8 * u, 2.5 * u, p.beard);
      } else {
        px(ctx, (hx + 1.4) * u, (hy + 5.1) * u, 7.2 * u, 3 * u, p.beard);
      }
      // Sorriso ou boca indignada
      px(ctx, (hx + 3.8) * u, (hy + 6.0) * u, 3.1 * u, 0.8 * u, isLins ? '#fca5a5' : '#ffffff');
    } else {
      // Sorriso feminino
      px(ctx, (hx + 3.8) * u, (hy + 5.7) * u, 2.8 * u, 0.9 * u, isDefeat ? '#ef4444' : '#ffffff');
    }

    // ====== ADEREÇOS & EASTER EGGS ======
    if (isCesar) {
      // Bola de basquete quicando
      const ballBounce = state === 'idle' ? Math.abs(Math.sin(time * 6)) * -4 : Math.sin(time * 12) * 1.2;
      px(ctx, (frontArmX + 1.2) * u, (torsoTopY + 3 + ballBounce) * u, 3.8 * u, 3.8 * u, '#ea580c');
      px(ctx, (frontArmX + 1.2) * u, (torsoTopY + 4.6 + ballBounce) * u, 3.8 * u, 0.6 * u, '#1c1917');
      px(ctx, (frontArmX + 2.8) * u, (torsoTopY + 3 + ballBounce) * u, 0.6 * u, 3.8 * u, '#1c1917');
    }

    if (isBia) {
      // Post-its / demandas voando na mão
      px(ctx, (frontArmX + 0.8) * u, (torsoTopY + 1) * u, 3 * u, 3 * u, '#facc15');
      px(ctx, (frontArmX + 2) * u, (torsoTopY + 0) * u, 2.6 * u, 2.6 * u, '#f472b6');
    }

    if (isBruninha) {
      // Prancheta de liderança
      px(ctx, (frontArmX + 0.6) * u, (torsoTopY + 1.2) * u, 3.2 * u, 4 * u, '#92400e');
      px(ctx, (frontArmX + 1) * u, (torsoTopY + 1.7) * u, 2.4 * u, 3 * u, '#f8fafc');
    }

    if (isFelipe && (state === 'idle' || isSpecial)) {
      // Caneca de café na mão (easter egg!)
      px(ctx, (frontArmX + 0.8) * u, (torsoTopY + 1.6) * u, 2.8 * u, 2.6 * u, '#f8fafc');
      px(ctx, (frontArmX + 1.2) * u, (torsoTopY + 1.8) * u, 2 * u, 0.8 * u, '#78350f');
      // Vapor subindo
      const sOff = Math.sin(time * 8) * 0.6;
      px(ctx, (frontArmX + 1.5 + sOff) * u, (torsoTopY - 0.5) * u, 0.8 * u, 1.5 * u, 'rgba(255,255,255,0.75)');
    }

    if (isLucao) {
      // Guitarra elétrica! (tocando mais forte em idle/special)
      const strum = (state === 'idle' || isSpecial) ? Math.sin(time * 18) * 0.8 : 0;
      ctx.save();
      ctx.translate(0, (torsoTopY + 4 + strum) * u);
      ctx.rotate(-0.35);
      // Braço da guitarra
      px(ctx, 1 * u, -0.8 * u, 9 * u, 1.2 * u, '#d4a353');
      px(ctx, 9 * u, -1.2 * u, 2.2 * u, 2 * u, '#18181b');
      // Corpo
      px(ctx, -4 * u, -2 * u, 5.5 * u, 4 * u, '#ef4444');
      px(ctx, -2 * u, -1 * u, 2 * u, 2 * u, '#f8fafc');
      ctx.restore();
    }

    if (isManza && state === 'idle' && Math.sin(time * 2.2) > 0.75) {
      // Easter egg: estalando a coluna!
      px(ctx, (hx - 5) * u, (torsoTopY + 2) * u, 2 * u, 0.8 * u, '#facc15');
      px(ctx, (hx - 6) * u, (torsoTopY + 4) * u, 2.5 * u, 0.8 * u, '#facc15');
    }

    // Efeito visual de fúria / invulnerabilidade
    if (opts.auraColor) {
      ctx.strokeStyle = opts.auraColor;
      ctx.lineWidth = Math.max(2, u);
      ctx.strokeRect((-8) * u, (headTopY - 3) * u, 16 * u, (Math.abs(headTopY - 3) + 1) * u);
    }

    if (opts.shield) {
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = Math.max(2, u * 0.8);
      ctx.beginPath();
      ctx.arc(0, (torsoTopY + 2) * u, 11 * u, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Desenha obstáculos corporativos em pixel art.
   * x, y correspondem ao canto superior esquerdo do hitbox.
   */
  function drawObstacle(ctx, obs, time = 0) {
    ctx.save();
    const x = Math.round(obs.x);
    const y = Math.round(obs.y);
    const w = Math.round(obs.width);
    const h = Math.round(obs.height);
    const pulse = Math.sin(time * 12) > 0;

    switch (obs.id) {
      case 'bug': {
        // Bug vermelho gigante andando
        px(ctx, x + 6, y + 6, w - 12, h - 10, '#dc2626');
        px(ctx, x + 10, y + 2, w - 20, 8, '#991b1b');
        px(ctx, x + 12, y + 4, 6, 4, '#fef08a');
        px(ctx, x + w - 18, y + 4, 6, 4, '#fef08a');
        // Patinhas
        const legOff = pulse ? 3 : -2;
        for (let i = 0; i < 3; i++) {
          px(ctx, x, y + 10 + i * 7 + (i % 2 ? legOff : -legOff) * 0.4, 7, 4, '#450a0a');
          px(ctx, x + w - 7, y + 10 + i * 7 - (i % 2 ? legOff : -legOff) * 0.4, 7, 4, '#450a0a');
        }
        // Antenas
        px(ctx, x + 10, y - 4, 3, 7, '#fca5a5');
        px(ctx, x + w - 13, y - 4, 3, 7, '#fca5a5');
        break;
      }

      case 'tickets': {
        // Pilha de chamados coloridos (Jira vibes)
        const colors = ['#38bdf8', '#facc15', '#fb923c', '#f87171', '#e2e8f0'];
        const layers = 5;
        const lh = h / layers;
        for (let i = 0; i < layers; i++) {
          const offset = (i % 2 === 0) ? 0 : 4;
          px(ctx, x + offset, y + i * lh, w - 4, lh - 1, colors[i % colors.length]);
          px(ctx, x + offset + 4, y + i * lh + 3, w - 16, 2, '#0f172a');
        }
        break;
      }

      case 'scope': {
        // Caixa "FORA DO ESCOPO"
        px(ctx, x, y, w, h, '#b45309');
        px(ctx, x + 3, y + 3, w - 6, h - 6, '#f59e0b');
        px(ctx, x + 2, y + h / 2 - 2, w - 4, 4, '#78350f');
        px(ctx, x + w / 2 - 2, y + 2, 4, h - 4, '#78350f');
        px(ctx, x + 8, y - 6, w - 16, 8, '#fef08a');
        px(ctx, x + 11, y - 4, w - 22, 4, '#dc2626');
        break;
      }

      case 'teams': {
        // Notificação do Teams voadora (roxa)
        px(ctx, x, y, w, h, '#4f46e5');
        px(ctx, x + 3, y + 3, w - 6, h - 6, '#6366f1');
        px(ctx, x + 6, y + 7, 14, 14, '#ffffff');
        px(ctx, x + 9, y + 10, 8, 8, '#4f46e5');
        px(ctx, x + 24, y + 9, w - 32, 4, '#e0e7ff');
        px(ctx, x + 24, y + 17, w - 38, 4, '#c7d2fe');
        // Bolinha de alerta
        px(ctx, x + w - 10, y - 4, 12, 12, pulse ? '#ef4444' : '#f87171');
        break;
      }

      case 'meeting': {
        // Reunião voadora (tela de call com asas)
        px(ctx, x + 6, y + 4, w - 12, h - 8, '#1e293b');
        px(ctx, x + 9, y + 7, w - 18, h - 14, '#0ea5e9');
        px(ctx, x + 12, y + 10, 10, 10, '#fde68a');
        px(ctx, x + 26, y + 10, 10, 10, '#fca5a5');
        // Asinhas batendo
        const wingY = pulse ? y - 6 : y + 4;
        px(ctx, x - 4, wingY, 12, 8, '#f8fafc');
        px(ctx, x + w - 8, wingY, 12, 8, '#f8fafc');
        break;
      }

      case 'client': {
        // Cliente enfurecido correndo
        px(ctx, x + 10, y + 2, 20, 16, '#f6c8a4');
        px(ctx, x + 10, y, 20, 6, '#451a03'); // cabelo
        px(ctx, x + 13, y + 8, 4, 4, '#dc2626'); // olho vermelho bravo
        px(ctx, x + 21, y + 8, 4, 4, '#dc2626');
        px(ctx, x + 13, y + 14, 12, 3, '#7f1d1d'); // boca brava
        px(ctx, x + 8, y + 18, 24, 22, '#1e293b'); // terno
        px(ctx, x + 18, y + 18, 4, 14, '#ef4444'); // gravata
        px(ctx, x + 9, y + 40, 8, 14, '#0f172a');
        px(ctx, x + 23, y + 40, 8, 14, '#0f172a');
        // Fumaça de raiva
        px(ctx, x + 4, y - 6 + (pulse ? -2 : 0), 8, 6, '#ef4444');
        break;
      }

      case 'docs': {
        // Documentação desatualizada (fichário empoeirado voando)
        px(ctx, x, y + 4, w, h - 6, '#78716c');
        px(ctx, x + 4, y, w - 8, h - 4, '#d6d3d1');
        px(ctx, x + 8, y + 8, w - 16, 4, '#57534e');
        px(ctx, x + 8, y + 16, w - 22, 4, '#57534e');
        // Teia/poeira
        px(ctx, x + w - 14, y - 3, 10, 10, '#a8a29e');
        break;
      }

      case 'deploy': {
        // Erro de deploy (placa vermelha 500)
        px(ctx, x, y, w, h, pulse ? '#dc2626' : '#991b1b');
        px(ctx, x + 4, y + 4, w - 8, h - 8, '#1f2937');
        ctx.fillStyle = '#fca5a5';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('500', x + w / 2, y + h / 2 + 4);
        break;
      }

      case 'server': {
        // Rack de servidor em chamas
        px(ctx, x + 4, y + 8, w - 8, h - 8, '#1f2937');
        px(ctx, x + 8, y + 14, w - 16, 8, '#0f172a');
        px(ctx, x + 8, y + 26, w - 16, 8, '#0f172a');
        px(ctx, x + 8, y + 38, w - 16, 8, '#0f172a');
        px(ctx, x + 11, y + 17, 4, 4, pulse ? '#ef4444' : '#22c55e');
        px(ctx, x + 11, y + 29, 4, 4, '#facc15');
        px(ctx, x + 11, y + 41, 4, 4, '#ef4444');
        // Fogo animado no topo
        const fh = pulse ? 18 : 13;
        px(ctx, x + 6, y + 8 - fh, w - 12, fh, '#ef4444');
        px(ctx, x + 11, y + 8 - fh + 5, w - 22, fh - 4, '#facc15');
        break;
      }

      case 'deadline': {
        // Prazo impossível (despertador vermelho veloz)
        px(ctx, x + 6, y + 6, w - 12, h - 8, '#991b1b');
        px(ctx, x + 10, y + 10, w - 20, h - 16, '#fef2f2');
        // Ponteiros
        px(ctx, x + w / 2 - 2, y + 14, 4, 11, '#0f172a');
        px(ctx, x + w / 2 - 2, y + 21, pulse ? 10 : -8, 3, '#dc2626');
        // Sininhos
        px(ctx, x + 2, y + (pulse ? 0 : 2), 10, 8, '#facc15');
        px(ctx, x + w - 12, y + (pulse ? 2 : 0), 10, 8, '#facc15');
        break;
      }
    }

    ctx.restore();
  }

  return {
    drawCharacter,
    drawObstacle
  };
})();
