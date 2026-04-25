/* ============================================
   DigitalLogic Pro — Utilities
   ============================================ */

window.DLUtils = {
  /* ---------- Toast Notification System ---------- */
  _toastContainer: null,
  
  initToast() {
    if (!this._toastContainer) {
      this._toastContainer = document.createElement('div');
      this._toastContainer.className = 'toast-container';
      document.body.appendChild(this._toastContainer);
    }
  },

  toast(message, type = 'info', duration = 3000) {
    this.initToast();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
    toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span> ${message}`;
    this._toastContainer.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  },

  /* ---------- Copy to Clipboard ---------- */
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      this.toast('Copied to clipboard!', 'success');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      this.toast('Copied to clipboard!', 'success');
    }
  },

  /* ---------- Scroll Reveal Observer ---------- */
  initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
      observer.observe(el);
    });
  },

  /* ---------- Ripple Effect ---------- */
  addRipple(e, el) {
    const rect = el.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    el.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  },

  /* ---------- Debounce & Throttle ---------- */
  debounce(fn, delay = 250) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  throttle(fn, limit = 100) {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  /* ---------- Animate Counter ---------- */
  animateCounter(el, target, duration = 2000) {
    let start = 0;
    const startTime = performance.now();
    const step = (timestamp) => {
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  },

  /* ---------- Generate Unique ID ---------- */
  uid() {
    return '_' + Math.random().toString(36).substr(2, 9);
  },

  /* ---------- Local Storage ---------- */
  save(key, value) {
    try { localStorage.setItem('dl_' + key, JSON.stringify(value)); } catch {}
  },

  load(key, fallback = null) {
    try {
      const v = localStorage.getItem('dl_' + key);
      return v ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  },

  /* ---------- Format Boolean Expression ---------- */
  formatExpression(expr) {
    return expr
      .replace(/\*/g, '·')
      .replace(/\+/g, ' + ')
      .replace(/!/g, "'")
      .replace(/NOT\s*/gi, "'");
  },

  /* ---------- Gray Code ---------- */
  grayCode(n) {
    if (n === 0) return [''];
    if (n === 1) return ['0', '1'];
    const prev = this.grayCode(n - 1);
    const result = [];
    for (let i = 0; i < prev.length; i++) result.push('0' + prev[i]);
    for (let i = prev.length - 1; i >= 0; i--) result.push('1' + prev[i]);
    return result;
  },

  /* ---------- Binary helpers ---------- */
  dec2bin(dec, bits) {
    return dec.toString(2).padStart(bits, '0');
  },

  bin2dec(bin) {
    return parseInt(bin, 2);
  },

  countOnes(bin) {
    return bin.split('').filter(c => c === '1').length;
  },

  /* ---------- Parse minterm/maxterm input ---------- */
  parseTerms(input) {
    return input.split(/[,\s]+/)
      .map(s => s.trim())
      .filter(s => s !== '')
      .map(Number)
      .filter(n => !isNaN(n) && n >= 0);
  },

  /* ---------- Variable names ---------- */
  varNames(n) {
    return ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, n);
  }
};
