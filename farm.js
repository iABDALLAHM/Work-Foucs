/*
 * Focus Farm — a cozy, Stardew Valley-inspired panoramic pixel-art farm that
 * grows permanently with total lifetime focus time. Rendered on a 640x180
 * logical canvas and scaled up crisply via CSS `image-rendering: pixelated`,
 * with smooth horizontal scrolling and click-and-drag panning.
 *
 * Public API (window.FocusFarm):
 *   init({ t, formatDuration, formatDays })
 *   update({ lifetimeSeconds, liveSeconds, streak, timerState })
 *   celebrate()
 *   refreshLabels()
 *   setExpanded(flag)
 */
(() => {
  'use strict';

  // ==================== Constants & Panoramic Layout ====================
  const W = 640;
  const H = 180;
  const HORIZON = 78;
  const LEVEL_MINUTES = [0, 15, 45, 90, 180, 300, 480, 720, 1080];
  const MAX_LEVEL = LEVEL_MINUTES.length;
  const BONUS_STEP_MIN = 120;
  const WALK_SPEED = 48; // logical px per second
  const COLLAPSE_KEY = 'focus_farm_collapsed';

  const BENCH = { x: 70, y: 108, w: 18 };
  const REST_SPOT = { x: 79, y: 114 };

  // Where the farmer works (feet) and where construction stakes appear for each upcoming unlock
  const SPOTS = {
    2: { x: 146, y: 126, stake: { x: 164, y: 124 } },
    3: { x: 256, y: 130, stake: { x: 274, y: 122 } },
    4: { x: 114, y: 110, stake: { x: 96, y: 102 } },
    5: { x: 376, y: 112, stake: { x: 410, y: 106 } },
    6: { x: 396, y: 146, stake: { x: 422, y: 144 } },
    7: { x: 326, y: 108, stake: { x: 346, y: 102 } },
    8: { x: 504, y: 150, stake: { x: 546, y: 148 } },
    9: { x: 84, y: 118, stake: { x: 52, y: 108 } },
    bonus: { x: 298, y: 162, stake: { x: 318, y: 162 } },
  };

  // Warm, cozy Stardew-like palette
  const C = {
    grass1: '#62b04c', grass2: '#55a242', grass3: '#7cc65c', grassDark: '#3f8134',
    dirt: '#8f5d3b', dirtDark: '#6c4228', dirtLight: '#a9744b',
    wood: '#a86b3c', woodDark: '#714424', woodLight: '#cf9257',
    roof: '#c4553a', roofDark: '#953a28', roofLight: '#e07a55',
    wall: '#ecd6a8', wallDark: '#cdb07c',
    stone: '#9ea4aa', stoneDark: '#6d737a', stoneLight: '#c8cdd1',
    water: '#4aa6e0', waterDark: '#2f84c4', waterDeep: '#3a8fcf', waterLight: '#a8dcff', sand: '#dcc38c',
    leaf: '#3f9a3b', leafDark: '#2b6e2a', leafLight: '#68bd52',
    trunk: '#7a4a28', trunkLight: '#94592f', apple: '#e2403a', appleLight: '#ff7b6b',
    wheat: '#ecc54e', wheatDark: '#c69a2f', carrot: '#f08a24', carrotTop: '#4caf50', sprout: '#7ed957',
    barn: '#b8423a', barnDark: '#8b2e28', barnRoof: '#6b3a34', barnRoofDark: '#552c27',
    white: '#f5efe4', glass: '#86bfe0', glassLight: '#c4e6f8', dark: '#3a2a22',
  };

  const SKY_DAY = ['#6ec3f5', '#7ccbf7', '#8dd3f8', '#a0dbf9', '#b4e3fa', '#c8ebfb'];
  const SKY_NIGHT = ['#0f1433', '#151b40', '#1b2250', '#222a5e', '#2a326b', '#333b78'];
  const SKY_WINTER_DAY = ['#8cb8dc', '#9fc5e4', '#b4d3ec', '#c9e1f3', '#dcecf8', '#ebf4fb'];
  const SKY_WINTER_NIGHT = ['#090e24', '#0e1634', '#141e44', '#1b2754', '#223164', '#2a3b74'];
  const FLOWER_COLORS = ['#ff6b8b', '#ffd447', '#b07cff', '#ff9f43', '#ffffff', '#ff8fd0'];

  // ==================== Pixel Sprites (char matrices) ====================
  const FARMER_PAL = {
    H: '#e8c170', h: '#c99a4a', b: '#a0522d', A: '#7a4a28',
    S: '#f2c08f', s: '#d9965f', E: '#2b1d14',
    R: '#e35d5b', r: '#b63f3f', O: '#3b6fb6', o: '#2a4f86', B: '#5a3a22',
  };
  const FARMER_TOP = [
    '...HHHH...',
    '..HhHHHH..',
    '..bbbbbb..',
    'hHHHHHHHHh',
    '..ASSSES..',
    '..ASSSSS..',
    '...sSSs...',
    '..RROORR..',
    '.RRrOOrRR.',
    '.SROOOORS.',
    '..OOOOOO..',
    '..OoOOoO..',
  ];
  const FARMER_TOP_BLINK = FARMER_TOP.map((row, i) => (i === 4 ? '..ASSSSS..' : row));
  const LEGS_STAND = ['..OO..OO..', '..oO..Oo..', '..BB..BB..', '.BBB..BBB.'];
  const LEGS_WALK_A = ['.OO....OO.', '.oO....Oo.', '.BB....BB.', 'BBB....BBB'];
  const LEGS_WALK_B = ['...OOOO...', '...oOOo...', '...BBBB...', '..BBBBBB..'];
  const LEGS_SIT = ['..OOOOOOO.', '..oOOOOOBB', '........BB'];

  const CHICKEN_PAL = { W: '#ffffff', w: '#ddd8cc', R: '#e0403a', O: '#f2a33a', E: '#222222', Y: '#f2a33a' };
  const CHICKEN = ['....R.', '...WEO', 'W..WW.', 'WWWWW.', '.wwww.', '..Y.Y.'];

  const SHEEP_PAL = { W: '#f4f4f0', w: '#d8d6cf', k: '#3b3b3b', E: '#ffffff' };
  const SHEEP = [
    '.wWWWWw...',
    'wWWWWWWWkk',
    'WWWWWWWWkE',
    'wWWWWWWWkk',
    '.wwwwwww..',
    '.k.k..k.k.',
    '.k.k..k.k.',
  ];
  const SHEEP_GRAZE = [
    '.wWWWWw...',
    'wWWWWWWW..',
    'WWWWWWWWkk',
    'wWWWWWWWkE',
    '.wwwwwwwkk',
    '.k.k..k.k.',
    '.k.k..k.k.',
  ];

  const HEART = ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'];
  const HEART_PAL = { R: '#ff5c8a' };
  const STAR = ['..Y..', '..Y..', 'YYWYY', '..Y..', '..Y..'];
  const STAR_PAL = { Y: '#ffd447', W: '#ffffff' };
  const ZGLYPH = ['ZZZ', '..Z', '.Z.', 'Z..', 'ZZZ'];

  // ==================== Seeded Random ====================
  function mulberry32(seed) {
    let s = seed >>> 0;
    return function rand() {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function scatter(seed, count, zones) {
    const rng = mulberry32(seed);
    const out = [];
    for (let i = 0; i < count; i++) {
      const z = zones[i % zones.length];
      out.push({
        x: Math.round(z.x + rng() * z.w),
        y: Math.round(z.y + rng() * z.h),
        kind: rng(),
        color: FLOWER_COLORS[Math.floor(rng() * FLOWER_COLORS.length)],
      });
    }
    return out;
  }

  // ==================== Drawing Primitives ====================
  function rect(c, x, y, w, h, col) {
    if (col) c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function px(c, x, y, col) {
    if (col) c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function disc(c, cx, cy, r, col) {
    if (col) c.fillStyle = col;
    for (let dy = -r; dy <= r; dy++) {
      const w = Math.floor(Math.sqrt(r * r - dy * dy));
      c.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
    }
  }

  function ellipse(c, cx, cy, rx, ry, col) {
    if (col) c.fillStyle = col;
    for (let dy = -ry; dy <= ry; dy++) {
      const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
      c.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
    }
  }

  function drawSprite(c, rows, pal, x, y, flip) {
    const w = rows[0].length;
    const ox = Math.round(x);
    const oy = Math.round(y);
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let i = 0; i < w; i++) {
        const col = pal[row[i]];
        if (!col) continue;
        c.fillStyle = col;
        c.fillRect(ox + (flip ? w - 1 - i : i), oy + r, 1, 1);
      }
    }
  }

  function drawFlower(c, x, y, petal, center) {
    px(c, x, y + 1, C.leafDark);
    px(c, x - 1, y, petal);
    px(c, x + 1, y, petal);
    px(c, x, y - 1, petal);
    px(c, x, y, center || '#ffe066');
  }

  // ==================== State ====================
  let canvas = null;
  let canvasWrap = null;
  let ctx = null;
  let scene = null;
  let sctx = null;
  let grassLayer = null;
  let snowGrassLayer = null;
  let els = {};
  let initialized = false;
  let collapsed = false;
  let expanded = false;
  let lastFrameTime = 0;
  let lastStatusKey = '';

  const opts = {
    t: (key) => key,
    formatDuration: (sec) => `${Math.round(sec / 60)}m`,
    formatDays: (n) => String(n),
  };

  const data = { lifetimeSeconds: 0, liveSeconds: 0, streak: 0, timerState: 'idle' };
  let farmMinutes = 0;
  let level = 1;
  let bonusCount = 0;
  let lastLevel = null;
  let lastBonusCount = null;
  let unlockAnim = null;

  const farmer = {
    x: REST_SPOT.x,
    y: REST_SPOT.y,
    mode: 'resting',
    facing: 1,
    walkPhase: 0,
    celebrateUntil: 0,
    spawnAcc: 0,
    sweatAcc: 0,
    lastDown: false,
  };

  let particles = [];
  const animals = [];
  const stars = [];
  const fireflies = [];
  const farmSnowflakes = [];

  const CLOUDS = [
    { x: 24, y: 12, speed: 3.5 },
    { x: 165, y: 26, speed: 2.5 },
    { x: 310, y: 10, speed: 4.1 },
    { x: 465, y: 22, speed: 2.9 },
    { x: 585, y: 14, speed: 3.8 },
  ];
  const BUTTERFLIES = [
    { cx: 130, cy: 96, col: '#ff9ad5', ph: 0 },
    { cx: 260, cy: 112, col: '#ffd447', ph: 2.1 },
    { cx: 380, cy: 104, col: '#9be7ff', ph: 4.2 },
    { cx: 525, cy: 124, col: '#b8ff9a', ph: 1.3 },
  ];

  const WILDFLOWERS = scatter(77, 42, [
    { x: 96, y: 124, w: 26, h: 24 },
    { x: 288, y: 106, w: 38, h: 36 },
    { x: 6, y: 112, w: 24, h: 32 },
    { x: 110, y: 158, w: 380, h: 14 },
    { x: 472, y: 108, w: 50, h: 26 },
    { x: 602, y: 112, w: 32, h: 52 },
  ]);
  const BONUS_SPOTS = scatter(99, 90, [
    { x: 96, y: 162, w: 420, h: 12 },
    { x: 462, y: 108, w: 68, h: 24 },
    { x: 600, y: 104, w: 34, h: 66 },
    { x: 8, y: 110, w: 50, h: 54 },
    { x: 292, y: 136, w: 64, h: 26 },
  ]);

  // ==================== Level Helpers ====================
  function levelFor(minutes) {
    let lvl = 1;
    for (let i = 0; i < LEVEL_MINUTES.length; i++) {
      if (minutes >= LEVEL_MINUTES[i]) lvl = i + 1;
    }
    return lvl;
  }

  function computeBonusCount(minutes) {
    if (minutes < LEVEL_MINUTES[MAX_LEVEL - 1]) return 0;
    return Math.min(BONUS_SPOTS.length, Math.floor((minutes - LEVEL_MINUTES[MAX_LEVEL - 1]) / BONUS_STEP_MIN));
  }

  function getNextKey() {
    return level < MAX_LEVEL ? level + 1 : 'bonus';
  }

  function getWorkSpot() {
    return SPOTS[getNextKey()];
  }

  function nowSec() {
    return performance.now() / 1000;
  }

  function featureAlpha(lvl, now) {
    if (!unlockAnim || unlockAnim.level !== lvl) return 1;
    return Math.min(1, Math.max(0, (now - unlockAnim.start) / 1.4));
  }

  function withFeature(c, lvl, now, fn) {
    if (level < lvl) return;
    const a = featureAlpha(lvl, now);
    if (a < 1) {
      c.save();
      c.globalAlpha = a;
      fn();
      c.restore();
    } else {
      fn();
    }
  }

  function isNight() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function isWinter() {
    return document.body.classList.contains('winter-mode');
  }

  // ==================== Particles ====================
  function spawn(p) {
    particles.push(Object.assign({ vx: 0, vy: 0, life: 1, max: 1, size: 1, color: '#d8c3a0' }, p));
    if (particles.length > 220) particles.shift();
  }

  function spawnSparkles(x, y, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 8 + Math.random() * 18;
      spawn({
        type: i % 3 === 0 ? 'star' : 'sparkle',
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 10,
        life: 1.1 + Math.random() * 0.6,
        max: 1.6,
        color: Math.random() < 0.5 ? '#fff3a0' : '#ffd447',
      });
    }
  }

  function updateParticles(dt) {
    for (const p of particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'dust') p.vy += 14 * dt;
      if (p.type === 'drop') p.vy += 30 * dt;
    }
    particles = particles.filter((p) => p.life > 0);
  }

  function drawParticles(c) {
    particles.forEach((p) => {
      const a = Math.max(0, Math.min(1, p.life / p.max));
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      c.save();
      c.globalAlpha = a;
      switch (p.type) {
        case 'heart':
          drawSprite(c, HEART, HEART_PAL, x - 2, y - 2, false);
          break;
        case 'star':
          drawSprite(c, STAR, STAR_PAL, x - 2, y - 2, false);
          break;
        case 'sparkle':
          px(c, x, y, '#ffffff');
          px(c, x - 1, y, p.color);
          px(c, x + 1, y, p.color);
          px(c, x, y - 1, p.color);
          px(c, x, y + 1, p.color);
          break;
        case 'drop':
          px(c, x, y, '#a8e4ff');
          px(c, x, y + 1, '#4aa6e0');
          break;
        default:
          rect(c, x, y, p.size, p.size, p.color);
      }
      c.restore();
    });
  }

  // ==================== Animals ====================
  function initAnimals() {
    const rng = mulberry32(2024);
    const chickenZone = { x: 376, y: 110, w: 96, h: 18 };
    const sheepZone = { x: 344, y: 134, w: 148, h: 30 };
    for (let i = 0; i < 5; i++) {
      animals.push({
        kind: 'chicken', zone: chickenZone,
        x: chickenZone.x + rng() * chickenZone.w, y: chickenZone.y + rng() * chickenZone.h,
        tx: 0, ty: 0, wait: rng() * 2, facing: 1, moving: false, seed: i * 1.7,
      });
    }
    for (let i = 0; i < 4; i++) {
      animals.push({
        kind: 'sheep', zone: sheepZone,
        x: sheepZone.x + rng() * sheepZone.w, y: sheepZone.y + rng() * sheepZone.h,
        tx: 0, ty: 0, wait: rng() * 3, facing: -1, moving: false, seed: i * 2.3,
      });
    }
    animals.forEach((a) => {
      a.tx = a.x;
      a.ty = a.y;
    });
  }

  function updateAnimals(dt) {
    animals.forEach((a) => {
      if (a.wait > 0) {
        a.wait -= dt;
        a.moving = false;
        return;
      }
      const dx = a.tx - a.x;
      const dy = a.ty - a.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.5) {
        a.wait = 1.2 + Math.random() * 3.5;
        a.tx = a.zone.x + Math.random() * a.zone.w;
        a.ty = a.zone.y + Math.random() * a.zone.h;
        a.moving = false;
        return;
      }
      const speed = a.kind === 'chicken' ? 13 : 6;
      const step = Math.min(d, speed * dt);
      a.x += (dx / d) * step;
      a.y += (dy / d) * step;
      if (Math.abs(dx) > 0.2) a.facing = dx > 0 ? 1 : -1;
      a.moving = true;
    });
  }

  function drawAnimal(c, a, t) {
    if (a.kind === 'chicken') {
      const hop = a.moving ? -(Math.floor(t * 8 + a.seed) % 2) : 0;
      const peck = !a.moving && Math.sin(t * 5 + a.seed * 3) > 0.7 ? 1 : 0;
      rect(c, Math.round(a.x - 2), Math.round(a.y), 5, 1, 'rgba(0,0,0,0.15)');
      drawSprite(c, CHICKEN, CHICKEN_PAL, a.x - 3, a.y - 6 + hop + peck, a.facing < 0);
    } else {
      const grazing = !a.moving && Math.sin(t * 1.3 + a.seed) > 0;
      rect(c, Math.round(a.x - 4), Math.round(a.y), 9, 1, 'rgba(0,0,0,0.15)');
      drawSprite(c, grazing ? SHEEP_GRAZE : SHEEP, SHEEP_PAL, a.x - 5, a.y - 7, a.facing < 0);
    }
  }

  // ==================== Farmer Logic ====================
  function moveToward(target, dt) {
    const dx = target.x - farmer.x;
    const dy = target.y - farmer.y;
    const d = Math.hypot(dx, dy);
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) > 0.3) farmer.facing = dx > 0 ? 1 : -1;
    farmer.walkPhase += dt;
    if (d <= step) {
      farmer.x = target.x;
      farmer.y = target.y;
      return true;
    }
    farmer.x += (dx / d) * step;
    farmer.y += (dy / d) * step;
    return false;
  }

  function spawnWorkParticles(t) {
    const d = farmer.facing;
    const type = Math.floor(t / 4) % 3;
    const hx = farmer.x + 3 * d;
    const hy = farmer.y - 8;
    if (type === 0) {
      for (let i = 0; i < 3; i++) {
        spawn({
          type: 'dust', x: hx + 6 * d, y: farmer.y - 1,
          vx: (Math.random() - 0.5) * 16, vy: -6 - Math.random() * 8,
          life: 0.6, max: 0.6, size: Math.random() < 0.5 ? 1 : 2,
          color: Math.random() < 0.5 ? '#d8c3a0' : '#b88a5e',
        });
      }
    } else if (type === 2) {
      for (let i = 0; i < 3; i++) {
        spawn({
          type: 'sparkle', x: hx + 5 * d, y: hy,
          vx: (Math.random() - 0.5) * 20, vy: -8 - Math.random() * 10,
          life: 0.45, max: 0.45, color: '#fff3a0',
        });
      }
    }
  }

  function updateFarmer(dt, t) {
    const f = farmer;

    if (f.mode === 'celebrating') {
      if (t < f.celebrateUntil) {
        f.spawnAcc += dt;
        if (f.spawnAcc >= 0.22) {
          f.spawnAcc = 0;
          spawn({
            type: Math.random() < 0.5 ? 'heart' : 'star',
            x: f.x + (Math.random() - 0.5) * 14, y: f.y - 18,
            vx: (Math.random() - 0.5) * 10, vy: -14 - Math.random() * 8,
            life: 1.3, max: 1.3,
          });
        }
        return;
      }
      f.mode = 'walkingHome';
    }

    if (data.timerState === 'running') {
      const spot = getWorkSpot();
      const arrived = Math.hypot(spot.x - f.x, spot.y - f.y) < 0.5;
      if (!arrived) {
        f.mode = 'walkingToWork';
        moveToward(spot, dt);
        return;
      }
      if (f.mode !== 'working') {
        f.mode = 'working';
        f.lastDown = false;
      }
      f.facing = spot.stake.x >= f.x ? 1 : -1;

      const down = Math.floor(t / 0.35) % 2 === 1;
      if (down && !f.lastDown) spawnWorkParticles(t);
      f.lastDown = down;

      f.sweatAcc += dt;
      if (f.sweatAcc > 3.2) {
        f.sweatAcc = 0;
        spawn({ type: 'drop', x: f.x - 3 * f.facing, y: f.y - 15, vx: -4 * f.facing, vy: -6, life: 0.6, max: 0.6 });
      }
      return;
    }

    const atHome = Math.hypot(REST_SPOT.x - f.x, REST_SPOT.y - f.y) < 0.5;
    if (!atHome) {
      f.mode = 'walkingHome';
      moveToward(REST_SPOT, dt);
    } else {
      f.mode = 'resting';
      f.facing = 1;
    }
  }

  // ==================== Sky ====================
  function bandColor(bands, y) {
    const bh = Math.ceil(HORIZON / bands.length);
    return bands[Math.max(0, Math.min(bands.length - 1, Math.floor(y / bh)))];
  }

  function drawSky(c, night, winter, t) {
    const bands = night
      ? (winter ? SKY_WINTER_NIGHT : SKY_NIGHT)
      : (winter ? SKY_WINTER_DAY : SKY_DAY);
    const bh = Math.ceil(HORIZON / bands.length);
    bands.forEach((col, i) => rect(c, 0, i * bh, W, bh + 1, col));

    if (night) {
      stars.forEach((s) => {
        const tw = (Math.sin(t * s.sp + s.ph) + 1) / 2;
        if (tw < 0.25) return;
        const col = tw > 0.8 ? '#ffffff' : '#c9d3ff';
        px(c, s.x, s.y, col);
        if (s.big && tw > 0.75) {
          px(c, s.x - 1, s.y, '#9aa8ff');
          px(c, s.x + 1, s.y, '#9aa8ff');
          px(c, s.x, s.y - 1, '#9aa8ff');
          px(c, s.x, s.y + 1, '#9aa8ff');
        }
      });

      // Crescent moon
      disc(c, 578, 20, 11, 'rgba(246,241,199,0.08)');
      disc(c, 578, 20, 7, '#f6f1c7');
      px(c, 575, 23, '#e4ddb0');
      px(c, 576, 17, '#e4ddb0');
      const carveR = 6;
      for (let dy = -carveR; dy <= carveR; dy++) {
        const w = Math.floor(Math.sqrt(carveR * carveR - dy * dy));
        const y = 17 + dy;
        rect(c, 582 - w, y, w * 2 + 1, 1, bandColor(bands, y));
      }

      if (data.streak >= 14) {
        const cycle = 8;
        const idx = Math.floor(t / cycle);
        const p = (t % cycle) / 1.3;
        if (p < 1) {
          const sx = 60 + ((idx * 131) % 380);
          const hx = sx + p * 120;
          const hy = 6 + p * 44;
          for (let k = 0; k < 12; k++) {
            c.save();
            c.globalAlpha = Math.max(0, 1 - k / 12);
            px(c, hx - k * 1.6, hy - k * 0.65, k < 2 ? '#ffffff' : '#ffe9a8');
            c.restore();
          }
        }
      }
    } else {
      if (data.streak >= 14) {
        const cols = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'];
        c.save();
        c.globalAlpha = 0.32;
        cols.forEach((col, b) => {
          const r = 90 - b * 2;
          c.fillStyle = col;
          for (let x = -r; x <= r; x++) {
            const y = Math.sqrt(r * r - x * x);
            c.fillRect(320 + x, Math.round(HORIZON + 26 - y), 1, 2);
          }
        });
        c.restore();
      }

      // Golden sun
      disc(c, 586, 20, 10, 'rgba(255,233,138,0.35)');
      disc(c, 586, 20, 8, '#ffe98a');
      disc(c, 586, 20, 6, '#ffd447');
      px(c, 584, 17, '#fff3b0');
      if (Math.floor(t * 1.5) % 2 === 0) {
        [[-11, 0], [11, 0], [0, -11], [0, 11]].forEach(([dx, dy]) => px(c, 586 + dx, 20 + dy, '#ffe98a'));
      } else {
        [[-8, -8], [8, -8], [-8, 8], [8, 8]].forEach(([dx, dy]) => px(c, 586 + dx, 20 + dy, '#ffe98a'));
      }

      // Drifting fluffy clouds across 640px
      CLOUDS.forEach((cl) => {
        const x = Math.round(((cl.x + t * cl.speed) % (W + 70)) - 40);
        rect(c, x + 5, cl.y, 12, 3, '#ffffff');
        rect(c, x + 15, cl.y - 2, 8, 5, '#ffffff');
        rect(c, x, cl.y + 3, 28, 4, '#ffffff');
        rect(c, x + 2, cl.y + 7, 24, 1, '#dceefa');
      });
    }
  }

  function drawHills(c, winter) {
    const farCol = winter ? '#d3e4f2' : '#8fcf78';
    const nearCol = winter ? '#b8d0e5' : '#74bd5f';
    for (let x = 0; x < W; x++) {
      const h1 = Math.round(15 + 6 * Math.sin(x * 0.018 + 0.5) + 3 * Math.sin(x * 0.055));
      rect(c, x, HORIZON - h1, 1, h1, farCol);
      const h2 = Math.round(8 + 3 * Math.sin(x * 0.03 + 2) + 2 * Math.sin(x * 0.09 + 1));
      rect(c, x, HORIZON - h2, 1, h2, nearCol);
    }
  }

  function buildSnowGrassLayer() {
    const gc = document.createElement('canvas');
    gc.width = W;
    gc.height = H;
    const c = gc.getContext('2d');
    rect(c, 0, HORIZON, W, H - HORIZON, '#e4eff8');
    rect(c, 0, HORIZON, W, 6, '#eef6fc');
    rect(c, 0, HORIZON, W, 1, '#c5daec');
    const rng = mulberry32(142);
    for (let i = 0; i < 2000; i++) {
      const x = Math.floor(rng() * W);
      const y = HORIZON + 1 + Math.floor(rng() * (H - HORIZON - 1));
      const r = rng();
      if (r < 0.42) {
        px(c, x, y, '#d2e3f2');
      } else if (r < 0.74) {
        px(c, x, y, '#f5faff');
      } else if (r < 0.9) {
        rect(c, x, y, 2, 1, '#cbe0f0');
      } else {
        px(c, x, y, '#b7cde0');
      }
    }
    return gc;
  }

  function buildGrassLayer() {
    const gc = document.createElement('canvas');
    gc.width = W;
    gc.height = H;
    const c = gc.getContext('2d');
    rect(c, 0, HORIZON, W, H - HORIZON, C.grass1);
    rect(c, 0, HORIZON, W, 6, '#6bb853');
    rect(c, 0, HORIZON, W, 1, '#58a345');
    const rng = mulberry32(42);
    for (let i = 0; i < 2400; i++) {
      const x = Math.floor(rng() * W);
      const y = HORIZON + 1 + Math.floor(rng() * (H - HORIZON - 1));
      const r = rng();
      if (r < 0.4) {
        px(c, x, y, C.grass2);
      } else if (r < 0.7) {
        px(c, x, y, C.grass3);
      } else if (r < 0.86) {
        px(c, x, y, C.grass2);
        px(c, x, y - 1, C.grass2);
      } else {
        px(c, x, y, C.grassDark);
        px(c, x - 1, y - 1, C.grassDark);
        px(c, x + 1, y - 1, C.grass3);
      }
    }
    return gc;
  }

  // ==================== Buildings & Props ====================
  function drawWindow(c, x, y, w, h, lights) {
    rect(c, x - 1, y - 1, w + 2, h + 2, C.woodDark);
    rect(c, x, y, w, h, C.glass);
    px(c, x, y, C.glassLight);
    px(c, x + 1, y, C.glassLight);
    rect(c, x + Math.floor(w / 2), y, 1, h, C.woodDark);
    rect(c, x, y + Math.floor(h / 2), w, 1, C.woodDark);
    lights.push({ kind: 'window', x, y, w, h });
  }

  function drawRoof(c, cx, yTop, rows, winter) {
    for (let i = 0; i < rows; i++) {
      const hw = Math.round(2 + i * 1.45);
      const y = yTop + i;
      rect(c, cx - hw, y, hw * 2 + 1, 1, i % 3 === 2 ? C.roofDark : C.roof);
      px(c, cx - hw, y, C.roofDark);
      px(c, cx + hw, y, C.roofDark);
      if (i % 3 !== 2) {
        for (let x = cx - hw + 2 + (i % 2) * 2; x < cx + hw - 1; x += 5) px(c, x, y, C.roofLight);
      }
      if (winter && i < Math.floor(rows * 0.62)) {
        rect(c, cx - hw + 1, y, hw * 2 - 1, 1, i < 3 ? '#f7fbff' : '#e4f0fa');
      }
    }
    const last = Math.round(2 + (rows - 1) * 1.45);
    rect(c, cx - last - 1, yTop + rows, last * 2 + 3, 1, winter ? '#e9f3fc' : C.roofDark);
    if (winter) {
      for (let x = cx - last; x <= cx + last; x += 4) {
        px(c, x, yTop + rows + 1, '#d3e6f6');
      }
    }
  }

  function drawChimney(c, x, y, h, winter) {
    rect(c, x, y, 6, h, C.stone);
    rect(c, x - 1, y - 1, 8, 2, C.stoneDark);
    if (winter) rect(c, x - 1, y - 2, 8, 1, '#f4f9ff');
    for (let yy = y + 2; yy < y + h; yy += 3) {
      px(c, x + 1 + ((yy / 3) % 2 ? 2 : 0), yy, C.stoneDark);
      px(c, x + 4, yy + 1, C.stoneLight);
    }
  }

  function drawCottage(c, lights, winter) {
    drawChimney(c, 50, 56, 12, winter);
    rect(c, 20, 74, 42, 26, C.wall);
    for (let y = 77; y < 100; y += 4) rect(c, 20, y, 42, 1, C.wallDark);
    rect(c, 20, 74, 1, 26, C.wallDark);
    rect(c, 61, 74, 1, 26, C.wallDark);
    rect(c, 19, 98, 44, 2, C.stoneDark);
    rect(c, 36, 85, 9, 15, C.woodDark);
    rect(c, 37, 86, 7, 14, C.wood);
    rect(c, 40, 86, 1, 14, C.woodDark);
    px(c, 42, 93, '#f2d16b');
    drawWindow(c, 24, 81, 8, 7, lights);
    drawWindow(c, 50, 81, 8, 7, lights);
    rect(c, 23, 89, 10, 2, C.woodDark);
    rect(c, 49, 89, 10, 2, C.woodDark);
    [24, 27, 30, 50, 53, 56].forEach((x, i) => px(c, x, 88, winter ? '#eef6ff' : FLOWER_COLORS[i % 4]));
    drawRoof(c, 41, 58, 17, winter);
  }

  function drawFarmhouse(c, lights, winter) {
    drawChimney(c, 52, 40, 14, winter);
    rect(c, 18, 64, 46, 36, C.wall);
    for (let y = 67; y < 100; y += 4) rect(c, 18, y, 46, 1, C.wallDark);
    rect(c, 18, 64, 1, 36, C.wallDark);
    rect(c, 63, 64, 1, 36, C.wallDark);
    rect(c, 18, 81, 46, 2, C.woodDark);
    rect(c, 17, 98, 48, 2, C.stoneDark);
    rect(c, 36, 85, 10, 15, C.woodDark);
    rect(c, 37, 86, 8, 14, C.wood);
    rect(c, 41, 86, 1, 14, C.woodDark);
    px(c, 43, 93, '#f2d16b');
    rect(c, 33, 83, 16, 2, C.roofDark);
    if (winter) rect(c, 33, 82, 16, 1, '#f4f9ff');
    drawWindow(c, 22, 87, 8, 7, lights);
    drawWindow(c, 52, 87, 8, 7, lights);
    drawWindow(c, 22, 69, 8, 7, lights);
    drawWindow(c, 37, 69, 8, 7, lights);
    drawWindow(c, 52, 69, 8, 7, lights);
    for (let x = 20; x < 62; x += 3) rect(c, x, 78, 1, 3, C.woodLight);
    rect(c, 19, 78, 44, 1, winter ? '#eef6ff' : C.wood);
    drawRoof(c, 41, 46, 19, winter);
  }

  function drawBanner(c, y) {
    const cols = ['#ff6b6b', '#ffd447', '#4dabf7', '#69db7c', '#b07cff'];
    rect(c, 18, y - 1, 46, 1, '#5a3a22');
    let i = 0;
    for (let x = 19; x < 62; x += 5, i++) {
      const col = cols[i % cols.length];
      rect(c, x, y, 3, 2, col);
      px(c, x + 1, y + 2, col);
    }
  }

  function drawSmoke(c, t, ch, thick = false) {
    const count = thick ? 8 : 5;
    for (let i = 0; i < count; i++) {
      const p = (t * 0.35 + i / count) % 1;
      const x = Math.round(ch.x + Math.sin(p * 5 + i) * (thick ? 2.2 : 1.5) + p * (thick ? 11 : 8));
      const y = Math.round(ch.y - p * (thick ? 28 : 22));
      const s = thick ? (p < 0.3 ? 3 : 4) : (p < 0.4 ? 2 : 3);
      c.save();
      c.globalAlpha = (1 - p) * (thick ? 0.92 : 0.85);
      rect(c, x, y, s, s, '#e3e8ee');
      px(c, x, y, '#ffffff');
      c.restore();
    }
  }

  function drawBench(c) {
    const { x, y, w } = BENCH;
    rect(c, x + 1, y + 2, 2, 5, C.woodDark);
    rect(c, x + w - 3, y + 2, 2, 5, C.woodDark);
    rect(c, x, y, w, 2, C.wood);
    rect(c, x, y, w, 1, C.woodLight);
    rect(c, x + 14, y - 3, 3, 3, C.white);
    px(c, x + 17, y - 2, C.white);
    rect(c, x + 14, y - 3, 3, 1, '#8a5a3a');
  }

  function drawPath(c) {
    for (let y = 100; y < 116; y += 4) {
      rect(c, 36, y, 9, 3, C.woodLight);
      rect(c, 36, y + 3, 9, 1, C.woodDark);
    }
    for (let x = 36; x < 126; x += 6) {
      rect(c, x, 116, 5, 6, C.wood);
      rect(c, x, 116, 5, 1, C.woodLight);
      rect(c, x + 5, 116, 1, 6, C.woodDark);
      px(c, x + 1, 118, C.woodDark);
      px(c, x + 3, 120, C.woodDark);
    }
    // Extended scenic stepping stones eastward toward barn & pond
    for (let x = 256; x < 516; x += 14) {
      rect(c, x, 124 + ((x / 14) % 2) * 2, 7, 4, C.wood);
      rect(c, x, 124 + ((x / 14) % 2) * 2, 7, 1, C.woodLight);
    }
  }

  function drawPlot(c) {
    rect(c, 128, 106, 116, 36, C.dirtDark);
    rect(c, 129, 107, 114, 34, C.dirt);
    for (let y = 109; y < 140; y += 6) {
      rect(c, 130, y, 112, 2, C.dirtDark);
      rect(c, 130, y + 2, 112, 1, C.dirtLight);
    }
  }

  function drawSprouts(c) {
    for (let r = 0; r < 6; r++) {
      const y = 110 + r * 6;
      for (let x = 133 + (r % 2) * 3; x < 240; x += 6) {
        px(c, x, y + 1, C.carrotTop);
        px(c, x - 1, y, C.sprout);
        px(c, x + 1, y, C.sprout);
        px(c, x, y - 1, C.sprout);
      }
    }
  }

  function drawCrops(c, t) {
    for (let r = 0; r < 6; r++) {
      const y = 111 + r * 6;
      for (let x = 133 + (r % 2) * 3; x < 240; x += 5) {
        if (r % 2 === 0) {
          const sway = Math.round(Math.sin(t * 1.8 + x * 0.35) * 0.7);
          rect(c, x, y - 4, 1, 5, C.wheatDark);
          rect(c, x + sway, y - 7, 2, 3, C.wheat);
          px(c, x + sway, y - 7, '#fff0a8');
        } else {
          px(c, x, y, C.carrot);
          px(c, x, y - 1, C.carrot);
          px(c, x, y - 2, C.carrotTop);
          px(c, x - 1, y - 3, '#5fbf4f');
          px(c, x + 1, y - 3, '#5fbf4f');
          px(c, x, y - 4, C.leafDark);
        }
      }
    }
  }

  function drawFenceRow(c, x1, x2, y, winter) {
    rect(c, x1, y + 1, x2 - x1 + 2, 1, winter ? '#eef6ff' : C.woodLight);
    rect(c, x1, y + 4, x2 - x1 + 2, 1, C.woodLight);
    rect(c, x1, y + 2, x2 - x1 + 2, 1, C.woodDark);
    for (let x = x1; x <= x2; x += 8) {
      rect(c, x, y, 2, 7, C.wood);
      px(c, x, y, winter ? '#ffffff' : C.woodLight);
      if (winter) px(c, x + 1, y, '#e4f0fa');
      rect(c, x + 1, y + 1, 1, 6, C.woodDark);
    }
  }

  function drawFenceSides(c) {
    for (let y = 106; y < 144; y += 7) {
      if (!(y >= 112 && y <= 126)) {
        rect(c, 124, y, 2, 6, C.wood);
        rect(c, 125, y + 1, 1, 5, C.woodDark);
      }
      rect(c, 246, y, 2, 6, C.wood);
      rect(c, 247, y + 1, 1, 5, C.woodDark);
    }
  }

  function drawWell(c, winter) {
    const x = 266;
    const b = 128;
    rect(c, x + 1, b - 22, 2, 13, C.woodDark);
    rect(c, x + 13, b - 22, 2, 13, C.woodDark);
    rect(c, x - 2, b - 25, 20, 3, C.roofDark);
    rect(c, x, b - 27, 16, 2, winter ? '#e6f2fc' : C.roof);
    rect(c, x + 3, b - 29, 10, 2, winter ? '#f7fbff' : C.roof);
    rect(c, x + 3, b - 18, 10, 1, C.wood);
    rect(c, x + 7, b - 17, 3, 3, '#8a8f96');
    px(c, x + 7, b - 17, '#b9bec4');
    rect(c, x - 1, b - 11, 18, 2, C.stoneDark);
    rect(c, x + 2, b - 11, 12, 1, winter ? '#9ad8f8' : C.waterDark);
    rect(c, x, b - 9, 16, 9, C.stone);
    rect(c, x, b - 9, 16, 1, winter ? '#eef6ff' : C.stoneLight);
    for (let row = 0; row < 3; row++) {
      for (let k = 0; k < 4; k++) px(c, x + 2 + k * 4 + (row % 2) * 2, b - 7 + row * 3, C.stoneDark);
    }
  }

  function drawFruitTree(c, x, base, winter) {
    rect(c, x - 2, base - 12, 4, 12, C.trunk);
    rect(c, x - 2, base - 12, 1, 12, C.trunkLight);
    px(c, x - 3, base - 1, C.trunk);
    px(c, x + 2, base - 1, C.trunk);
    if (winter) {
      disc(c, x, base - 19, 10, '#36585c');
      disc(c, x - 1, base - 20, 9, '#4c7678');
      // Crisp white snow cap resting on top of the winter canopy
      ellipse(c, x - 1, base - 25, 8, 4, '#eef6fd');
      ellipse(c, x - 2, base - 26, 5, 2, '#ffffff');
      rect(c, x - 7, base - 22, 4, 2, '#e2eff9');
      rect(c, x + 3, base - 22, 4, 2, '#e2eff9');
      return;
    }
    disc(c, x, base - 19, 10, C.leafDark);
    disc(c, x - 1, base - 20, 9, C.leaf);
    disc(c, x - 3, base - 23, 4, C.leafLight);
    [[-6, -17], [3, -23], [5, -15], [-2, -26], [-7, -23], [1, -14], [7, -20]].forEach(([dx, dy]) => {
      rect(c, x + dx, base + dy, 2, 2, C.apple);
      px(c, x + dx, base + dy, C.appleLight);
    });
  }

  function drawBush(c, x, y, winter) {
    ellipse(c, x, y, 6, 4, winter ? '#3c5e63' : C.leafDark);
    ellipse(c, x - 1, y - 1, 5, 3, winter ? '#537e80' : C.leaf);
    if (winter) {
      ellipse(c, x - 1, y - 3, 4, 2, '#f2f8ff');
      px(c, x + 3, y - 1, '#dcebf7');
      return;
    }
    px(c, x - 3, y - 3, C.leafLight);
    [[-3, -2, '#ff8fb1'], [2, -3, '#ffffff'], [4, 0, '#ff8fb1'], [-1, 1, '#ffd1e0'], [0, -4, '#ff8fb1'], [-5, 0, '#ffffff']].forEach(
      ([dx, dy, col]) => px(c, x + dx, y + dy, col)
    );
  }

  function drawBarn(c, lights, winter) {
    const x = 392;
    const b = 100;
    rect(c, x, b - 28, 56, 28, C.barn);
    for (let xx = x + 3; xx < x + 56; xx += 4) rect(c, xx, b - 28, 1, 28, C.barnDark);
    rect(c, x, b - 28, 1, 28, C.white);
    rect(c, x + 55, b - 28, 1, 28, C.white);
    rect(c, x - 1, b - 1, 58, 1, C.barnDark);
    rect(c, x + 18, b - 18, 20, 18, C.barnDark);
    rect(c, x + 18, b - 18, 20, 1, C.white);
    rect(c, x + 18, b - 18, 1, 18, C.white);
    rect(c, x + 37, b - 18, 1, 18, C.white);
    rect(c, x + 27, b - 18, 2, 18, C.white);
    for (let i = 0; i < 17; i++) {
      const o = Math.round((i * 7) / 16);
      px(c, x + 19 + o, b - 17 + i, C.white);
      px(c, x + 26 - o, b - 17 + i, C.white);
      px(c, x + 29 + o, b - 17 + i, C.white);
      px(c, x + 36 - o, b - 17 + i, C.white);
    }
    const cx = x + 28;
    for (let i = 0; i < 14; i++) {
      const hw = i < 6 ? Math.round(8 + i * 3.4) : Math.round(25 + (i - 5) * 0.5);
      const y = b - 42 + i;
      rect(c, cx - hw, y, hw * 2 + 1, 1, i % 2 ? C.barnRoofDark : C.barnRoof);
      if (winter && i < 8) {
        rect(c, cx - hw + 1, y, hw * 2 - 1, 1, i < 3 ? '#f7fbff' : '#e4f0fa');
      }
    }
    rect(c, cx - 30, b - 29, 61, 1, winter ? '#f2f8ff' : C.white);
    rect(c, x + 24, b - 38, 8, 6, C.white);
    rect(c, x + 25, b - 37, 6, 4, C.dark);
    lights.push({ kind: 'window', x: x + 25, y: b - 37, w: 6, h: 4 });
    drawWindow(c, x + 6, b - 20, 6, 5, lights);
    drawWindow(c, x + 44, b - 20, 6, 5, lights);
  }

  function drawWindmill(c, t, lights, winter) {
    const cx = 346;
    const b = 98;
    const top = 56;
    for (let y = top; y < b; y++) {
      const k = (y - top) / (b - top);
      const hw = Math.round(4 + k * 4.5);
      rect(c, cx - hw, y, hw * 2 + 1, 1, C.wall);
      px(c, cx - hw, y, C.wallDark);
      px(c, cx + hw, y, C.wallDark);
      if (y % 6 === 0) rect(c, cx - hw + 1, y, hw * 2 - 1, 1, C.wallDark);
    }
    rect(c, cx - 2, b - 8, 5, 8, C.woodDark);
    rect(c, cx - 1, b - 7, 3, 7, C.wood);
    drawWindow(c, cx - 1, top + 12, 3, 4, lights);
    for (let i = 0; i < 6; i++) {
      rect(c, cx - (i + 2), top - 6 + i, (i + 2) * 2 + 1, 1, winter && i < 4 ? '#eef6ff' : (i % 2 ? C.roofDark : C.roof));
    }

    const hub = { x: cx, y: top - 1 };
    const ang = t * 0.9;
    for (let k = 0; k < 4; k++) {
      const a = ang + (k * Math.PI) / 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      for (let d = 2; d <= 24; d++) {
        px(c, hub.x + ca * d, hub.y + sa * d, C.woodDark);
        if (d > 5) {
          for (let s = 1; s <= 3; s++) {
            px(c, hub.x + ca * d - sa * s, hub.y + sa * d + ca * s, d % 4 === 0 || s === 3 ? C.wallDark : C.white);
          }
        }
      }
    }
    rect(c, hub.x - 1, hub.y - 1, 3, 3, C.woodDark);
    px(c, hub.x, hub.y, C.woodLight);
  }

  function drawPond(c, t, winter) {
    const px0 = 556;
    const py0 = 148;
    ellipse(c, px0, py0, 44, 15, winter ? '#cfe3f4' : C.sand);
    ellipse(c, px0, py0, 41, 13, winter ? '#7ac0e8' : C.water);
    ellipse(c, px0 + 2, py0 + 1, 28, 7, winter ? '#a6daf8' : C.waterDeep);
    if (winter) {
      // Subtle icy sheen streaks across the frosty winter pond
      rect(c, px0 - 18, py0 - 4, 14, 1, '#e6f5ff');
      rect(c, px0 + 6, py0 + 2, 16, 1, '#e6f5ff');
      rect(c, px0 - 6, py0 + 5, 10, 1, '#d4ecfc');
    }
    [{ x: px0 - 12, y: py0 - 2, o: 0 }, { x: px0 + 14, y: py0 + 3, o: 0.5 }].forEach((r) => {
      const p = (t * 0.4 + r.o) % 1;
      const rx = Math.round(2 + p * 15);
      const ry = Math.max(1, Math.round(1 + p * 4));
      c.save();
      c.globalAlpha = (1 - p) * (winter ? 0.65 : 1);
      c.fillStyle = winter ? '#ffffff' : C.waterLight;
      for (let s = 0; s < 32; s++) {
        const a = (s / 32) * Math.PI * 2;
        c.fillRect(Math.round(r.x + Math.cos(a) * rx), Math.round(r.y + Math.sin(a) * ry), 1, 1);
      }
      c.restore();
    });
    [[px0 - 24, py0 - 5], [px0 + 8, py0 - 6], [px0 - 4, py0 + 8], [px0 + 24, py0 + 2], [px0 - 28, py0 + 3]].forEach(([x, y], i) => {
      if (Math.sin(t * 3 + i * 1.7) > 0.55) px(c, x, y, '#ffffff');
    });
    if (!winter) {
      ellipse(c, px0 - 24, py0 + 5, 4, 2, C.leaf);
      px(c, px0 - 23, py0 + 4, '#ff8fb1');
      ellipse(c, px0 + 22, py0 - 4, 3, 1, C.leaf);
    }
    rect(c, 506, 142, 26, 5, C.wood);
    rect(c, 506, 142, 26, 1, winter ? '#eef6ff' : C.woodLight);
    for (let x = 506; x < 532; x += 4) rect(c, x + 3, 142, 1, 5, C.woodDark);
    rect(c, 514, 147, 2, 3, C.woodDark);
    rect(c, 526, 147, 2, 3, C.woodDark);
  }

  function drawFlowerBeds(c) {
    rect(c, 128, 152, 116, 7, C.woodDark);
    rect(c, 129, 153, 114, 5, C.dirt);
    for (let x = 132, i = 0; x < 241; x += 4, i++) {
      drawFlower(c, x, 154 + (i % 2), FLOWER_COLORS[i % FLOWER_COLORS.length]);
    }
    rect(c, 20, 102, 14, 4, C.woodDark);
    rect(c, 21, 103, 12, 2, C.dirt);
    for (let x = 22, i = 2; x < 33; x += 3, i++) drawFlower(c, x, 102, FLOWER_COLORS[i % FLOWER_COLORS.length]);
  }

  function drawLanternPost(c, x, y, lights, winter) {
    rect(c, x, y - 9, 1, 9, C.woodDark);
    rect(c, x - 1, y - 13, 3, 4, C.dark);
    px(c, x, y - 12, '#ffd56b');
    px(c, x, y - 11, '#ffb84d');
    rect(c, x - 1, y - 14, 3, 1, C.dark);
    if (winter) rect(c, x - 1, y - 15, 3, 1, '#f4f9ff');
    lights.push({ kind: 'lamp', x, y: y - 11 });
  }

  function drawPumpkin(c, x, y) {
    rect(c, x - 1, y, 4, 3, C.carrot);
    px(c, x, y, '#ffa94d');
    px(c, x + 1, y + 1, '#d9731a');
    px(c, x + 1, y - 1, C.leafDark);
  }

  function drawStakes(c, sx, sy) {
    const corners = [[sx - 7, sy - 4], [sx + 7, sy - 4], [sx - 7, sy + 3], [sx + 7, sy + 3]];
    rect(c, sx - 7, sy - 6, 15, 1, '#f4efe6');
    rect(c, sx - 7, sy + 1, 15, 1, '#f4efe6');
    corners.forEach(([x, y]) => {
      rect(c, x, y - 3, 1, 5, C.woodDark);
      px(c, x, y - 3, C.woodLight);
    });
    rect(c, sx - 3, sy - 9, 1, 8, C.wood);
    rect(c, sx + 3, sy - 9, 1, 8, C.wood);
    rect(c, sx - 3, sy - 9, 7, 1, C.woodLight);
    rect(c, sx - 3, sy - 5, 7, 1, C.wood);
    rect(c, sx - 4, sy + 4, 8, 1, C.woodLight);
    rect(c, sx - 3, sy + 5, 8, 1, C.wood);
    rect(c, sx - 4, sy + 6, 8, 1, C.woodDark);
    rect(c, sx + 7, sy - 11, 1, 5, C.woodDark);
    rect(c, sx + 8, sy - 11, 3, 2, '#ff6b6b');
  }

  // ==================== Farmer Drawing ====================
  function hline(c, x, y, len, dir, col) {
    for (let k = 0; k < len; k++) px(c, x + k * dir, y, col);
  }

  function drawTool(c, t) {
    const f = farmer;
    const d = f.facing;
    const hx = Math.round(f.x + 3 * d);
    const hy = Math.round(f.y - 8);
    const type = Math.floor(t / 4) % 3;
    const down = Math.floor(t / 0.35) % 2 === 1;

    if (type === 0) {
      if (!down) {
        for (let k = 0; k < 8; k++) px(c, hx - Math.round(k * 0.4) * d, hy - k, C.woodDark);
        const ex = hx - Math.round(7 * 0.4) * d;
        const ey = hy - 7;
        hline(c, ex + d, ey, 2, d, C.stoneDark);
        px(c, ex + 2 * d, ey + 1, C.stoneDark);
      } else {
        for (let k = 0; k < 7; k++) px(c, hx + k * d, hy + Math.round(k * 0.9), C.woodDark);
        const ex = hx + 6 * d;
        const ey = hy + 5;
        px(c, ex, ey + 1, C.stoneDark);
        px(c, ex, ey + 2, C.stoneDark);
        px(c, ex - d, ey + 2, C.stoneLight);
      }
    } else if (type === 1) {
      const tilt = down ? 1 : 0;
      const bx = d > 0 ? hx : hx - 4;
      rect(c, bx, hy - 1 + tilt, 5, 4, '#6f9fbf');
      rect(c, bx, hy - 1 + tilt, 5, 1, '#9cc6e0');
      px(c, hx + 5 * d, hy + tilt + 1, '#6f9fbf');
      px(c, hx + 6 * d, hy + tilt * 2 + 1, '#6f9fbf');
      for (let i = 0; i < 3; i++) {
        const p = (t * 2.2 + i / 3) % 1;
        px(c, hx + 7 * d, Math.round(hy + 3 + p * (f.y - hy - 3)), '#7fd0ff');
      }
    } else {
      if (!down) {
        rect(c, hx, hy - 6, 1, 6, C.woodDark);
        rect(c, hx - 1, hy - 8, 3, 2, C.stoneDark);
        px(c, hx - 1, hy - 8, C.stoneLight);
      } else {
        hline(c, hx, hy, 6, d, C.woodDark);
        rect(c, hx + 5 * d, hy - 1, 1, 3, C.stoneDark);
        px(c, hx + 6 * d, hy - 1, C.stoneDark);
        px(c, hx + 6 * d, hy + 1, C.stoneDark);
      }
    }
  }

  function drawFarmer(c, t, night, lights) {
    const f = farmer;
    const blink = t % 4 < 0.14;

    if (f.mode === 'resting') {
      const sleeping = data.timerState === 'paused';
      const top = sleeping || blink ? FARMER_TOP_BLINK : FARMER_TOP;
      const bob = Math.sin(t * 2) > 0.6 ? 1 : 0;
      drawSprite(c, top.slice(0, 11), FARMER_PAL, BENCH.x + 3, BENCH.y - 12 + bob, false);
      drawSprite(c, top.slice(11).concat(LEGS_SIT), FARMER_PAL, BENCH.x + 3, BENCH.y - 1, false);
      return;
    }

    let legs = LEGS_STAND;
    let bob = 0;
    if (f.mode === 'walkingToWork' || f.mode === 'walkingHome') {
      const fr = Math.floor(f.walkPhase * 8) % 4;
      legs = [LEGS_STAND, LEGS_WALK_A, LEGS_STAND, LEGS_WALK_B][fr];
      bob = fr % 2 ? -1 : 0;
    } else if (f.mode === 'celebrating') {
      bob = -Math.round(Math.abs(Math.sin(t * 7)) * 6);
      legs = bob < -2 ? LEGS_WALK_A : LEGS_STAND;
    } else if (f.mode === 'working') {
      bob = Math.floor(t / 0.35) % 2 === 1 ? 1 : 0;
    }

    rect(c, Math.round(f.x - 4), Math.round(f.y), 8, 1, 'rgba(0,0,0,0.18)');

    if (night && (f.mode === 'working' || f.mode === 'walkingToWork')) {
      const lx = Math.round(f.x - 7 * f.facing);
      const ly = Math.round(f.y);
      rect(c, lx - 1, ly - 5, 3, 5, C.dark);
      px(c, lx, ly - 4, '#ffd56b');
      px(c, lx, ly - 3, '#ffb84d');
      px(c, lx, ly - 6, C.dark);
      lights.push({ kind: 'lamp', x: lx, y: ly - 3 });
    }

    const top = blink ? FARMER_TOP_BLINK : FARMER_TOP;
    drawSprite(c, top.concat(legs), FARMER_PAL, f.x - 5, f.y - 16 + bob, f.facing < 0);

    if (f.mode === 'working') drawTool(c, t);
  }

  function drawZzz(c, t) {
    for (let k = 0; k < 3; k++) {
      const p = (t * 0.45 + k / 3) % 1;
      const x = Math.round(BENCH.x + 11 + p * 10 + k);
      const y = Math.round(BENCH.y - 18 - p * 14);
      c.save();
      c.globalAlpha = p < 0.15 ? p / 0.15 : 1 - p;
      drawSprite(c, ZGLYPH, { Z: '#2b3a55' }, x + 1, y + 1, false);
      drawSprite(c, ZGLYPH, { Z: '#ffffff' }, x, y, false);
      c.restore();
    }
  }

  function drawSteam(c, t) {
    const mx = BENCH.x + 15;
    const my = BENCH.y - 5;
    for (let k = 0; k < 3; k++) {
      const p = (t * 0.6 + k / 3) % 1;
      c.save();
      c.globalAlpha = (1 - p) * 0.75;
      px(c, Math.round(mx + Math.sin(p * 6 + k) * 1.2), Math.round(my - p * 8), '#ffffff');
      c.restore();
    }
  }

  // ==================== Night Lights & Ambient ====================
  function drawLights(c, lights, t) {
    lights.forEach((L) => {
      if (L.kind === 'window') {
        c.fillStyle = 'rgba(255,205,105,0.22)';
        c.fillRect(L.x - 2, L.y - 2, L.w + 4, L.h + 4);
        c.fillStyle = '#ffcf5a';
        c.fillRect(L.x, L.y, L.w, L.h);
        c.fillStyle = '#ffe9a0';
        c.fillRect(L.x, L.y, Math.ceil(L.w / 2), Math.ceil(L.h / 2));
        if (L.w >= 5) {
          c.fillStyle = '#4a3020';
          c.fillRect(L.x + Math.floor(L.w / 2), L.y, 1, L.h);
          c.fillRect(L.x, L.y + Math.floor(L.h / 2), L.w, 1);
        }
      } else {
        const flick = Math.sin(t * 9 + L.x) * 0.04;
        disc(c, L.x, L.y, 9, `rgba(255,214,110,${(0.09 + flick).toFixed(3)})`);
        disc(c, L.x, L.y, 5, `rgba(255,214,110,${(0.17 + flick).toFixed(3)})`);
        px(c, L.x, L.y, '#fff3c4');
      }
    });
  }

  function drawButterflies(c, t) {
    BUTTERFLIES.forEach((b) => {
      const x = Math.round(b.cx + Math.sin(t * 0.6 + b.ph) * 32);
      const y = Math.round(b.cy + Math.sin(t * 1.4 + b.ph * 1.3) * 8);
      const open = Math.floor(t * 8 + b.ph) % 2 === 0;
      px(c, x, y, C.dark);
      px(c, x - 1, y - 1, b.col);
      px(c, x + 1, y - 1, b.col);
      if (open) {
        px(c, x - 1, y, b.col);
        px(c, x + 1, y, b.col);
        px(c, x - 2, y - 1, b.col);
        px(c, x + 2, y - 1, b.col);
      }
    });
  }

  function drawFireflies(c, t) {
    fireflies.forEach((f) => {
      const x = Math.round(f.bx + Math.sin(t * 0.5 + f.ph) * 14);
      const y = Math.round(f.by + Math.cos(t * 0.7 + f.ph) * 7);
      const a = (Math.sin(t * 2.6 + f.ph * 2) + 1) / 2;
      if (a < 0.15) return;
      c.fillStyle = `rgba(255,245,157,${(a * 0.28).toFixed(3)})`;
      c.fillRect(x - 1, y - 1, 3, 3);
      c.fillStyle = `rgba(255,250,205,${a.toFixed(3)})`;
      c.fillRect(x, y, 1, 1);
    });
  }

  function updateFarmSnow(dt) {
    for (let i = 0; i < farmSnowflakes.length; i++) {
      const f = farmSnowflakes[i];
      f.y += f.vy * dt;
      f.x += f.vx * dt;
      if (f.y > H + 2) {
        f.y = -2;
        f.x = Math.random() * W;
      }
      if (f.x > W + 2) f.x = -2;
      if (f.x < -2) f.x = W + 2;
    }
  }

  function drawFarmSnow(c, night, t) {
    for (let i = 0; i < farmSnowflakes.length; i++) {
      const f = farmSnowflakes[i];
      const sx = Math.round(f.x + Math.sin(t * f.sp + f.ph) * 2.5);
      const sy = Math.round(f.y);
      c.save();
      c.globalAlpha = f.alpha;
      if (night) {
        rect(c, sx, sy, f.size, f.size, f.size > 1 ? '#ffffff' : '#cfe8ff');
      } else {
        // Subtle icy shadow so pixel snow reads crisply on bright winter snowfields too
        px(c, sx + f.size, sy + f.size, '#8ab4d8');
        rect(c, sx, sy, f.size, f.size, '#ffffff');
      }
      c.restore();
    }
  }

  // ==================== Main Render ====================
  function render(t) {
    const now = nowSec();
    const night = isNight();
    const winter = isWinter();
    const lights = [];

    ctx.clearRect(0, 0, W, H);
    drawSky(ctx, night, winter, t);

    const c = sctx;
    c.clearRect(0, 0, W, H);
    drawHills(c, winter);
    c.drawImage(winter ? snowGrassLayer : grassLayer, 0, 0);

    // Background features across the 640px valley
    withFeature(c, 7, now, () => drawWindmill(c, t, lights, winter));
    withFeature(c, 4, now, () => {
      drawFruitTree(c, 96, 96, winter);
      drawFruitTree(c, 258, 98, winter);
      drawFruitTree(c, 314, 95, winter);
      drawFruitTree(c, 496, 98, winter);
      drawFruitTree(c, 608, 100, winter);
    });
    withFeature(c, 5, now, () => drawBarn(c, lights, winter));

    // Cottage / Two-story farmhouse
    if (level < 9 || featureAlpha(9, now) < 1) drawCottage(c, lights, winter);
    withFeature(c, 9, now, () => drawFarmhouse(c, lights, winter));
    if (data.streak >= 7) drawBanner(c, level >= 9 ? 66 : 76);
    if (winter || level >= 5) {
      drawSmoke(c, t, level >= 9 ? { x: 54, y: 38 } : { x: 52, y: 54 }, winter);
    }

    withFeature(c, 2, now, () => drawPath(c));
    drawBench(c);

    // Wide farm plot & crops
    drawPlot(c);
    if (level >= 2 && (level < 3 || featureAlpha(3, now) < 1)) withFeature(c, 2, now, () => drawSprouts(c));
    withFeature(c, 3, now, () => {
      drawCrops(c, t);
      drawFenceRow(c, 124, 246, 99, winter);
      drawFenceSides(c);
    });
    withFeature(c, 4, now, () => {
      drawBush(c, 114, 104, winter);
      drawBush(c, 294, 126, winter);
      drawBush(c, 480, 116, winter);
      drawBush(c, 600, 122, winter);
    });
    withFeature(c, 3, now, () => drawWell(c, winter));
    withFeature(c, 8, now, () => drawPond(c, t, winter));
    withFeature(c, 9, now, () => {
      drawFlowerBeds(c);
      drawLanternPost(c, 52, 114, lights, winter);
      drawLanternPost(c, 118, 114, lights, winter);
      drawLanternPost(c, 260, 134, lights, winter);
      drawLanternPost(c, 382, 114, lights, winter);
      drawLanternPost(c, 514, 138, lights, winter);
    });

    for (let i = 0; i < bonusCount; i++) {
      const s = BONUS_SPOTS[i];
      if (i % 4 === 3) drawPumpkin(c, s.x, s.y);
      else drawFlower(c, s.x, s.y, s.color);
    }

    if (data.streak >= 7) {
      WILDFLOWERS.forEach((w) => drawFlower(c, w.x, w.y, '#ffd447', '#f59f00'));
    }

    if (data.timerState === 'running') {
      const spot = getWorkSpot();
      drawStakes(c, spot.stake.x, spot.stake.y);
    }

    const ents = [];
    if (level >= 6) {
      const aAlpha = featureAlpha(6, now);
      animals.forEach((a) => ents.push({
        y: a.y,
        draw: () => {
          if (aAlpha < 1) {
            c.save();
            c.globalAlpha = aAlpha;
            drawAnimal(c, a, t);
            c.restore();
          } else {
            drawAnimal(c, a, t);
          }
        },
      }));
    }
    ents.push({ y: farmer.mode === 'resting' ? BENCH.y + 4 : farmer.y, draw: () => drawFarmer(c, t, night, lights) });
    ents.sort((a, b) => a.y - b.y).forEach((e) => e.draw());

    withFeature(c, 3, now, () => drawFenceRow(c, 124, 246, 143, winter));

    if (night) {
      c.save();
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = winter ? 'rgba(12,20,56,0.56)' : 'rgba(16,22,62,0.55)';
      c.fillRect(0, 0, W, H);
      c.restore();
    }

    ctx.drawImage(scene, 0, 0);

    if (night) {
      drawLights(ctx, lights, t);
    } else if (winter) {
      // Warm glowing hearth windows even on snowy daytime
      drawLights(ctx, lights.filter((L) => L.kind === 'window'), t);
    }
    if (data.streak >= 3) {
      if (night) drawFireflies(ctx, t);
      else if (!winter) drawButterflies(ctx, t);
    }
    if (winter) {
      drawFarmSnow(ctx, night, t);
    }
    if (farmer.mode === 'resting') {
      drawSteam(ctx, t);
      if (data.timerState === 'paused') drawZzz(ctx, t);
    }
    drawParticles(ctx);
  }

  // ==================== Drag-to-Pan & Wheel Horizontal Scroll ====================
  function setupPanoramicScroll() {
    if (!canvasWrap) return;

    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;

    canvasWrap.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      isDragging = true;
      startX = e.clientX;
      startScrollLeft = canvasWrap.scrollLeft;
      canvasWrap.classList.add('is-dragging');
      canvasWrap.setPointerCapture(e.pointerId);
    });

    canvasWrap.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      canvasWrap.scrollLeft = startScrollLeft - dx;
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      canvasWrap.classList.remove('is-dragging');
      if (e && e.pointerId !== undefined) {
        try {
          canvasWrap.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore if already released
        }
      }
    };

    canvasWrap.addEventListener('pointerup', endDrag);
    canvasWrap.addEventListener('pointercancel', endDrag);

    // In Expanded/Fullscreen mode (where page has no vertical scroll),
    // vertical mouse wheel smoothly scrolls the panoramic farm horizontally!
    canvasWrap.addEventListener('wheel', (e) => {
      if (expanded && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        canvasWrap.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  }

  // ==================== HUD ====================
  function setText(el, text) {
    if (el && el.textContent !== text) el.textContent = text;
  }

  function renderHud() {
    if (!initialized) return;
    const t = opts.t;
    const totalSec = (data.lifetimeSeconds || 0) + (data.liveSeconds || 0);

    setText(els.level, t('farmLevelLabel', { n: level, name: t(`farmLevelName${level}`) }));

    let prev;
    let need;
    let name;
    if (level < MAX_LEVEL) {
      prev = LEVEL_MINUTES[level - 1];
      need = LEVEL_MINUTES[level];
      name = t(`farmUnlock${level + 1}`);
    } else {
      const base = LEVEL_MINUTES[MAX_LEVEL - 1];
      const k = Math.floor((farmMinutes - base) / BONUS_STEP_MIN);
      prev = base + k * BONUS_STEP_MIN;
      need = prev + BONUS_STEP_MIN;
      name = t('farmUnlockBonus');
    }
    const pct = Math.max(0, Math.min(100, ((farmMinutes - prev) / (need - prev)) * 100));
    const width = `${pct.toFixed(1)}%`;
    if (els.fill.style.width !== width) els.fill.style.width = width;

    const leftSec = Math.max(60, Math.ceil(need - farmMinutes) * 60);
    setText(els.next, t('farmNextUnlock', { name, left: opts.formatDuration(leftSec) }));
    setText(els.streak, `🔥 ${opts.formatDays(data.streak || 0)}`);
    if (els.streak.title !== t('farmStreakTitle')) els.streak.title = t('farmStreakTitle');
    setText(els.total, t('farmTotalTime', { time: opts.formatDuration(totalSec) }));
  }

  function renderStatusChip(force) {
    if (!els.chip) return;
    let key = 'farmStatusIdle';
    if (farmer.mode === 'celebrating') key = 'farmStatusCelebrating';
    else if (farmer.mode === 'working') key = 'farmStatusWorking';
    else if (farmer.mode === 'walkingToWork') key = 'farmStatusWalking';
    else if (data.timerState === 'paused') key = 'farmStatusBreak';
    if (key !== lastStatusKey || force) {
      lastStatusKey = key;
      els.chip.textContent = opts.t(key);
    }
  }

  function applyCollapsed() {
    els.body.hidden = collapsed;
    els.collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    els.collapseBtn.textContent = opts.t(collapsed ? 'farmShow' : 'farmHide');
  }

  // ==================== Main Loop ====================
  function frame(ms) {
    requestAnimationFrame(frame);
    const t = ms / 1000;
    const dt = lastFrameTime ? Math.min(0.1, t - lastFrameTime) : 1 / 60;
    lastFrameTime = t;

    updateFarmer(dt, t);
    updateAnimals(dt);
    updateParticles(dt);
    if (isWinter()) updateFarmSnow(dt);
    renderStatusChip(false);

    if ((!expanded && collapsed) || !canvas.offsetParent) return;
    render(t);
  }

  // ==================== Public API ====================
  function init(options = {}) {
    if (initialized) return;
    canvas = document.getElementById('farm-canvas');
    canvasWrap = document.getElementById('farm-canvas-wrap');
    if (!canvas) return;

    Object.assign(opts, options);
    els = {
      level: document.getElementById('farm-level-label'),
      next: document.getElementById('farm-next-label'),
      fill: document.getElementById('farm-progress-fill'),
      streak: document.getElementById('farm-streak-badge'),
      total: document.getElementById('farm-total-badge'),
      chip: document.getElementById('farm-status-chip'),
      body: document.getElementById('farm-body'),
      collapseBtn: document.getElementById('farm-collapse-btn'),
    };

    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    scene = document.createElement('canvas');
    scene.width = W;
    scene.height = H;
    sctx = scene.getContext('2d');
    sctx.imageSmoothingEnabled = false;

    grassLayer = buildGrassLayer();
    snowGrassLayer = buildSnowGrassLayer();

    const rng = mulberry32(7);
    for (let i = 0; i < 96; i++) {
      stars.push({
        x: Math.floor(rng() * W), y: 2 + Math.floor(rng() * 58),
        ph: rng() * Math.PI * 2, sp: 0.8 + rng() * 2.2, big: rng() < 0.16,
      });
    }
    for (let i = 0; i < 24; i++) {
      fireflies.push({ bx: 20 + rng() * (W - 40), by: 88 + rng() * 76, ph: rng() * Math.PI * 2 });
    }
    for (let i = 0; i < 64; i++) {
      farmSnowflakes.push({
        x: rng() * W,
        y: rng() * H,
        vx: -4 + rng() * 10,
        vy: 10 + rng() * 16,
        size: rng() < 0.72 ? 1 : 2,
        alpha: 0.55 + rng() * 0.4,
        sp: 0.8 + rng() * 1.6,
        ph: rng() * Math.PI * 2,
      });
    }
    initAnimals();
    setupPanoramicScroll();

    collapsed = localStorage.getItem(COLLAPSE_KEY) === 'true';
    els.collapseBtn.addEventListener('click', () => {
      collapsed = !collapsed;
      localStorage.setItem(COLLAPSE_KEY, String(collapsed));
      applyCollapsed();
    });

    initialized = true;
    applyCollapsed();
    refreshLabels();
    requestAnimationFrame(frame);
  }

  function update(next = {}) {
    Object.assign(data, next);
    const totalSec = (data.lifetimeSeconds || 0) + (data.liveSeconds || 0);
    farmMinutes = totalSec / 60;

    const newLevel = levelFor(farmMinutes);
    const newBonus = computeBonusCount(farmMinutes);

    if (initialized && lastLevel !== null && newLevel > lastLevel) {
      unlockAnim = { level: newLevel, start: nowSec() };
      const spot = SPOTS[newLevel];
      if (spot) spawnSparkles(spot.stake.x, spot.stake.y - 4, 18);
    }
    if (initialized && lastBonusCount !== null && newBonus > lastBonusCount) {
      const s = BONUS_SPOTS[newBonus - 1];
      if (s) spawnSparkles(s.x, s.y, 10);
    }

    lastLevel = newLevel;
    lastBonusCount = newBonus;
    level = newLevel;
    bonusCount = newBonus;
    renderHud();
  }

  function celebrate() {
    if (!initialized) return;
    farmer.mode = 'celebrating';
    farmer.celebrateUntil = nowSec() + 2.4;
    farmer.spawnAcc = 0;
    for (let i = 0; i < 6; i++) {
      spawn({
        type: i % 2 ? 'heart' : 'star',
        x: farmer.x + (Math.random() - 0.5) * 16, y: farmer.y - 16,
        vx: (Math.random() - 0.5) * 18, vy: -16 - Math.random() * 10,
        life: 1.4, max: 1.4,
      });
    }
  }

  function refreshLabels() {
    if (!initialized) return;
    canvas.setAttribute('aria-label', opts.t('farmCanvasLabel'));
    applyCollapsed();
    renderStatusChip(true);
    renderHud();
  }

  function setExpanded(flag) {
    expanded = Boolean(flag);
  }

  window.FocusFarm = { init, update, celebrate, refreshLabels, setExpanded };
})();
