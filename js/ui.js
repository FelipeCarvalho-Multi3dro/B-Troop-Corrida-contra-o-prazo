window.BTroop = window.BTroop || {};

BTroop.UI = (function () {
  const els = {};
  let selectedCharId = BTroop.Storage.load().lastCharacter || 'morgan';
  let previewAnimId = null;
  let previewTime = 0;
  let bannerTimer = null;
  let titleBubbleTimer = null;
  let confetti = [];
  let confettiId = null;

  function cacheElements() {
    const ids = [
      'game-canvas', 'fx-canvas', 'btn-audio-global', 'audio-icon',
      'screen-title', 'screen-select', 'screen-hud', 'screen-pause',
      'screen-gameover', 'screen-records', 'screen-howto',
      'btn-play', 'btn-records', 'btn-howto', 'title-best-score', 'title-easter-bubble',
      'btn-select-back', 'character-grid', 'detail-canvas', 'detail-role',
      'detail-name', 'detail-title', 'detail-best', 'detail-desc',
      'detail-ability-name', 'detail-ability-desc', 'detail-cooldown', 'detail-quote',
      'btn-start-game',
      'hud-portrait', 'hud-char-name', 'hud-phase', 'hud-ability-bar', 'hud-ability-text',
      'hud-score', 'hud-best-personal', 'hud-best-global', 'hud-speed',
      'btn-pause', 'hud-status-chips', 'hud-banner', 'banner-tag', 'banner-text',
      'touch-duck', 'touch-jump', 'touch-special',
      'btn-resume', 'btn-pause-restart', 'btn-pause-select', 'btn-pause-menu',
      'new-record-badge', 'gameover-canvas', 'gameover-quote', 'go-score',
      'go-best', 'go-phase', 'go-obstacle', 'btn-retry', 'btn-go-select', 'btn-go-menu',
      'btn-records-back', 'btn-clear-records', 'rec-global-best', 'rec-total-games',
      'rec-most-played', 'records-ranking', 'btn-howto-back'
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  function showScreen(name) {
    const map = {
      title: els['screen-title'],
      select: els['screen-select'],
      hud: els['screen-hud'],
      pause: els['screen-pause'],
      gameover: els['screen-gameover'],
      records: els['screen-records'],
      howto: els['screen-howto']
    };
    Object.values(map).forEach((s) => s.classList.remove('active'));
    if (map[name]) map[name].classList.add('active');
    if (name === 'pause' || name === 'gameover') {
      els['screen-hud'].classList.add('active');
    }
  }

  function updateAudioIcon() {
    els['audio-icon'].textContent = BTroop.Audio.isMuted() ? '🔇' : '🔊';
  }

  function drawPortraitToCanvas(canvas, charId, scale = 2.2, state = 'idle', time = 0) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    BTroop.Sprites.drawCharacter(ctx, charId, canvas.width / 2, canvas.height - 10, scale, state, time, { shadow: false });
  }

  function renderCharacterGrid() {
    els['character-grid'].innerHTML = '';
    BTroop.DATA.characters.forEach((c) => {
      const stats = BTroop.Storage.getCharStats(c.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'char-card' + (c.id === selectedCharId ? ' selected' : '');
      card.dataset.id = c.id;

      const cv = document.createElement('canvas');
      cv.width = 68;
      cv.height = 68;
      drawPortraitToCanvas(cv, c.id, 2.0, 'idle', 0);

      const nm = document.createElement('div');
      nm.className = 'char-card-name';
      nm.textContent = c.name;

      const rl = document.createElement('div');
      rl.className = 'char-card-role';
      rl.textContent = c.role;

      const bs = document.createElement('div');
      bs.className = 'char-card-best';
      bs.textContent = `${stats.best} PTS`;

      card.append(cv, nm, rl, bs);
      card.addEventListener('click', () => {
        selectedCharId = c.id;
        BTroop.Audio.click();
        if (c.id === 'lucao') BTroop.Audio.guitarRiff();
        renderCharacterGrid();
        updateCharacterDetail();
      });
      els['character-grid'].appendChild(card);
    });
  }

  function updateCharacterDetail() {
    const c = BTroop.DATA.getCharacter(selectedCharId);
    const stats = BTroop.Storage.getCharStats(c.id);
    els['detail-role'].textContent = c.role;
    els['detail-name'].textContent = c.name;
    els['detail-title'].textContent = c.title;
    els['detail-best'].textContent = stats.best;
    els['detail-desc'].textContent = c.description;
    els['detail-ability-name'].textContent = c.abilityName;
    els['detail-ability-desc'].textContent = c.abilityDesc;
    els['detail-cooldown'].textContent = c.cooldown.toFixed(1).replace('.', ',');
    els['detail-quote'].textContent = `"${c.quotes[0]}"`;
  }

  function startPreviewLoop() {
    if (previewAnimId) return;
    function tick() {
      previewTime += 0.032;
      if (els['screen-select'].classList.contains('active')) {
        drawPortraitToCanvas(els['detail-canvas'], selectedCharId, 3.6, 'idle', previewTime);
      }
      if (els['screen-gameover'].classList.contains('active')) {
        drawPortraitToCanvas(els['gameover-canvas'], selectedCharId, 3.4, 'defeat', previewTime);
      }
      previewAnimId = requestAnimationFrame(tick);
    }
    previewAnimId = requestAnimationFrame(tick);
  }

  function showBanner(tag, text, color = '#facc15') {
    if (bannerTimer) clearTimeout(bannerTimer);
    els['banner-tag'].textContent = tag;
    els['banner-tag'].style.color = color;
    els['banner-text'].textContent = text;
    els['hud-banner'].style.borderColor = color;
    els['hud-banner'].classList.remove('hidden');
    bannerTimer = setTimeout(() => {
      els['hud-banner'].classList.add('hidden');
    }, 3100);
  }

  function updateHUD(snap) {
    els['hud-char-name'].textContent = snap.character.name.toUpperCase();
    els['hud-phase'].textContent = snap.phase.name.toUpperCase();
    els['hud-phase'].style.background = snap.phase.badgeBg;
    els['hud-score'].textContent = String(snap.score).padStart(5, '0');
    els['hud-best-personal'].textContent = snap.personalBest;
    els['hud-best-global'].textContent = snap.globalBest;
    els['hud-speed'].textContent = `${snap.speedMult.toFixed(1)}x`;

    const pct = Math.round(snap.abilityPct * 100);
    els['hud-ability-bar'].style.width = `${pct}%`;
    if (pct >= 100) {
      els['hud-ability-bar'].classList.add('ready');
      els['hud-ability-text'].textContent = 'PRONTO';
    } else {
      els['hud-ability-bar'].classList.remove('ready');
      els['hud-ability-text'].textContent = `${snap.cooldownRemaining.toFixed(1)}s`;
    }

    const chips = [];
    if (snap.shieldActive) chips.push('<span class="status-chip" style="border-color:#4ade80;color:#4ade80">🛡 ATESTADO</span>');
    if (snap.ghostActive) chips.push('<span class="status-chip" style="border-color:#a3e635;color:#a3e635">👻 AUSENTE</span>');
    if (snap.rageActive) chips.push('<span class="status-chip" style="border-color:#fb923c;color:#fb923c">🔥 FÚRIA</span>');
    if (snap.slowActive) chips.push('<span class="status-chip" style="border-color:#facc15;color:#facc15">☕ SOSSEGO</span>');
    if (snap.pacocaActive) chips.push('<span class="status-chip" style="border-color:#e879f9;color:#e879f9">🎸 PAÇOCA 2X</span>');
    if (snap.activeEvent) chips.push(`<span class="status-chip" style="border-color:${snap.activeEvent.color};color:${snap.activeEvent.color}">⚡ ${snap.activeEvent.name.toUpperCase()}</span>`);
    els['hud-status-chips'].innerHTML = chips.join('');
  }

  function renderRecords() {
    const saved = BTroop.Storage.load();
    const mostId = BTroop.Storage.getMostPlayedId();
    const mostChar = mostId ? BTroop.DATA.getCharacter(mostId) : null;

    els['rec-global-best'].textContent = `${saved.globalBest} PTS`;
    els['rec-total-games'].textContent = saved.totalGames;
    els['rec-most-played'].textContent = mostChar ? mostChar.name : '—';

    const list = BTroop.DATA.characters.map((c) => {
      const st = BTroop.Storage.getCharStats(c.id);
      return { char: c, best: st.best, plays: st.plays };
    }).sort((a, b) => b.best - a.best || b.plays - a.plays);

    els['records-ranking'].innerHTML = '';
    list.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'rank-row' + (idx === 0 && item.best > 0 ? ' top1' : '');

      const pos = document.createElement('div');
      pos.className = 'rank-pos';
      pos.textContent = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}º`;

      const cv = document.createElement('canvas');
      cv.width = 40;
      cv.height = 40;
      drawPortraitToCanvas(cv, item.char.id, 1.35, 'idle', 0);

      const info = document.createElement('div');
      info.innerHTML = `<div class="rank-name">${item.char.name}</div><div class="rank-title">${item.char.title}</div>`;

      const plays = document.createElement('div');
      plays.className = 'rank-plays';
      plays.textContent = `${item.plays}x`;

      const score = document.createElement('div');
      score.className = 'rank-score';
      score.textContent = `${item.best} PTS`;

      row.append(pos, cv, info, plays, score);
      els['records-ranking'].appendChild(row);
    });
  }

  function launchConfetti() {
    const cv = els['fx-canvas'];
    const ctx = cv.getContext('2d');
    const colors = ['#facc15', '#4ade80', '#38bdf8', '#f472b6', '#fb923c', '#fff'];
    confetti = Array.from({ length: 70 }, () => ({
      x: Math.random() * cv.width,
      y: -20 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 180,
      vy: 140 + Math.random() * 240,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    if (confettiId) cancelAnimationFrame(confettiId);
    function step() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      confetti.forEach((p) => {
        p.x += p.vx * 0.016;
        p.y += p.vy * 0.016;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
      confetti = confetti.filter((p) => p.y < cv.height + 20);
      if (confetti.length > 0) confettiId = requestAnimationFrame(step);
    }
    step();
  }

  function handleGameOver(info) {
    const q = info.character.quotes[Math.floor(Math.random() * info.character.quotes.length)];
    els['gameover-quote'].textContent = `"${q}"`;
    els['go-score'].textContent = `${info.score} PTS`;
    els['go-best'].textContent = `${info.personalBest} PTS`;
    els['go-phase'].textContent = info.phase.name;
    els['go-obstacle'].textContent = info.obstacleName;
    els['title-best-score'].textContent = info.globalBest;

    if (info.isNewRecord && info.score > 0) {
      els['new-record-badge'].classList.remove('hidden');
      launchConfetti();
    } else {
      els['new-record-badge'].classList.add('hidden');
    }

    drawPortraitToCanvas(els['gameover-canvas'], info.character.id, 3.4, 'defeat', 0);
    showScreen('gameover');
  }

  function startTitleEasterEggLoop() {
    const lines = [
      'Bruninha: "Gente, foco! A sprint não vai se entregar sozinha!"',
      'Cesar: "Peraí... não tem botão de multiplayer?"',
      'Morgan: "Na minha época isso aí rodava em produção sem medo."',
      'Bia: "Rapidinho, gente, só mais uma coisinha!"',
      'Felipe: "Uai... vou só ali passar um café."',
      'Lucão: "Alguém trouxe paçoca?"'
    ];
    let idx = 0;
    function cycle() {
      if (els['screen-title'].classList.contains('active')) {
        els['title-easter-bubble'].textContent = lines[idx % lines.length];
        els['title-easter-bubble'].classList.remove('hidden');
        idx++;
      }
      titleBubbleTimer = setTimeout(cycle, 4600);
    }
    setTimeout(cycle, 1600);
  }

  function startSelectedGame() {
    BTroop.Audio.click();
    drawPortraitToCanvas(els['hud-portrait'], selectedCharId, 1.5, 'idle', 0);
    showScreen('hud');
    BTroop.Game.start(selectedCharId);
  }

  function bindEvents() {
    els['btn-audio-global'].addEventListener('click', () => {
      BTroop.Audio.toggleMute();
      updateAudioIcon();
    });

    els['btn-play'].addEventListener('click', () => {
      BTroop.Audio.click();
      renderCharacterGrid();
      updateCharacterDetail();
      showScreen('select');
    });

    els['btn-select-back'].addEventListener('click', () => {
      BTroop.Audio.click();
      BTroop.Game.setModeTitle();
      showScreen('title');
    });

    els['btn-start-game'].addEventListener('click', startSelectedGame);

    els['btn-records'].addEventListener('click', () => {
      BTroop.Audio.click();
      renderRecords();
      showScreen('records');
    });

    els['btn-records-back'].addEventListener('click', () => {
      BTroop.Audio.click();
      showScreen('title');
    });

    els['btn-clear-records'].addEventListener('click', () => {
      if (confirm('Deseja limpar todos os recordes da B-Troop?')) {
        BTroop.Storage.clearRecords();
        els['title-best-score'].textContent = '0';
        renderRecords();
      }
    });

    els['btn-howto'].addEventListener('click', () => {
      BTroop.Audio.click();
      showScreen('howto');
    });

    els['btn-howto-back'].addEventListener('click', () => {
      BTroop.Audio.click();
      showScreen('title');
    });

    els['btn-pause'].addEventListener('click', () => {
      const paused = BTroop.Game.togglePause();
      showScreen(paused ? 'pause' : 'hud');
    });

    els['btn-resume'].addEventListener('click', () => {
      BTroop.Game.togglePause();
      showScreen('hud');
    });

    els['btn-pause-restart'].addEventListener('click', startSelectedGame);
    els['btn-retry'].addEventListener('click', startSelectedGame);

    const goSelect = () => {
      BTroop.Audio.click();
      renderCharacterGrid();
      updateCharacterDetail();
      showScreen('select');
    };
    els['btn-pause-select'].addEventListener('click', goSelect);
    els['btn-go-select'].addEventListener('click', goSelect);

    const goMenu = () => {
      BTroop.Audio.click();
      els['title-best-score'].textContent = BTroop.Storage.load().globalBest;
      BTroop.Game.setModeTitle();
      showScreen('title');
    };
    els['btn-pause-menu'].addEventListener('click', goMenu);
    els['btn-go-menu'].addEventListener('click', goMenu);

    // Teclado
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(code)) {
        e.preventDefault();
      }

      if (code === 'Escape') {
        const snap = BTroop.Game.getSnapshot();
        if (snap.mode === 'playing' || snap.mode === 'paused') {
          const paused = BTroop.Game.togglePause();
          showScreen(paused ? 'pause' : 'hud');
        }
        return;
      }

      if (code === 'KeyR' && els['screen-gameover'].classList.contains('active')) {
        startSelectedGame();
        return;
      }

      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        BTroop.Game.requestJump();
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        BTroop.Game.setDuck(true);
      } else if (code === 'KeyE') {
        BTroop.Game.useAbility();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        BTroop.Game.setDuck(false);
      }
    });

    // Touch controls
    els['touch-jump'].addEventListener('touchstart', (e) => {
      e.preventDefault();
      BTroop.Game.requestJump();
    });
    els['touch-special'].addEventListener('touchstart', (e) => {
      e.preventDefault();
      BTroop.Game.useAbility();
    });
    els['touch-duck'].addEventListener('touchstart', (e) => {
      e.preventDefault();
      BTroop.Game.setDuck(true);
    });
    els['touch-duck'].addEventListener('touchend', (e) => {
      e.preventDefault();
      BTroop.Game.setDuck(false);
    });
  }

  function init() {
    cacheElements();
    updateAudioIcon();
    els['title-best-score'].textContent = BTroop.Storage.load().globalBest;

    BTroop.Game.init(els['game-canvas'], {
      onStateChange: updateHUD,
      onBanner: showBanner,
      onGameOver: handleGameOver
    });

    bindEvents();
    startPreviewLoop();
    startTitleEasterEggLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { init };
})();
