/* ============================================
   DigitalLogic Pro — Interactive Dot Grid Background
   Pure Canvas 2D | 60 FPS | Cursor Repulsion
   ============================================ */

window.ThreeBG = {
  canvas: null,
  ctx: null,
  dots: [],
  mouse: { x: -9999, y: -9999 },
  animationId: null,
  isMobile: false,

  /* ---- Config ---- */
  cfg: {
    spacing: 38,           // px between dots
    dotRadius: 1.5,        // base dot size
    color: [56, 189, 248], // RGB: sky-blue / cyan
    baseFade: 0.35,        // base opacity of dots
    repelRadius: 120,      // px radius of mouse repulsion
    repelStrength: 0.55,   // how far dots push (0–1)
    returnSpeed: 0.06,     // how fast they snap back
    pushSpeed: 0.18,       // how fast they push out
    scaleBoost: 2.8,       // max size multiplier near cursor
    gradientLayers: true,  // subtle depth gradient overlay
  },

  init() {
    this.canvas = document.getElementById('three-canvas');
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.isMobile = window.innerWidth < 768 ||
      ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

    this.resize();
    this.buildGrid();
    this.bindEvents();
    this.animate();
  },

  resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },

  buildGrid() {
    this.dots = [];
    const cfg   = this.cfg;
    const W     = this.canvas.width;
    const H     = this.canvas.height;
    // Reduce density on mobile for perf
    const sp    = this.isMobile ? cfg.spacing * 1.8 : cfg.spacing;

    // Offset the grid slightly so it feels natural
    const startX = (W % sp) / 2;
    const startY = (H % sp) / 2;

    for (let x = startX; x < W; x += sp) {
      for (let y = startY; y < H; y += sp) {
        this.dots.push({
          ox: x,      // origin x
          oy: y,      // origin y
          cx: x,      // current x (animated)
          cy: y,      // current y
          vx: 0,      // velocity
          vy: 0,
          scale: 1,   // size multiplier
          opacity: cfg.baseFade,
        });
      }
    }
  },

  bindEvents() {
    if (!this.isMobile) {
      window.addEventListener('mousemove', (e) => {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
      });
      window.addEventListener('mouseleave', () => {
        this.mouse.x = -9999;
        this.mouse.y = -9999;
      });
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        this.resize();
        this.buildGrid();
      }, 120);
    });
  },

  /* ---------- Draw one frame ---------- */
  drawFrame() {
    const ctx = this.ctx;
    const W   = this.canvas.width;
    const H   = this.canvas.height;
    const cfg = this.cfg;
    const [r, g, b] = cfg.color;
    const mx  = this.mouse.x;
    const my  = this.mouse.y;

    // Clear
    ctx.clearRect(0, 0, W, H);

    // ── Gradient base fill ──────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W * 0.5, H);
    bg.addColorStop(0,   '#020617');
    bg.addColorStop(0.4, '#0B1120');
    bg.addColorStop(1,   '#0F172A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // ── Subtle radial vignette ──────────────────────────────────
    const vig = ctx.createRadialGradient(W/2, H/2, H*0.1, W/2, H/2, H*0.85);
    vig.addColorStop(0, 'rgba(2,6,23,0)');
    vig.addColorStop(1, 'rgba(2,6,23,0.6)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // ── Dots ───────────────────────────────────────────────────
    for (let i = 0; i < this.dots.length; i++) {
      const d = this.dots[i];

      // Vector from dot origin to mouse
      const dx = d.ox - mx;
      const dy = d.oy - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const inRange = dist < cfg.repelRadius && dist > 0;

      if (inRange) {
        // Normalised repulsion force — stronger closer to cursor
        const force = (1 - dist / cfg.repelRadius);
        const targetX = d.ox + (dx / dist) * force * cfg.repelRadius * cfg.repelStrength;
        const targetY = d.oy + (dy / dist) * force * cfg.repelRadius * cfg.repelStrength;

        d.cx += (targetX - d.cx) * cfg.pushSpeed;
        d.cy += (targetY - d.cy) * cfg.pushSpeed;

        // Scale and brighten near cursor
        d.scale   += (1 + (1 - force) * cfg.scaleBoost - d.scale)   * 0.18;
        d.opacity += (cfg.baseFade + force * 0.55 - d.opacity) * 0.18;
      } else {
        // Gently return to origin
        d.cx += (d.ox - d.cx) * cfg.returnSpeed;
        d.cy += (d.oy - d.cy) * cfg.returnSpeed;
        d.scale   += (1 - d.scale)         * cfg.returnSpeed;
        d.opacity += (cfg.baseFade - d.opacity) * cfg.returnSpeed;
      }

      // Draw dot
      const radius = cfg.dotRadius * d.scale;
      ctx.beginPath();
      ctx.arc(d.cx, d.cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${Math.min(d.opacity, 0.9)})`;
      ctx.fill();
    }

    // ── Cursor proximity glow pool ──────────────────────────────
    if (mx > 0 && mx < W) {
      const glowR = ctx.createRadialGradient(mx, my, 0, mx, my, cfg.repelRadius * 0.9);
      glowR.addColorStop(0,   `rgba(${r},${g},${b},0.06)`);
      glowR.addColorStop(0.5, `rgba(${r},${g},${b},0.02)`);
      glowR.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = glowR;
      ctx.fillRect(0, 0, W, H);
    }
  },

  animate() {
    this.drawFrame();
    this.animationId = requestAnimationFrame(() => this.animate());
  },

  destroy() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
  }
};
