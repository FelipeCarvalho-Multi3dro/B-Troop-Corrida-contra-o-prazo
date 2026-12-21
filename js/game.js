window.BTroop = window.BTroop || {};

BTroop.Game = (function () {
  const WIDTH = 960;
  const HEIGHT = 540;
  const GROUND_Y = 442;
  const PLAYER_X = 160;
  const BASE_SPEED = 365;
  const GRAVITY = 2100;
  const JUMP_VEL = -760;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTs = 0;
  let onStateChange = null;
  let onBanner = null;
  let onGameOver = null;

  const state = {
    mode: 'title', // 'title' | 'playing' | 'paused' | 'gameover'
    character: BTroop.DATA.characters[0],
    score: 0,
    phase: BTroop.DATA.phases[0],
    speed: BASE_SPEED,
    speedMult: 1,
    scroll: 0,
    time: 0,
    shake: 0,

    // Jogador (hitbox justa e igual para TODOS os personagens)
    player: {
      y: GROUND_Y,
      vy: 0,
      onGround: true,
      ducking: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      animState: 'run',
      specialAnimTimer: 0,
      invulnTimer: 0,
      slamPending: false
    },

    // Habilidade especial
    cooldownRemaining: 0,
    shieldActive: false, // Manza
    ghostTimer: 0,       // Bia
    rageTimer: 0,        // Lins
    slowTimer: 0,        // Felipe
    pacocaTimer: 0,      // Lucão

    // Entidades
    obstacles: [],
    projectiles: [],
    waves: [],
    particles: [],
    floatingTexts: [],
    spawnTimer: 1.2,

    // Eventos aleatórios
    eventTimer: 14,
    activeEvent: null,
    eventTimeLeft: 0,

    // Metadados de partida
    personalBest: 0,
    globalBest: 0,
    killerObstacle: null,
    linsClientWarned: false
  };

  function init(canvasEl, callbacks = {}) {
    canvas = canvasEl;
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    onStateChange = callbacks.onStateChange || null;
    onBanner = callbacks.onBanner || null;
    onGameOver = callbacks.onGameOver || null;

    if (!rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function start(characterId) {
    const ch = BTroop.DATA.getCharacter(characterId);
    const saved = BTroop.Storage.load();
    const cStats = BTroop.Storage.getCharStats(ch.id);

    state.mode = 'playing';
    state.character = ch;
    state.score = 0;
    state.phase = BTroop.DATA.phases[0];
    state.speed = BASE_SPEED;
    state.speedMult = 1;
    state.scroll = 0;
    state.shake = 0;

    state.player = {
      y: GROUND_Y,
      vy: 0,
      onGround: true,
      ducking: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      animState: 'run',
      specialAnimTimer: 0,
      invulnTimer: 0,
      slamPending: false
    };

    state.cooldownRemaining = 0;
    state.shieldActive = false;
    state.ghostTimer = 0;
    state.rageTimer = 0;
    state.slowTimer = 0;
    state.pacocaTimer = 0;

    state.obstacles = [];
    state.projectiles = [];
    state.waves = [];
    state.particles = [];
    state.floatingTexts = [];
    state.spawnTimer = 1.1;

    state.eventTimer = 15 + Math.random() * 6;
    state.activeEvent = null;
    state.eventTimeLeft = 0;

    state.personalBest = cStats.best;
    state.globalBest = saved.globalBest;
    state.killerObstacle = null;
    state.linsClientWarned = false;

    BTroop.Storage.setLastCharacter(ch.id);

    // Easter egg rápido no início
    if (ch.id === 'cesar') {
      spawnText(PLAYER_X + 20, GROUND_Y - 95, 'Cadê o multiplayer?!', '#93c5fd', 1.8);
    } else if (ch.id === 'manza') {
      spawnText(PLAYER_X + 20, GROUND_Y - 95, '*CREC* Minha coluna...', '#fca5a5', 1.6);
    } else if (ch.id === 'felipe') {
      spawnText(PLAYER_X + 20, GROUND_Y - 95, 'Uai, bora!', '#fde047', 1.4);
    }

    if (onBanner) onBanner('FASE 1 • PLANNING', state.phase.message, '#4ade80');
    if (onStateChange) onStateChange(getSnapshot());
  }

  function setModeTitle() {
    state.mode = 'title';
    state.phase = BTroop.DATA.phases[0];
    state.activeEvent = null;
    state.obstacles = [];
    state.projectiles = [];
    state.waves = [];
    state.particles = [];
    state.floatingTexts = [];
  }

  function togglePause() {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      BTroop.Audio.click();
      return true;
    }
    if (state.mode === 'paused') {
      state.mode = 'playing';
      lastTs = performance.now();
      BTroop.Audio.click();
      return false;
    }
    return false;
  }

  function requestJump() {
    if (state.mode !== 'playing') return;
    state.player.jumpBuffer = 0.13;
  }

  function setDuck(active) {
    if (state.mode !== 'playing') return;
    const wasDuck = state.player.ducking;
    state.player.ducking = Boolean(active);
    if (active && !wasDuck) {
      BTroop.Audio.duck();
      // Fast-fall se estiver no ar
      if (!state.player.onGround && state.player.vy < 480) {
        state.player.vy = 620;
      }
    }
  }

  function useAbility() {
    if (state.mode !== 'playing') return;
    if (state.cooldownRemaining > 0) return;

    const ch = state.character;
    state.cooldownRemaining = ch.cooldown;
    state.player.specialAnimTimer = 0.55;
    BTroop.Audio.ability(ch.id);

    switch (ch.id) {
      case 'morgan': {
        // Dispara 3 linhas de código
        const snippets = ['if(bug)fix()', 'LEGACY++;', 'git push -f'];
        snippets.forEach((txt, idx) => {
          state.projectiles.push({
            x: PLAYER_X + 26 - idx * 38,
            y: GROUND_Y - 46 - idx * 12,
            w: 108,
            h: 22,
            vx: 620,
            text: txt
          });
        });
        spawnText(PLAYER_X + 24, GROUND_Y - 96, 'SENIORIDADE SUPREMA!', '#38bdf8', 1.4);
        break;
      }

      case 'bia': {
        state.ghostTimer = 3.2;
        spawnBurst(PLAYER_X, state.player.y - 34, '#a3e635', 16);
        spawnText(PLAYER_X + 10, GROUND_Y - 96, 'SAÍ DA REUNIÃO!', '#a3e635', 1.5);
        break;
      }

      case 'cesar': {
        state.player.vy = JUMP_VEL * 1.28;
        state.player.onGround = false;
        state.player.slamPending = true;
        spawnBurst(PLAYER_X, state.player.y - 10, '#60a5fa', 12);
        spawnText(PLAYER_X + 10, GROUND_Y - 104, 'ENTERRADA SUPREMA!', '#60a5fa', 1.5);
        break;
      }

      case 'manza': {
        state.shieldActive = true;
        spawnBurst(PLAYER_X, state.player.y - 32, '#4ade80', 18);
        spawnText(PLAYER_X + 10, GROUND_Y - 96, 'ATESTADO MÉDICO!', '#4ade80', 1.5);
        break;
      }

      case 'felipe': {
        state.slowTimer = 4.6;
        spawnBurst(PLAYER_X, state.player.y - 36, '#facc15', 14);
        spawnText(PLAYER_X + 10, GROUND_Y - 96, 'SOSSEGO MINEIRO, SÔ!', '#facc15', 1.5);
        break;
      }

      case 'lins': {
        state.rageTimer = 3.6;
        state.shake = 7;
        spawnBurst(PLAYER_X, state.player.y - 32, '#fb923c', 22);
        spawnText(PLAYER_X + 10, GROUND_Y - 96, 'FÚRIA DO CLIENTE!', '#fb923c', 1.5);
        break;
      }

      case 'bruninha': {
        state.waves.push({
          x: PLAYER_X,
          y: state.player.y - 32,
          radius: 16,
          maxRadius: 960,
          alpha: 1,
          color: '#2dd4bf'
        });
        const count = state.obstacles.length;
        state.obstacles.forEach((o) => spawnBurst(o.x + o.width / 2, o.y + o.height / 2, '#2dd4bf', 10));
        state.obstacles = [];
        state.shake = 9;
        spawnText(PLAYER_X + 30, GROUND_Y - 102, count > 0 ? 'DEIXA QUE EU RESOLVO!' : 'TÁ RESOLVIDO!', '#2dd4bf', 1.6);
        break;
      }

      case 'lucao': {
        state.pacocaTimer = 4.8;
        spawnBurst(PLAYER_X, state.player.y - 34, '#c084fc', 24);
        spawnText(PLAYER_X + 10, GROUND_Y - 100, 'OVERDOSE DE PAÇOCA! 2X', '#e879f9', 1.6);
        break;
      }
    }
  }

  function spawnBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 220;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 3 + Math.random() * 5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function spawnText(x, y, text, color = '#fff', duration = 1.2) {
    state.floatingTexts.push({ x, y, text, color, life: duration, maxLife: duration });
  }

  function getPlayerHitbox() {
    // Hitbox justa e idêntica para todos os personagens (independente da altura visual)
    const w = 30;
    const h = state.player.ducking ? 30 : 54;
    return {
      x: PLAYER_X - w / 2,
      y: state.player.y - h,
      w,
      h
    };
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function spawnObstacle() {
    const phaseIndex = BTroop.DATA.phases.indexOf(state.phase);
    let pool = BTroop.DATA.obstacles.filter((o) => o.minPhase <= phaseIndex);
    if (state.activeEvent && state.activeEvent.id === 'scope_change') {
      pool = BTroop.DATA.obstacles; // libera tudo no caos!
    }
    const tpl = pool[Math.floor(Math.random() * pool.length)];

    const y = tpl.type === 'air'
      ? GROUND_Y - tpl.airHeight - tpl.height
      : GROUND_Y - tpl.height;

    const obs = {
      id: tpl.id,
      name: tpl.name,
      type: tpl.type,
      x: WIDTH + 40,
      y,
      baseY: y,
      width: tpl.width,
      height: tpl.height,
      bob: Boolean(tpl.bob),
      bobOffset: Math.random() * Math.PI * 2,
      speedBonus: tpl.speedBonus || 0
    };

    state.obstacles.push(obs);

    // Easter egg do Lins reclamando do cliente
    if (state.character.id === 'lins' && obs.id === 'client' && !state.linsClientWarned) {
      state.linsClientWarned = true;
      spawnText(PLAYER_X + 20, GROUND_Y - 102, 'O cliente pediu isso mesmo?!', '#fb923c', 1.6);
    }
  }

  function triggerRandomEvent() {
    const ev = BTroop.DATA.events[Math.floor(Math.random() * BTroop.DATA.events.length)];
    state.activeEvent = ev;
    state.eventTimeLeft = ev.duration;
    BTroop.Audio.eventAlert();

    if (ev.id === 'coffee') {
      state.cooldownRemaining = 0;
      spawnBurst(PLAYER_X, state.player.y - 34, '#fbbf24', 18);
    } else if (ev.id === 'bruninha_in') {
      state.obstacles.forEach((o) => spawnBurst(o.x + o.width / 2, o.y + o.height / 2, '#2dd4bf', 8));
      state.obstacles = [];
    }

    if (onBanner) onBanner(`EVENTO • ${ev.name.toUpperCase()}`, ev.desc, ev.color);
  }

  function update(dt) {
    state.time += dt;

    if (state.mode === 'title') {
      state.scroll += 120 * dt;
      return;
    }

    if (state.mode !== 'playing') return;

    // Timers de habilidade e status
    if (state.cooldownRemaining > 0) state.cooldownRemaining = Math.max(0, state.cooldownRemaining - dt);
    if (state.player.specialAnimTimer > 0) state.player.specialAnimTimer = Math.max(0, state.player.specialAnimTimer - dt);
    if (state.player.invulnTimer > 0) state.player.invulnTimer = Math.max(0, state.player.invulnTimer - dt);
    if (state.ghostTimer > 0) state.ghostTimer = Math.max(0, state.ghostTimer - dt);
    if (state.rageTimer > 0) state.rageTimer = Math.max(0, state.rageTimer - dt);
    if (state.slowTimer > 0) state.slowTimer = Math.max(0, state.slowTimer - dt);
    if (state.pacocaTimer > 0) state.pacocaTimer = Math.max(0, state.pacocaTimer - dt);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);

    // Eventos aleatórios
    if (state.activeEvent) {
      state.eventTimeLeft -= dt;
      if (state.eventTimeLeft <= 0) {
        state.activeEvent = null;
      }
    } else {
      state.eventTimer -= dt;
      if (state.eventTimer <= 0) {
        triggerRandomEvent();
        state.eventTimer = 17 + Math.random() * 8;
      }
    }

    // Cálculo de velocidade e fase
    const newPhase = BTroop.DATA.getPhase(state.score);
    if (newPhase.id !== state.phase.id) {
      state.phase = newPhase;
      BTroop.Audio.phaseUp();
      if (onBanner) onBanner(`NOVA FASE • ${newPhase.name.toUpperCase()}`, newPhase.message, newPhase.badgeBg);
    }

    let mult = state.phase.speedMult + Math.min(0.45, state.score / 9000);
    if (state.slowTimer > 0) mult *= 0.52;
    if (state.activeEvent && state.activeEvent.id === 'daily') mult *= 0.65;
    if (state.activeEvent && state.activeEvent.id === 'prod_bug') mult *= 1.18;

    state.speedMult = mult;
    state.speed = BASE_SPEED * mult;
    state.scroll += state.speed * dt;

    // Pontuação (multiplicador 2x se Paçoca do Lucão ou evento Paçoca)
    let scoreMult = 1;
    if (state.pacocaTimer > 0) scoreMult *= 2;
    if (state.activeEvent && state.activeEvent.id === 'pacoca') scoreMult *= 2;
    state.score += (state.speed * 0.055 * scoreMult) * dt;

    // Física do jogador (coyote time + jump buffer)
    if (state.player.onGround) {
      state.player.coyoteTimer = 0.09;
    } else {
      state.player.coyoteTimer = Math.max(0, state.player.coyoteTimer - dt);
    }

    if (state.player.jumpBuffer > 0) {
      state.player.jumpBuffer = Math.max(0, state.player.jumpBuffer - dt);
      if (state.player.coyoteTimer > 0) {
        state.player.vy = JUMP_VEL;
        state.player.onGround = false;
        state.player.coyoteTimer = 0;
        state.player.jumpBuffer = 0;
        BTroop.Audio.jump();
        spawnBurst(PLAYER_X, GROUND_Y, '#cbd5e1', 6);
      }
    }

    state.player.vy += GRAVITY * dt;
    state.player.y += state.player.vy * dt;

    if (state.player.y >= GROUND_Y) {
      state.player.y = GROUND_Y;
      if (!state.player.onGround && state.player.slamPending) {
        // Enterrada Suprema do Cesar!
        state.player.slamPending = false;
        state.shake = 11;
        BTroop.Audio.destroy();
        state.waves.push({
          x: PLAYER_X,
          y: GROUND_Y - 12,
          radius: 12,
          maxRadius: 270,
          alpha: 1,
          color: '#60a5fa'
        });
        state.obstacles = state.obstacles.filter((o) => {
          const dist = Math.abs((o.x + o.width / 2) - PLAYER_X);
          if (dist < 260) {
            spawnBurst(o.x + o.width / 2, o.y + o.height / 2, '#60a5fa', 12);
            return false;
          }
          return true;
        });
        spawnText(PLAYER_X + 20, GROUND_Y - 82, 'SLAM!', '#60a5fa', 1.0);
      }
      state.player.vy = 0;
      state.player.onGround = true;
    }

    // Estado de animação
    if (state.player.specialAnimTimer > 0) state.player.animState = 'special';
    else if (!state.player.onGround) state.player.animState = 'jump';
    else if (state.player.ducking) state.player.animState = 'duck';
    else state.player.animState = 'run';

    // Spawner de obstáculos (garante intervalos sempre superáveis)
    const noObstaclesEvent = state.activeEvent && (state.activeEvent.id === 'approved' || state.activeEvent.id === 'bruninha_in');
    if (!noObstaclesEvent) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnObstacle();
        const minGapTime = Math.max(0.72, 1.48 - (mult - 1) * 0.42);
        const randomExtra = Math.random() * 0.68;
        const speedPenalty = (state.activeEvent && state.activeEvent.id === 'scope_change') ? 0.78 : 1;
        state.spawnTimer = (minGapTime + randomExtra) * speedPenalty;
      }
    }

    // Projéteis (Morgan)
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const proj = state.projectiles[i];
      proj.x += proj.vx * dt;
      if (proj.x > WIDTH + 120) {
        state.projectiles.splice(i, 1);
        continue;
      }
      for (let j = state.obstacles.length - 1; j >= 0; j--) {
        const obs = state.obstacles[j];
        if (rectsOverlap(proj, { x: obs.x, y: obs.y, w: obs.width, h: obs.height })) {
          spawnBurst(obs.x + obs.width / 2, obs.y + obs.height / 2, '#4ade80', 12);
          BTroop.Audio.destroy();
          state.obstacles.splice(j, 1);
          state.score += 15;
          spawnText(obs.x, obs.y, 'REFATORADO!', '#4ade80', 0.8);
        }
      }
    }

    // Obstáculos e colisão
    const pBox = getPlayerHitbox();
    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const obs = state.obstacles[i];
      obs.x -= (state.speed + obs.speedBonus) * dt;
      if (obs.bob) {
        obs.y = obs.baseY + Math.sin(state.time * 5 + obs.bobOffset) * 10;
      }
      if (obs.x + obs.width < -60) {
        state.obstacles.splice(i, 1);
        continue;
      }

      const oBox = { x: obs.x + 5, y: obs.y + 4, w: obs.width - 10, h: obs.height - 6 };
      if (rectsOverlap(pBox, oBox)) {
        // Imunidades: Bia fantasma, invuln frames
        if (state.ghostTimer > 0 || state.player.invulnTimer > 0) continue;

        // Lins Fúria ou Lucão Paçoca destroem obstáculos no impacto!
        if (state.rageTimer > 0 || state.pacocaTimer > 0) {
          spawnBurst(obs.x + obs.width / 2, obs.y + obs.height / 2, state.rageTimer > 0 ? '#fb923c' : '#c084fc', 14);
          BTroop.Audio.destroy();
          state.obstacles.splice(i, 1);
          state.score += 20;
          state.shake = 5;
          continue;
        }

        // Escudo Atestado Médico (Manza)
        if (state.shieldActive) {
          state.shieldActive = false;
          state.player.invulnTimer = 1.6;
          BTroop.Audio.shieldSave();
          spawnBurst(obs.x + obs.width / 2, obs.y + obs.height / 2, '#4ade80', 18);
          state.obstacles.splice(i, 1);
          state.shake = 7;
          spawnText(PLAYER_X + 20, GROUND_Y - 94, 'SALVO PELO ATESTADO!', '#4ade80', 1.5);
          continue;
        }

        // Colisão fatal
        triggerGameOver(obs.name);
        return;
      }
    }

    // Ondas de choque
    for (let i = state.waves.length - 1; i >= 0; i--) {
      const wv = state.waves[i];
      wv.radius += 1100 * dt;
      wv.alpha = 1 - wv.radius / wv.maxRadius;
      if (wv.radius >= wv.maxRadius) state.waves.splice(i, 1);
    }

    // Partículas
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 600 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    // Textos flutuantes
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 36 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    if (onStateChange) onStateChange(getSnapshot());
  }

  function triggerGameOver(obstacleName) {
    state.mode = 'gameover';
    state.killerObstacle = obstacleName;
    state.player.animState = 'defeat';
    state.shake = 12;
    BTroop.Audio.gameOver();

    const finalScore = Math.floor(state.score);
    const saved = BTroop.Storage.recordRun(state.character.id, finalScore);

    if (saved.isNewGlobal || saved.isNewPersonal) {
      BTroop.Audio.newRecord();
    }

    if (onGameOver) {
      onGameOver({
        character: state.character,
        score: finalScore,
        phase: state.phase,
        obstacleName,
        personalBest: saved.personalBest,
        globalBest: saved.globalBest,
        isNewRecord: saved.isNewPersonal || saved.isNewGlobal
      });
    }
  }

  function render() {
    if (!ctx) return;
    ctx.save();

    if (state.shake > 0) {
      const sx = (Math.random() - 0.5) * state.shake * 2;
      const sy = (Math.random() - 0.5) * state.shake * 2;
      ctx.translate(sx, sy);
    }

    BTroop.Renderer.drawBackground(ctx, WIDTH, HEIGHT, GROUND_Y, state.scroll, state.phase, state.time, state);

    if (state.mode === 'title') {
      BTroop.Renderer.drawTitleSquad(ctx, WIDTH, GROUND_Y, state.time);
    } else {
      // Obstáculos
      for (const obs of state.obstacles) {
        BTroop.Sprites.drawObstacle(ctx, obs, state.time);
      }

      // Personagem do jogador
      const alpha = state.ghostTimer > 0 ? 0.35 : (state.player.invulnTimer > 0 && Math.sin(state.time * 30) > 0 ? 0.5 : 1);
      const auraColor = state.rageTimer > 0 ? '#fb923c' : (state.pacocaTimer > 0 ? '#e879f9' : null);

      BTroop.Sprites.drawCharacter(
        ctx,
        state.character.id,
        PLAYER_X,
        state.player.y,
        3.1 * (state.character.heightScale || 1),
        state.player.animState,
        state.time,
        { alpha, shadow: state.player.onGround, shield: state.shieldActive, auraColor }
      );

      // Efeitos
      BTroop.Renderer.drawEffects(ctx, state);
    }

    ctx.restore();
  }

  function loop(ts) {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function getSnapshot() {
    const ch = state.character;
    const readyPct = ch.cooldown > 0 ? Math.max(0, Math.min(1, 1 - state.cooldownRemaining / ch.cooldown)) : 1;
    return {
      mode: state.mode,
      character: ch,
      score: Math.floor(state.score),
      personalBest: Math.max(state.personalBest, Math.floor(state.score)),
      globalBest: Math.max(state.globalBest, Math.floor(state.score)),
      phase: state.phase,
      speedMult: state.speedMult,
      abilityPct: readyPct,
      cooldownRemaining: state.cooldownRemaining,
      shieldActive: state.shieldActive,
      ghostActive: state.ghostTimer > 0,
      rageActive: state.rageTimer > 0,
      slowActive: state.slowTimer > 0,
      pacocaActive: state.pacocaTimer > 0,
      activeEvent: state.activeEvent
    };
  }

  return {
    init,
    start,
    setModeTitle,
    togglePause,
    requestJump,
    setDuck,
    useAbility,
    getSnapshot
  };
})();
