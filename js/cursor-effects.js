/* ============================================
   DigitalLogic Pro — Premium Cursor
   Dark-glow dot · Trailing ring · Hover expand
   ============================================ */

window.CursorFX = {
  cursor:     null,  // inner dot
  ring:       null,  // outer ring
  glow:       null,  // soft radial glow blob
  trail:      [],    // fading dot trail
  TRAIL_LEN:  10,

  /* Raw mouse target */
  mx: 0, my: 0,
  /* Smooth-followed positions */
  dotX: 0, dotY: 0,
  ringX: 0, ringY: 0,

  isHover:  false,
  isTouch:  false,

  init() {
    // Skip on touch devices
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      this.isTouch = true;
      document.body.style.cursor = 'auto';
      return;
    }

    this.buildDOM();
    this.bindEvents();
    this.loop();
  },

  buildDOM() {
    // ── Inner dot ──────────────────────────────
    this.cursor = this.el(`
      position:fixed; top:0; left:0; pointer-events:none; z-index:9999;
      width:8px; height:8px; border-radius:50%;
      background:rgba(226,232,240,0.9);
      transform:translate(-50%,-50%);
      transition:width .15s ease, height .15s ease, background .15s ease;
      will-change:transform;
    `);

    // ── Outer ring ─────────────────────────────
    this.ring = this.el(`
      position:fixed; top:0; left:0; pointer-events:none; z-index:9998;
      width:36px; height:36px; border-radius:50%;
      border:1.5px solid rgba(56,189,248,0.35);
      transform:translate(-50%,-50%);
      transition:width .35s cubic-bezier(.34,1.56,.64,1),
                 height .35s cubic-bezier(.34,1.56,.64,1),
                 border-color .3s ease, opacity .3s ease;
      will-change:transform;
    `);

    // ── Soft glow blob (largest, slowest) ──────
    this.glow = this.el(`
      position:fixed; top:0; left:0; pointer-events:none; z-index:9997;
      width:180px; height:180px; border-radius:50%;
      background:radial-gradient(circle, rgba(56,189,248,0.055) 0%, transparent 70%);
      transform:translate(-50%,-50%);
      will-change:transform;
    `);

    // ── Trail dots ─────────────────────────────
    for (let i = 0; i < this.TRAIL_LEN; i++) {
      const size = Math.max(1, 4 - i * 0.3);
      const op   = 0.25 - i * 0.022;
      const t    = this.el(`
        position:fixed; top:0; left:0; pointer-events:none; z-index:9996;
        width:${size}px; height:${size}px; border-radius:50%;
        background:rgba(56,189,248,${Math.max(0, op).toFixed(3)});
        transform:translate(-50%,-50%);
        will-change:transform;
      `);
      this.trail.push({ el: t, x: 0, y: 0 });
    }
  },

  /* Helper — create a div, set cssText, append to body, return it */
  el(css) {
    const d = document.createElement('div');
    d.style.cssText = css;
    document.body.appendChild(d);
    return d;
  },

  bindEvents() {
    document.addEventListener('mousemove', e => {
      this.mx = e.clientX;
      this.my = e.clientY;
    });

    // Interactive elements → expand
    const TARGETS = 'button,a,.kmap-cell,.output-cell,.nav-link,.neon-btn,input,textarea,select,.var-tab,.tab-btn,.feature-card';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(TARGETS)) this.onHover(true);
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(TARGETS)) this.onHover(false);
    });

    document.addEventListener('mousedown', () => this.onPress(true));
    document.addEventListener('mouseup',   () => this.onPress(false));
  },

  onHover(active) {
    this.isHover = active;
    if (!this.cursor) return;

    if (active) {
      /* Expand inner dot, lighten ring */
      this.cursor.style.width  = '12px';
      this.cursor.style.height = '12px';
      this.cursor.style.background = 'rgba(226,232,240,1)';
      this.ring.style.width    = '52px';
      this.ring.style.height   = '52px';
      this.ring.style.borderColor = 'rgba(56,189,248,0.6)';
    } else {
      this.cursor.style.width  = '8px';
      this.cursor.style.height = '8px';
      this.cursor.style.background = 'rgba(226,232,240,0.9)';
      this.ring.style.width    = '36px';
      this.ring.style.height   = '36px';
      this.ring.style.borderColor = 'rgba(56,189,248,0.35)';
    }
  },

  onPress(down) {
    if (!this.cursor) return;
    if (down) {
      this.cursor.style.width  = '6px';
      this.cursor.style.height = '6px';
      this.ring.style.width    = '28px';
      this.ring.style.height   = '28px';
    } else {
      this.onHover(this.isHover);
    }
  },

  /* rAF loop — lerp all positions */
  loop() {
    const FAST = 0.22;    // dot easing
    const RING = 0.10;    // ring easing (slower = trailing feel)
    const GLOW = 0.055;   // glow blob (very slow)

    /* Dot follows cursor closely */
    this.dotX += (this.mx - this.dotX) * FAST;
    this.dotY += (this.my - this.dotY) * FAST;

    /* Ring lags behind */
    this.ringX += (this.mx - this.ringX) * RING;
    this.ringY += (this.my - this.ringY) * RING;

    /* Glow blob — even slower, purely positional */
    if (this._glowX === undefined) { this._glowX = this.mx; this._glowY = this.my; }
    this._glowX += (this.mx - this._glowX) * GLOW;
    this._glowY += (this.my - this._glowY) * GLOW;

    /* Apply positions via transform for GPU compositing */
    if (this.cursor) this.cursor.style.transform = `translate(calc(${this.dotX}px - 50%), calc(${this.dotY}px - 50%))`;
    if (this.ring)   this.ring.style.transform   = `translate(calc(${this.ringX}px - 50%), calc(${this.ringY}px - 50%))`;
    if (this.glow)   this.glow.style.transform   = `translate(calc(${this._glowX}px - 50%), calc(${this._glowY}px - 50%))`;

    /* Trail — each dot follows the previous one */
    let px = this.dotX, py = this.dotY;
    for (let i = 0; i < this.trail.length; i++) {
      const t = this.trail[i];
      const s = 0.28 - i * 0.018;
      t.x += (px - t.x) * Math.max(0.05, s);
      t.y += (py - t.y) * Math.max(0.05, s);
      t.el.style.transform = `translate(calc(${t.x}px - 50%), calc(${t.y}px - 50%))`;
      px = t.x; py = t.y;
    }

    requestAnimationFrame(() => this.loop());
  }
};
