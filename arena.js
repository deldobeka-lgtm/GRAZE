// Full-Screen 60 FPS Live Minimalist Arena with Basic White Player Circle & GRAZE Mechanic
window.GrazeArena = (() => {
  const ORB_PALETTE = [
    '#A8AEB8', '#C68B59', '#6CA6C8', '#9D82C4', '#5FB892', '#C9B374'
  ];

  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let enabled = true;
  let activeTab = 'hub';
  let rafId = null;
  let lastTs = 0;

  // Single basic white player circle (NO abilities, NO character swap on site)
  const player = {
    x: 0, y: 0,
    targetX: 0, targetY: 0,
    radius: 9,
    grazeMargin: 24,
    initialized: false,
    shiftHeld: false,
    hitFlash: 0,
    grazeFlash: 0
  };

  let survivalTime = 0;
  let grazeCount = 0;
  const orbs = [];
  const grazeLines = []; // { x1, y1, x2, y2, life, maxLife }
  let onTelemetry = null;

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (!player.initialized) {
      player.x = width * 0.22;
      player.y = height * 0.56;
      player.targetX = player.x;
      player.targetY = player.y;
      player.initialized = true;
    }
    syncOrbCount();
  }

  function syncOrbCount() {
    const desired = Math.max(12, Math.min(24, Math.round((width * height) / 72000)));
    while (orbs.length < desired) {
      const r = 8 + Math.random() * 11;
      const angle = Math.random() * Math.PI * 2;
      const spd = 48 + Math.random() * 58;
      // Spawn near edges so center starts clean
      const edge = Math.floor(Math.random() * 4);
      let ox = Math.random() * width;
      let oy = Math.random() * height;
      if (edge === 0) ox = r + 12;
      else if (edge === 1) ox = width - r - 12;
      else if (edge === 2) oy = 70 + r;
      else oy = height - 60 - r;
      orbs.push({
        x: ox, y: oy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        r,
        color: ORB_PALETTE[orbs.length % ORB_PALETTE.length],
        grazeCd: 0
      });
    }
    if (orbs.length > desired) orbs.length = desired;
  }

  function update(dt) {
    const padTop = 64;
    const padBottom = 52;

    if (enabled) {
      survivalTime += dt;
      if (player.hitFlash > 0) player.hitFlash = Math.max(0, player.hitFlash - dt * 3.4);
      if (player.grazeFlash > 0) player.grazeFlash = Math.max(0, player.grazeFlash - dt * 5.0);

      // Smooth cursor follow (Shift slows tracking for precision micro-control)
      const followRate = player.shiftHeld ? 5.2 : 14.5;
      const alpha = Math.min(1, dt * followRate);
      player.x += (player.targetX - player.x) * alpha;
      player.y += (player.targetY - player.y) * alpha;
      player.x = Math.max(player.radius + 4, Math.min(width - player.radius - 4, player.x));
      player.y = Math.max(padTop + player.radius, Math.min(height - padBottom - player.radius, player.y));
    }

    // Center safe avoidance ellipse on HUB so orbs don't clutter headline & download button
    const avoidCenter = (activeTab === 'hub');
    const safeCx = width * 0.5;
    const safeCy = height * 0.5;
    const safeRx = Math.min(310, width * 0.34);
    const safeRy = Math.min(165, height * 0.24);

    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      if (o.grazeCd > 0) o.grazeCd = Math.max(0, o.grazeCd - dt);

      o.x += o.vx * dt;
      o.y += o.vy * dt;

      if (o.x - o.r < 0) { o.x = o.r; o.vx = Math.abs(o.vx); }
      else if (o.x + o.r > width) { o.x = width - o.r; o.vx = -Math.abs(o.vx); }
      if (o.y - o.r < padTop) { o.y = padTop + o.r; o.vy = Math.abs(o.vy); }
      else if (o.y + o.r > height - padBottom) { o.y = height - padBottom - o.r; o.vy = -Math.abs(o.vy); }

      // Soft repulsion around central HUB text zone
      if (avoidCenter && safeRx > 80 && safeRy > 60) {
        const nx = (o.x - safeCx) / safeRx;
        const ny = (o.y - safeCy) / safeRy;
        const dSq = nx * nx + ny * ny;
        if (dSq < 1.0 && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const push = (1.0 - d) * 190 * dt;
          o.vx += (nx / d) * push;
          o.vy += (ny / d) * push;
          const sp = Math.hypot(o.vx, o.vy);
          const maxSp = 115;
          if (sp > maxSp) { o.vx = (o.vx / sp) * maxSp; o.vy = (o.vy / sp) * maxSp; }
        }
      }

      // Collision & GRAZE check (only when arena interactive mode is ON)
      if (enabled) {
        const dx = player.x - o.x;
        const dy = player.y - o.y;
        const dist = Math.hypot(dx, dy);
        const coreDist = player.radius + o.r;

        if (dist <= coreDist) {
          // Clean subtle hit reset (no intrusive Game Over screen)
          if (player.hitFlash <= 0.05) {
            survivalTime = 0;
            player.hitFlash = 1.0;
            if (window.GrazeAudio) window.GrazeAudio.playHit();
          }
        } else if (dist <= coreDist + player.grazeMargin && o.grazeCd <= 0) {
          o.grazeCd = 0.65;
          grazeCount++;
          player.grazeFlash = 1.0;
          grazeLines.push({
            x1: player.x, y1: player.y,
            x2: o.x, y2: o.y,
            life: 0.15, maxLife: 0.15
          });
          if (window.GrazeAudio) window.GrazeAudio.playGraze();
        }
      }
    }

    for (let i = grazeLines.length - 1; i >= 0; i--) {
      grazeLines[i].life -= dt;
      if (grazeLines[i].life <= 0) grazeLines.splice(i, 1);
    }

    if (onTelemetry) {
      onTelemetry(survivalTime, grazeCount, player.shiftHeld);
    }
  }

  function render() {
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Pure deep matte dark background (#08080A) — ZERO grid, ZERO neon
    ctx.fillStyle = '#08080A';
    ctx.fillRect(0, 0, width, height);

    // Dim orbs slightly when viewing dossier / dense tabs
    const orbAlpha = (activeTab === 'hub') ? 0.82 : 0.28;

    // 1. Enemy orbs
    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      ctx.globalAlpha = orbAlpha;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fillStyle = '#111116';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = o.color;
      ctx.stroke();

      // Subtle inner dot for crisp geometric identity
      ctx.beginPath();
      ctx.arc(o.x, o.y, Math.max(1.8, o.r * 0.18), 0, Math.PI * 2);
      ctx.fillStyle = o.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 2. GRAZE 0.15s razor-thin white connection lines
    for (let i = 0; i < grazeLines.length; i++) {
      const g = grazeLines[i];
      const a = Math.max(0, g.life / g.maxLife);
      ctx.strokeStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(g.x1, g.y1);
      ctx.lineTo(g.x2, g.y2);
      ctx.stroke();
    }

    // 3. Basic white player circle (when Arena is ON)
    if (enabled) {
      // Shift outer graze ring
      if (player.shiftHeld || player.grazeFlash > 0.05) {
        const ringAlpha = player.shiftHeld ? 0.42 : (player.grazeFlash * 0.55);
        ctx.strokeStyle = `rgba(255, 255, 255, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.radius + player.grazeMargin, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Hit outline flash (clean, brief, non-intrusive)
      if (player.hitFlash > 0.01) {
        const hr = player.radius + (1 - player.hitFlash) * 26;
        ctx.strokeStyle = `rgba(217, 83, 95, ${player.hitFlash.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(player.x, player.y, hr, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Pure crisp white player circle (100% hitbox == visual)
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
      ctx.fillStyle = player.hitFlash > 0.35 ? '#D9535F' : '#F4F5F8';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
    }

    ctx.restore();
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) * 0.001));
    lastTs = ts;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function init(canvasEl, telemetryCb) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    onTelemetry = telemetryCb;
    resize();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      player.targetX = e.clientX;
      player.targetY = e.clientY;
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) {
        player.targetX = e.touches[0].clientX;
        player.targetY = e.touches[0].clientY;
      }
    }, { passive: true });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Shift') player.shiftHeld = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Shift') player.shiftHeld = false;
    });

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  return {
    init,
    setTab(tab) { activeTab = tab; },
    isEnabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      return enabled;
    }
  };
})();
