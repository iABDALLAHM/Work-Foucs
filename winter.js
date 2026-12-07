/*
 * WinterSnow — lightweight, vanilla JS full-viewport falling snow canvas.
 * Layered depth snowflakes with gentle sine-wave wind sway, automatic pause
 * when tab is hidden, prefers-reduced-motion support, and theme-aware tinting
 * (crisp icy-blue/silver in Light Mode, glowing white/ice-blue in Dark Mode).
 *
 * Public API (window.WinterSnow):
 *   init(initialEnabled)
 *   setEnabled(enabled)
 */
(() => {
  'use strict';

  let canvas = null;
  let ctx = null;
  let enabled = false;
  let rafId = null;
  let lastTime = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let flakes = [];
  let initialized = false;

  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function targetFlakeCount() {
    return Math.max(48, Math.min(96, Math.round(window.innerWidth / 16)));
  }

  function createFlake(randomY = false) {
    // 3 depth layers: 0 = distant small/slow, 1 = medium, 2 = closer/larger
    const roll = Math.random();
    const layer = roll < 0.45 ? 0 : roll < 0.82 ? 1 : 2;
    const radius =
      layer === 0 ? 1.0 + Math.random() * 0.9
      : layer === 1 ? 1.8 + Math.random() * 1.1
      : 2.8 + Math.random() * 1.4;
    const speedY =
      layer === 0 ? 14 + Math.random() * 12
      : layer === 1 ? 26 + Math.random() * 16
      : 42 + Math.random() * 20;
    const opacity =
      layer === 0 ? 0.35 + Math.random() * 0.22
      : layer === 1 ? 0.55 + Math.random() * 0.25
      : 0.72 + Math.random() * 0.24;

    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -radius - Math.random() * 24,
      r: radius,
      vy: speedY,
      driftX: (Math.random() - 0.35) * (layer === 0 ? 6 : 12),
      swayAmp: layer === 0 ? 8 + Math.random() * 8 : 14 + Math.random() * 14,
      swaySpeed: 0.55 + Math.random() * 0.85,
      phase: Math.random() * Math.PI * 2,
      alpha: opacity,
      layer,
      tint: Math.random() < 0.42 ? 'ice' : 'snow',
    };
  }

  function syncFlakeCount() {
    const target = targetFlakeCount();
    while (flakes.length < target) {
      flakes.push(createFlake(true));
    }
    if (flakes.length > target) {
      flakes.length = target;
    }
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    syncFlakeCount();
    if (enabled && prefersReducedMotion()) {
      drawFrame(0);
    }
  }

  function drawFrame(timeSec) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    if (!enabled) return;

    const dark = isDarkTheme();

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      const swayX = Math.sin(timeSec * f.swaySpeed + f.phase) * f.swayAmp;
      const drawX = f.x + swayX;
      const drawY = f.y;

      if (dark) {
        // Crisp glowing white / ice-blue snowflakes against dark midnight winter sky
        if (f.layer === 2) {
          ctx.fillStyle = `rgba(186, 224, 255, ${(f.alpha * 0.24).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, f.r * 2.0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle =
          f.tint === 'ice'
            ? `rgba(196, 232, 255, ${f.alpha.toFixed(3)})`
            : `rgba(255, 255, 255, ${f.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, f.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Light mode: soft icy-blue/silver tint + subtle shadow edge so flakes stay clearly visible
        ctx.fillStyle = `rgba(68, 114, 165, ${(f.alpha * 0.28).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX + 0.6, drawY + 0.7, f.r + 0.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle =
          f.tint === 'ice'
            ? `rgba(120, 174, 222, ${(Math.min(1, f.alpha + 0.1)).toFixed(3)})`
            : `rgba(235, 245, 255, ${(Math.min(1, f.alpha + 0.14)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function step(ms) {
    if (!enabled || document.hidden || prefersReducedMotion()) {
      rafId = null;
      return;
    }

    const t = ms / 1000;
    const dt = lastTime ? Math.min(0.08, t - lastTime) : 1 / 60;
    lastTime = t;

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.vy * dt;
      f.x += f.driftX * dt;

      if (f.y > height + f.r * 2) {
        flakes[i] = createFlake(false);
      } else if (f.x > width + 36) {
        f.x = -36;
      } else if (f.x < -36) {
        f.x = width + 36;
      }
    }

    drawFrame(t);
    rafId = requestAnimationFrame(step);
  }

  function startLoop() {
    if (!initialized || !enabled) return;
    canvas.hidden = false;
    if (prefersReducedMotion()) {
      stopLoop(false);
      drawFrame(0);
      return;
    }
    if (!rafId && !document.hidden) {
      lastTime = 0;
      rafId = requestAnimationFrame(step);
    }
  }

  function stopLoop(clear = true) {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (clear && ctx) {
      ctx.clearRect(0, 0, width, height);
    }
  }

  function setEnabled(flag) {
    enabled = Boolean(flag);
    if (!initialized) return;
    if (enabled) {
      resize();
      startLoop();
    } else {
      stopLoop(true);
      canvas.hidden = true;
    }
  }

  function refreshTheme() {
    if (initialized && enabled && prefersReducedMotion()) {
      drawFrame(0);
    }
  }

  function init(initialEnabled = true) {
    if (initialized) {
      setEnabled(initialEnabled);
      return;
    }
    canvas = document.getElementById('winter-snow-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    if (!ctx) return;

    initialized = true;
    enabled = Boolean(initialEnabled);
    resize();

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopLoop(false);
      } else if (enabled) {
        startLoop();
      }
    });

    if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', () => {
        if (enabled) startLoop();
      });
    }

    setEnabled(enabled);
  }

  window.WinterSnow = { init, setEnabled, refreshTheme };
})();
