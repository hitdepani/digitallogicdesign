/* ============================================
   DigitalLogic Pro — Main Application
   SPA Router + Page Templates + Initialization
   ============================================ */

window.App = {
  currentPage: 'home',

  /* ---------- Initialize App ---------- */
  init() {
    this.renderShell();
    this.initRouter();
    ThreeBG.init();
    CursorFX.init();
    DLUtils.initToast();

    // Handle initial route
    const hash = window.location.hash.slice(2) || 'home';
    this.navigate(hash);

    // Nav scroll effect
    window.addEventListener('scroll', () => {
      const nav = document.querySelector('.main-nav');
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
    });
  },

  /* ---------- Router ---------- */
  initRouter() {
    window.addEventListener('hashchange', () => {
      const page = window.location.hash.slice(2) || 'home';
      this.navigate(page);
    });
  },

  navigate(page) {
    this.currentPage = page;
    const app = document.getElementById('app');
    
    // Update nav active state
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === page);
    });

    // Close mobile menu
    document.querySelector('.nav-links')?.classList.remove('open');
    document.querySelector('.nav-toggle')?.classList.remove('open');

    // Render page
    const pageContent = this.getPageContent(page);
    app.innerHTML = pageContent;
    app.scrollTop = 0;
    window.scrollTo(0, 0);

    // Initialize page-specific logic
    requestAnimationFrame(() => {
      this.initPage(page);
      DLUtils.initScrollReveal();
    });
  },

  getPageContent(page) {
    const pages = {
      home: this.homePage,
      kmap: this.kmapPage,
      'truth-table': this.truthTablePage,
      boolean: this.booleanPage,
      'quine-mccluskey': this.qmPage,
      gates: this.gatesPage,
      circuit: this.circuitPage,
    };
    const fn = pages[page];
    return fn ? fn() : this.homePage();
  },

  initPage(page) {
    const inits = {
      home: () => this.initHome(),
      kmap: () => this.initKMap(),
      'truth-table': () => this.initTruthTable(),
      boolean: () => this.initBoolean(),
      'quine-mccluskey': () => this.initQM(),
      gates: () => this.initGates(),
      circuit: () => this.initCircuit(),
    };
    if (inits[page]) inits[page]();
  },

  /* ---------- Shell ---------- */
  renderShell() {
    document.body.innerHTML = `
      <canvas id="three-canvas"></canvas>
      
      <nav class="main-nav" id="main-nav">
        <div class="nav-container">
          <a href="#/home" class="nav-logo">
            <div class="logo-icon">⚡</div>
            <span>DigitalLogic Pro</span>
          </a>
          <div class="nav-links" id="nav-links">
            <a href="#/home" class="nav-link" data-page="home">Home</a>
            <a href="#/kmap" class="nav-link" data-page="kmap">K-Map</a>
            <a href="#/truth-table" class="nav-link" data-page="truth-table">Truth Table</a>
            <a href="#/boolean" class="nav-link" data-page="boolean">Boolean Algebra</a>
            <a href="#/quine-mccluskey" class="nav-link" data-page="quine-mccluskey">Quine-McCluskey</a>
            <a href="#/gates" class="nav-link" data-page="gates">Logic Gates</a>
            <a href="#/circuit" class="nav-link" data-page="circuit">Circuit</a>
          </div>
          <button class="nav-toggle" id="nav-toggle" aria-label="Toggle menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </nav>

      <main id="app"></main>

      <footer class="main-footer">
        <div class="footer-content">
          <div class="footer-top">
            <div class="footer-brand">
              <h3>DigitalLogic Pro</h3>
              <p>A comprehensive digital electronics learning platform featuring K-Map solvers, truth table generators, Boolean algebra simplifiers, and interactive circuit design tools.</p>
            </div>
            <div class="footer-col">
              <h4>Tools</h4>
              <a href="#/kmap">K-Map Solver</a>
              <a href="#/truth-table">Truth Table</a>
              <a href="#/boolean">Boolean Algebra</a>
              <a href="#/quine-mccluskey">Quine-McCluskey</a>
            </div>
            <div class="footer-col">
              <h4>Simulate</h4>
              <a href="#/gates">Logic Gates</a>
              <a href="#/circuit">Circuit Drawer</a>
            </div>
            <div class="footer-col">
              <h4>Variables</h4>
              <a href="#/kmap">2 Variables</a>
              <a href="#/kmap">3 Variables</a>
              <a href="#/kmap">4 Variables</a>
              <a href="#/kmap">5 Variables</a>
              <a href="#/kmap">6 Variables</a>
            </div>
          </div>
          <div class="divider"></div>
          <div class="footer-bottom">
            <p>© 2026 <span class="credit-name" style="color:#b44aff;font-weight:700;">Depani Hit</span> — All rights reserved</p>
            <p class="footer-credits">
              <span style="color:#00f0ff;">Marwadi University ICT</span> &nbsp;|&nbsp;
              <a href="mailto:depanihit090@gmail.com" style="color:#ff2d7c;">depanihit090@gmail.com</a>
            </p>
          </div>
        </div>
      </footer>
    `;

    // Mobile menu toggle
    document.getElementById('nav-toggle')?.addEventListener('click', function() {
      this.classList.toggle('open');
      document.getElementById('nav-links')?.classList.toggle('open');
    });
  },

  /* ==========================================
     PAGE TEMPLATES
     ========================================== */

  /* ---------- HOME PAGE ---------- */
  homePage() {
    return `
    <div class="page active" id="page-home">
      <section class="hero-section">
        <div class="hero-content reveal">
          <div class="hero-badge animate-glow">
            <span>⚡</span> Digital Electronics Platform
          </div>
          <h1 class="hero-title">
            <span class="line gradient-text">Master Digital</span>
            <span class="line" style="color:var(--text-primary)">Logic Design</span>
          </h1>
          <p class="hero-subtitle">
            Interactive K-Map solver for 2-6 variables, truth table generator, Boolean algebra simplifier, 
            Quine-McCluskey method, logic gate simulator, and circuit visualizer — all in one premium platform.
          </p>
          <div class="hero-cta">
            <a href="#/kmap" class="neon-btn filled lg">🗺️ K-Map Solver</a>
            <a href="#/gates" class="neon-btn lg purple">⚙️ Gate Simulator</a>
          </div>
          <div class="hero-stats">
            <div class="hero-stat reveal">
              <div class="stat-value" data-count="6">0</div>
              <div class="stat-label">Variable Support</div>
            </div>
            <div class="hero-stat reveal">
              <div class="stat-value" data-count="7">0</div>
              <div class="stat-label">Logic Gates</div>
            </div>
            <div class="hero-stat reveal">
              <div class="stat-value" data-count="64">0</div>
              <div class="stat-label">Max Cells</div>
            </div>
            <div class="hero-stat reveal">
              <div class="stat-value" data-count="11">0</div>
              <div class="stat-label">Boolean Laws</div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header reveal">
            <span class="badge cyan section-badge">FEATURES</span>
            <h2 class="gradient-text">Powerful Tools</h2>
            <p>Everything you need to master digital electronics, all in one place.</p>
          </div>
          <div class="features-grid reveal-stagger">
            <a href="#/kmap" class="glass-card feature-card hover-3d reveal">
              <div class="feature-icon cyan">🗺️</div>
              <h3>K-Map Solver</h3>
              <p>Interactive Karnaugh Maps for 2 to 6 variables with automatic grouping, don't care conditions, SOP and POS output.</p>
              <span class="feature-link">Open Tool →</span>
            </a>
            <a href="#/truth-table" class="glass-card feature-card hover-3d reveal">
              <div class="feature-icon purple">📊</div>
              <h3>Truth Table Generator</h3>
              <p>Generate truth tables from Boolean expressions or build manually. Extract minterms, maxterms, SOP and POS forms.</p>
              <span class="feature-link">Open Tool →</span>
            </a>
            <a href="#/boolean" class="glass-card feature-card hover-3d reveal">
              <div class="feature-icon pink">🧮</div>
              <h3>Boolean Algebra</h3>
              <p>Step-by-step expression simplification with law identification. Learn De Morgan's, Absorption, Distribution, and more.</p>
              <span class="feature-link">Open Tool →</span>
            </a>
            <a href="#/quine-mccluskey" class="glass-card feature-card hover-3d reveal">
              <div class="feature-icon green">📋</div>
              <h3>Quine-McCluskey</h3>
              <p>Tabular method for Boolean minimization. Visualize grouping, prime implicant charts, and essential PI selection step by step.</p>
              <span class="feature-link">Open Tool →</span>
            </a>
            <a href="#/gates" class="glass-card feature-card hover-3d reveal">
              <div class="feature-icon yellow">⚙️</div>
              <h3>Logic Gates</h3>
              <p>Interactive reference for all 7 basic logic gates: AND, OR, NOT, NAND, NOR, XOR, XNOR — with truth tables and symbols.</p>
              <span class="feature-link">Open Tool →</span>
            </a>
            <a href="#/circuit" class="glass-card feature-card hover-3d reveal">
              <div class="feature-icon orange">🔌</div>
              <h3>Circuit Visualizer</h3>
              <p>Convert Boolean expressions to circuit diagrams. View as SVG schematics or ASCII art representations.</p>
              <span class="feature-link">Open Tool →</span>
            </a>
          </div>
        </div>
      </section>
    </div>`;
  },

  initHome() {
    // Animate counters
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count);
      DLUtils.animateCounter(el, target, 1500);
    });
  },

  /* ---------- K-MAP PAGE ---------- */
  kmapPage() {
    return `
    <div class="page active" id="page-kmap">
      <div class="container">
        <div class="page-header reveal">
          <h1 class="gradient-text">K-Map Solver</h1>
          <p>Interactive Karnaugh Map for 2 to 6 variables. Click cells to toggle values (0 → 1 → X → 0). Solve for SOP or POS expressions.</p>
        </div>

        <div class="kmap-workspace">
          <div class="kmap-main">
            <!-- Variable tabs -->
            <div class="glass-card reveal">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
                <div class="var-tabs" id="kmap-var-tabs">
                  <button class="var-tab" data-vars="2">2 Var</button>
                  <button class="var-tab active" data-vars="3">3 Var</button>
                  <button class="var-tab" data-vars="4">4 Var</button>
                  <button class="var-tab" data-vars="5">5 Var</button>
                  <button class="var-tab" data-vars="6">6 Var</button>
                </div>
                <div class="kmap-controls">
                  <div class="toggle-group">
                    <span class="toggle-label" id="sop-label" style="color:var(--neon-cyan);">SOP</span>
                    <label class="toggle-switch">
                      <input type="checkbox" id="kmap-mode-toggle">
                      <span class="toggle-slider"></span>
                    </label>
                    <span class="toggle-label" id="pos-label">POS</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Input mode -->
            <div class="glass-card reveal">
              <h4 style="margin-bottom:12px;font-size:14px;color:var(--text-secondary);">Input Method</h4>
              <div class="kmap-input-mode">
                <button class="mode-btn active" data-mode="click" id="mode-click">Click Cells</button>
                <button class="mode-btn" data-mode="minterms" id="mode-minterms">Enter Minterms</button>
              </div>
              <div id="minterm-input-area" style="display:none;margin-top:16px;">
                <div class="minterm-input">
                  <input type="text" class="neon-input" id="minterm-input" placeholder="e.g. 1, 3, 5, 7">
                  <button class="neon-btn sm" onclick="App.applyMinterms()">Apply</button>
                </div>
                <div class="minterm-input" style="margin-top:8px;">
                  <input type="text" class="neon-input" id="dontcare-input" placeholder="Don't cares: e.g. 2, 6">
                  <span style="font-size:12px;color:var(--text-muted);white-space:nowrap;">Don't Cares</span>
                </div>
              </div>
            </div>

            <!-- K-Map Grid -->
            <div class="glass-card reveal">
              <div id="kmap-grid-area" style="overflow-x:auto;"></div>
            </div>

            <!-- Action buttons -->
            <div class="glass-card reveal" style="display:flex;gap:12px;flex-wrap:wrap;">
              <button class="neon-btn filled" onclick="App.solveKMap()">⚡ Solve & Highlight Groups</button>
              <button class="neon-btn" onclick="App.resetKMap()">↺ Reset</button>
              <button class="neon-btn purple" onclick="App.copyKMapResult()">📋 Copy Expression</button>
            </div>

            <!-- Steps -->
            <div class="glass-card reveal" id="kmap-steps-container" style="display:none;">
              <h4 style="margin-bottom:16px;">
                <span class="gradient-text">Solution Steps</span>
              </h4>
              <div id="kmap-steps" class="steps-panel"></div>
            </div>
          </div>

          <!-- Results Sidebar -->
          <div class="kmap-results">
            <div class="glass-card reveal">
              <h4 style="margin-bottom:16px;">
                <span class="gradient-text">Results</span>
              </h4>
              <div class="result-expression">
                <div class="result-label" id="result-mode-label">SOP Expression</div>
                <div class="result-value" id="kmap-result">Click cells and press Solve</div>
              </div>
              <div style="margin-top:16px;">
                <div class="result-label">Minterms (1s)</div>
                <div class="result-minterms" id="kmap-minterms">—</div>
              </div>
              <div style="margin-top:12px;">
                <div class="result-label">Don't Cares (X)</div>
                <div class="result-minterms" id="kmap-dontcares">—</div>
              </div>
              <div style="margin-top:12px;">
                <div class="result-label">Maxterms (0s)</div>
                <div class="result-minterms" id="kmap-maxterms">—</div>
              </div>
            </div>

            <!-- Quick reference -->
            <div class="glass-card reveal" style="margin-top:16px;">
              <h4 style="margin-bottom:12px;font-size:14px;">💡 Quick Tips</h4>
              <ul style="font-size:13px;color:var(--text-secondary);line-height:2;">
                <li>• Click cells to cycle: <span style="color:var(--text-muted)">0</span> → <span style="color:var(--neon-green)">1</span> → <span style="color:var(--neon-yellow)">X</span></li>
                <li>• Groups must be powers of 2</li>
                <li>• Adjacent cells differ by 1 bit</li>
                <li>• Wrapping is allowed (edges connect)</li>
                <li>• Don't cares (X) are included in groups but not in the expression</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  },

  initKMap() {
    KMapSolver.init(3);
    this.renderKMapGrid();

    // Variable tabs
    document.querySelectorAll('#kmap-var-tabs .var-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#kmap-var-tabs .var-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const vars = parseInt(tab.dataset.vars);
        KMapSolver.init(vars);
        App.renderKMapGrid();
        App.updateKMapInfo();
      });
    });

    // Mode toggle (SOP/POS)
    document.getElementById('kmap-mode-toggle')?.addEventListener('change', function() {
      KMapSolver.mode = this.checked ? 'POS' : 'SOP';
      document.getElementById('sop-label').style.color = this.checked ? 'var(--text-secondary)' : 'var(--neon-cyan)';
      document.getElementById('pos-label').style.color = this.checked ? 'var(--neon-cyan)' : 'var(--text-secondary)';
      document.getElementById('result-mode-label').textContent = this.checked ? 'POS Expression' : 'SOP Expression';
    });

    // Input mode toggle
    document.querySelectorAll('.kmap-input-mode .mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.kmap-input-mode .mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const area = document.getElementById('minterm-input-area');
        if (btn.dataset.mode === 'minterms') {
          area.style.display = 'block';
        } else {
          area.style.display = 'none';
        }
      });
    });
  },

  renderKMapGrid() {
    const area = document.getElementById('kmap-grid-area');
    if (!area) return;
    
    const n = KMapSolver.numVars;
    const vars = DLUtils.varNames(n);

    if (n <= 4) {
      area.innerHTML = this.buildSingleKMapTable(n, vars, 0);
    } else if (n === 5) {
      area.innerHTML = `
        <div class="kmap-5var-wrapper">
          <div>
            <div class="kmap-sub-label">${vars[0]} = 0</div>
            ${this.buildSingleKMapTable(n, vars, 0)}
          </div>
          <div>
            <div class="kmap-sub-label">${vars[0]} = 1</div>
            ${this.buildSingleKMapTable(n, vars, 1)}
          </div>
        </div>`;
    } else {
      const mapGray = DLUtils.grayCode(2);
      area.innerHTML = `
        <div class="kmap-6var-wrapper">
          ${[0,1,2,3].map(i => `<div>
            <div class="kmap-sub-label">${vars[0]}${vars[1]} = ${mapGray[i]}</div>
            ${this.buildSingleKMapTable(n, vars, i)}
          </div>`).join('')}
        </div>`;
    }
  },

  buildSingleKMapTable(numVars, vars, mapIndex) {
    let rowVars, colVars, rowCodes, colCodes;

    if (numVars === 2) {
      rowVars = vars[0]; colVars = vars[1];
      rowCodes = ['0', '1']; colCodes = ['0', '1'];
    } else if (numVars === 3) {
      rowVars = vars[0]; colVars = vars.slice(1).join('');
      rowCodes = ['0', '1']; colCodes = DLUtils.grayCode(2);
    } else {
      // 4, 5, 6 vars — always 4×4 sub-grid
      if (numVars === 4) {
        rowVars = vars.slice(0, 2).join('');
        colVars = vars.slice(2).join('');
      } else if (numVars === 5) {
        rowVars = vars.slice(1, 3).join('');
        colVars = vars.slice(3).join('');
      } else {
        rowVars = vars.slice(2, 4).join('');
        colVars = vars.slice(4).join('');
      }
      rowCodes = DLUtils.grayCode(2);
      colCodes = DLUtils.grayCode(2);
    }

    let html = '<table class="kmap-table">';
    
    // Header row
    html += '<thead><tr>';
    html += `<th class="corner"><span class="kmap-var-label left">${rowVars}</span>\\<span class="kmap-var-label top">${colVars}</span></th>`;
    colCodes.forEach(c => {
      html += `<th>${c}</th>`;
    });
    html += '</tr></thead><tbody>';

    // Data rows
    rowCodes.forEach(r => {
      html += '<tr>';
      html += `<th class="row-header">${r}</th>`;
      colCodes.forEach(c => {
        let mintermIndex;
        if (numVars <= 4) {
          mintermIndex = DLUtils.bin2dec(r + c);
        } else if (numVars === 5) {
          mintermIndex = DLUtils.bin2dec(mapIndex.toString() + r + c);
        } else {
          const mapGray = DLUtils.grayCode(2);
          mintermIndex = DLUtils.bin2dec(mapGray[mapIndex] + r + c);
        }
        const val = KMapSolver.cells[mintermIndex] || 0;
        html += `<td class="kmap-cell" data-minterm="${mintermIndex}" data-value="${val}" onclick="App.toggleKMapCell(${mintermIndex}, this)">
          <span class="cell-minterm">${mintermIndex}</span>
          ${val === 'x' ? 'X' : val}
        </td>`;
      });
      html += '</tr>';
    });

    html += '</tbody></table>';
    return html;
  },

  toggleKMapCell(index, el) {
    const newVal = KMapSolver.toggleCell(index);
    el.dataset.value = newVal;
    el.innerHTML = `<span class="cell-minterm">${index}</span>${newVal === 'x' ? 'X' : newVal}`;
    this.updateKMapInfo();
  },

  updateKMapInfo() {
    const minterms = KMapSolver.getMinterms();
    const dontCares = KMapSolver.getDontCares();
    const maxterms = KMapSolver.getMaxterms();

    document.getElementById('kmap-minterms').textContent = minterms.length > 0 
      ? 'Σm(' + minterms.join(', ') + ')' : '—';
    document.getElementById('kmap-dontcares').textContent = dontCares.length > 0 
      ? 'd(' + dontCares.join(', ') + ')' : '—';
    document.getElementById('kmap-maxterms').textContent = maxterms.length > 0 
      ? 'ΠM(' + maxterms.join(', ') + ')' : '—';
  },

  applyMinterms() {
    const mintermStr = document.getElementById('minterm-input')?.value || '';
    const dontcareStr = document.getElementById('dontcare-input')?.value || '';
    KMapSolver.setFromMinterms(mintermStr, dontcareStr);
    this.renderKMapGrid();
    this.updateKMapInfo();
    DLUtils.toast('Minterms applied!', 'success');
  },

  solveKMap() {
    const result = KMapSolver.solve();
    
    // Update expression
    document.getElementById('kmap-result').innerHTML = 
      `<span style="color:var(--neon-green);font-weight:600;">F = ${result.expression}</span>`;
    
    this.updateKMapInfo();

    // Highlight groups on cells
    document.querySelectorAll('.kmap-cell').forEach(cell => {
      cell.style.outline = 'none';
    });

    const groupColors = [
      'rgba(0,240,255,0.25)', 'rgba(255,45,124,0.25)', 'rgba(0,255,136,0.25)',
      'rgba(255,215,0,0.25)', 'rgba(180,74,255,0.25)', 'rgba(255,107,53,0.25)',
      'rgba(77,124,255,0.25)', 'rgba(255,255,255,0.15)'
    ];
    const groupBorders = [
      '#00f0ff', '#ff2d7c', '#00ff88', '#ffd700', '#b44aff', '#ff6b35', '#4d7cff', '#ffffff'
    ];

    result.groups.forEach((group, idx) => {
      const colorIdx = idx % groupColors.length;
      group.cells.forEach(mintermIdx => {
        const cell = document.querySelector(`.kmap-cell[data-minterm="${mintermIdx}"]`);
        if (cell) {
          cell.style.background = groupColors[colorIdx];
          cell.style.outline = `2px solid ${groupBorders[colorIdx]}`;
          cell.style.outlineOffset = '-1px';
        }
      });
    });

    // Show steps
    const stepsContainer = document.getElementById('kmap-steps-container');
    const stepsEl = document.getElementById('kmap-steps');
    if (result.steps.length > 0 && stepsContainer && stepsEl) {
      stepsContainer.style.display = 'block';
      stepsEl.innerHTML = result.steps.map(step => `
        <div class="step-item">
          <div class="step-title">${step.title}</div>
          <div class="step-desc">${step.desc}</div>
        </div>
      `).join('');
    }

    DLUtils.toast('K-Map solved!', 'success');
  },

  resetKMap() {
    KMapSolver.reset();
    this.renderKMapGrid();
    this.updateKMapInfo();
    document.getElementById('kmap-result').textContent = 'Click cells and press Solve';
    const stepsContainer = document.getElementById('kmap-steps-container');
    if (stepsContainer) stepsContainer.style.display = 'none';
    DLUtils.toast('K-Map reset', 'info');
  },

  copyKMapResult() {
    if (KMapSolver.expression) {
      DLUtils.copyToClipboard('F = ' + KMapSolver.expression);
    } else {
      DLUtils.toast('No expression to copy', 'warning');
    }
  },

  /* ---------- TRUTH TABLE PAGE ---------- */
  truthTablePage() {
    return `
    <div class="page active" id="page-truth-table">
      <div class="container">
        <div class="page-header reveal">
          <h1 class="gradient-text">Truth Table Generator</h1>
          <p>Generate truth tables from Boolean expressions or create them manually. Extract SOP/POS, minterms, and maxterms.</p>
        </div>

        <div class="truth-table-workspace">
          <div class="tt-main">
            <!-- Controls -->
            <div class="glass-card reveal">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
                <div class="var-tabs" id="tt-var-tabs">
                  <button class="var-tab" data-vars="2">2 Var</button>
                  <button class="var-tab active" data-vars="3">3 Var</button>
                  <button class="var-tab" data-vars="4">4 Var</button>
                  <button class="var-tab" data-vars="5">5 Var</button>
                  <button class="var-tab" data-vars="6">6 Var</button>
                </div>
                <button class="neon-btn sm" onclick="App.resetTruthTable()">↺ Reset</button>
              </div>
            </div>

            <!-- Expression Input -->
            <div class="glass-card reveal">
              <h4 style="margin-bottom:12px;font-size:14px;color:var(--text-secondary);">Generate from Expression</h4>
              <div class="tt-expression-input">
                <div class="input-group" style="flex:1">
                  <input type="text" class="neon-input" id="tt-expression" placeholder="e.g. AB + A'C or A AND B OR NOT C">
                </div>
                <button class="neon-btn filled sm" onclick="App.generateFromExpression()">Generate</button>
              </div>
              <div class="tt-operator-btns" style="margin-top:12px;">
                <button class="tt-operator-btn" onclick="App.insertOp('A')">A</button>
                <button class="tt-operator-btn" onclick="App.insertOp('B')">B</button>
                <button class="tt-operator-btn" onclick="App.insertOp('C')">C</button>
                <button class="tt-operator-btn" onclick="App.insertOp('D')">D</button>
                <button class="tt-operator-btn" onclick="App.insertOp(\"'\")">NOT (')</button>
                <button class="tt-operator-btn" onclick="App.insertOp('+')">OR (+)</button>
                <button class="tt-operator-btn" onclick="App.insertOp('·')">AND (·)</button>
                <button class="tt-operator-btn" onclick="App.insertOp('⊕')">XOR (⊕)</button>
                <button class="tt-operator-btn" onclick="App.insertOp('(')">(</button>
                <button class="tt-operator-btn" onclick="App.insertOp(')')">)</button>
              </div>
            </div>

            <!-- Truth Table -->
            <div class="glass-card reveal">
              <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Click output cells (Y) to toggle: 0 → 1 → X</p>
              <div class="truth-table-container" id="tt-table-area"></div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="tt-sidebar">
            <div class="glass-card reveal">
              <h4 style="margin-bottom:16px;"><span class="gradient-text">Analysis</span></h4>
              
              <div class="result-section">
                <div class="result-label">SOP Expression</div>
                <div class="result-value" id="tt-sop" style="font-size:14px;">—</div>
              </div>
              <div class="result-section">
                <div class="result-label">POS Expression</div>
                <div class="result-value" id="tt-pos" style="font-size:14px;color:var(--neon-purple);">—</div>
              </div>
              <div class="divider"></div>
              <div class="result-section">
                <div class="result-label">Minterms</div>
                <div class="minterm-list" id="tt-minterms">—</div>
              </div>
              <div class="result-section">
                <div class="result-label">Maxterms</div>
                <div class="maxterm-list" id="tt-maxterms">—</div>
              </div>
              <div class="result-section">
                <div class="result-label">Don't Cares</div>
                <div class="result-minterms" id="tt-dontcares">—</div>
              </div>
              <div class="divider"></div>
              <button class="neon-btn sm" style="width:100%;" onclick="App.sendToKMap()">📤 Send to K-Map</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  },

  initTruthTable() {
    TruthTableEngine.init(3);
    this.renderTruthTable();

    document.querySelectorAll('#tt-var-tabs .var-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#tt-var-tabs .var-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        TruthTableEngine.init(parseInt(tab.dataset.vars));
        App.renderTruthTable();
        App.updateTTAnalysis();
      });
    });
  },

  renderTruthTable() {
    const area = document.getElementById('tt-table-area');
    if (!area) return;
    
    const rows = TruthTableEngine.getRows();
    const vars = DLUtils.varNames(TruthTableEngine.numVars);

    let html = '<table class="truth-table"><thead><tr>';
    html += '<th>#</th>';
    vars.forEach(v => { html += `<th>${v}</th>`; });
    html += '<th class="output-header">Y</th>';
    html += '</tr></thead><tbody>';

    rows.forEach(row => {
      const isMinterm = row.output === 1;
      const isMaxterm = row.output === 0;
      html += `<tr class="${isMinterm ? 'minterm-row' : isMaxterm ? 'maxterm-row' : ''}">`;
      html += `<td class="row-num">${row.index}</td>`;
      vars.forEach(v => {
        html += `<td class="input-val">${row.inputs[v]}</td>`;
      });
      html += `<td class="output-cell" data-value="${row.output}" data-row="${row.index}" onclick="App.toggleTTCell(${row.index}, this)">${row.output === 'x' ? 'X' : row.output}</td>`;
      html += '</tr>';
    });

    html += '</tbody></table>';
    area.innerHTML = html;
  },

  toggleTTCell(row, el) {
    const newVal = TruthTableEngine.toggleOutput(row);
    el.dataset.value = newVal;
    el.textContent = newVal === 'x' ? 'X' : newVal;
    
    // Update row class
    const tr = el.closest('tr');
    tr.className = newVal === 1 ? 'minterm-row' : newVal === 0 ? 'maxterm-row' : '';
    
    this.updateTTAnalysis();
  },

  updateTTAnalysis() {
    const minterms = TruthTableEngine.getMinterms();
    const maxterms = TruthTableEngine.getMaxterms();
    const dontCares = TruthTableEngine.getDontCares();

    document.getElementById('tt-sop').textContent = TruthTableEngine.generateSOP() || '—';
    document.getElementById('tt-pos').textContent = TruthTableEngine.generatePOS() || '—';
    document.getElementById('tt-minterms').innerHTML = minterms.length > 0 
      ? '<span>Σm(' + minterms.join(', ') + ')</span>' : '—';
    document.getElementById('tt-maxterms').innerHTML = maxterms.length > 0 
      ? '<span>ΠM(' + maxterms.join(', ') + ')</span>' : '—';
    document.getElementById('tt-dontcares').textContent = dontCares.length > 0 
      ? 'd(' + dontCares.join(', ') + ')' : '—';
  },

  generateFromExpression() {
    const expr = document.getElementById('tt-expression')?.value;
    if (!expr) { DLUtils.toast('Enter an expression first', 'error'); return; }
    TruthTableEngine.parseExpression(expr);
    this.renderTruthTable();
    this.updateTTAnalysis();
    DLUtils.toast('Truth table generated!', 'success');
  },

  insertOp(op) {
    const input = document.getElementById('tt-expression');
    if (input) {
      const pos = input.selectionStart;
      const text = input.value;
      input.value = text.slice(0, pos) + op + text.slice(pos);
      input.focus();
      input.setSelectionRange(pos + op.length, pos + op.length);
    }
  },

  resetTruthTable() {
    TruthTableEngine.reset();
    this.renderTruthTable();
    this.updateTTAnalysis();
    DLUtils.toast('Truth table reset', 'info');
  },

  sendToKMap() {
    const minterms = TruthTableEngine.getMinterms();
    const dontCares = TruthTableEngine.getDontCares();
    KMapSolver.init(TruthTableEngine.numVars);
    KMapSolver.setFromMinterms(minterms.join(','), dontCares.join(','));
    window.location.hash = '#/kmap';
    DLUtils.toast('Data sent to K-Map!', 'success');
  },

  /* ---------- BOOLEAN ALGEBRA PAGE ---------- */
  booleanPage() {
    const laws = BooleanAlgebra.getLaws();
    return `
    <div class="page active" id="page-boolean">
      <div class="container">
        <div class="page-header reveal">
          <h1 class="gradient-text">Boolean Algebra Simplifier</h1>
          <p>Enter a Boolean expression to simplify step-by-step. See which law is applied at each stage.</p>
        </div>

        <div class="boolean-workspace">
          <div class="bool-main">
            <div class="glass-card reveal">
              <h4 style="margin-bottom:12px;font-size:14px;color:var(--text-secondary);">Enter Boolean Expression</h4>
              <div class="tt-expression-input">
                <div class="input-group" style="flex:1">
                  <input type="text" class="neon-input" id="bool-expression" placeholder="e.g. AB + AB' + A'B or A·(A+B)">
                </div>
                <button class="neon-btn filled sm" onclick="App.simplifyBoolean()">Simplify</button>
              </div>
              <div class="tt-operator-btns" style="margin-top:12px;">
                <button class="tt-operator-btn" onclick="App.insertBoolOp('A')">A</button>
                <button class="tt-operator-btn" onclick="App.insertBoolOp('B')">B</button>
                <button class="tt-operator-btn" onclick="App.insertBoolOp('C')">C</button>
                <button class="tt-operator-btn" onclick="App.insertBoolOp(\"'\")">NOT (')</button>
                <button class="tt-operator-btn" onclick="App.insertBoolOp('+')">OR (+)</button>
                <button class="tt-operator-btn" onclick="App.insertBoolOp('·')">AND (·)</button>
                <button class="tt-operator-btn" onclick="App.insertBoolOp('(')">(</button>
                <button class="tt-operator-btn" onclick="App.insertBoolOp(')')">)</button>
              </div>
            </div>

            <!-- Result -->
            <div class="glass-card reveal" id="bool-result-card" style="display:none;">
              <div class="result-expression" style="margin-bottom:20px;">
                <div class="result-label">Simplified Expression</div>
                <div class="result-value" id="bool-result" style="font-size:22px;">—</div>
              </div>
              <h4 style="margin-bottom:16px;font-size:14px;">Step-by-Step Simplification</h4>
              <div class="simplification-steps" id="bool-steps"></div>
            </div>
          </div>

          <!-- Laws Reference -->
          <div class="laws-reference">
            <div class="glass-card reveal">
              <h4 style="margin-bottom:16px;"><span class="gradient-text">Boolean Laws</span></h4>
              ${laws.map(law => `
                <div class="law-item">
                  <div class="law-name">${law.name}</div>
                  ${law.formulas.map(f => `<div class="law-formula">${f}</div>`).join('')}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>`;
  },

  initBoolean() {},

  simplifyBoolean() {
    const expr = document.getElementById('bool-expression')?.value;
    if (!expr) { DLUtils.toast('Enter an expression first', 'error'); return; }

    const result = BooleanAlgebra.simplify(expr);
    
    document.getElementById('bool-result-card').style.display = 'block';
    document.getElementById('bool-result').innerHTML = 
      `<span style="color:var(--neon-green);">${result.result}</span>`;
    
    document.getElementById('bool-steps').innerHTML = result.steps.map((step, i) => `
      <div class="simp-step" style="animation: slide-in-up 0.4s ease ${i * 0.1}s both;">
        <div class="step-num">${i + 1}</div>
        <div class="step-content">
          <div class="step-expression">${step.expression}</div>
          <div class="step-law">${step.law}</div>
        </div>
      </div>
    `).join('');

    DLUtils.toast('Expression simplified!', 'success');
  },

  insertBoolOp(op) {
    const input = document.getElementById('bool-expression');
    if (input) {
      const pos = input.selectionStart;
      input.value = input.value.slice(0, pos) + op + input.value.slice(pos);
      input.focus();
      input.setSelectionRange(pos + op.length, pos + op.length);
    }
  },

  /* ---------- QUINE-McCLUSKEY PAGE ---------- */
  qmPage() {
    return `
    <div class="page active" id="page-qm">
      <div class="container">
        <div class="page-header reveal">
          <h1 class="gradient-text">Quine-McCluskey Method</h1>
          <p>Tabular method for Boolean function minimization. Enter minterms and see the step-by-step solution.</p>
        </div>

        <div class="qm-workspace">
          <div class="qm-main">
            <div class="glass-card reveal">
              <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end;">
                <div class="input-group" style="flex:1;min-width:200px;">
                  <label style="color:var(--text-secondary);font-size:13px;">Number of Variables</label>
                  <select class="neon-input" id="qm-vars" style="cursor:pointer;">
                    <option value="3">3 Variables</option>
                    <option value="4" selected>4 Variables</option>
                    <option value="5">5 Variables</option>
                    <option value="6">6 Variables</option>
                  </select>
                </div>
                <div class="input-group" style="flex:2;min-width:200px;">
                  <label style="color:var(--text-secondary);font-size:13px;">Minterms (comma separated)</label>
                  <input type="text" class="neon-input" id="qm-minterms" placeholder="e.g. 0, 1, 2, 5, 6, 7, 8, 9, 14">
                </div>
                <div class="input-group" style="flex:1;min-width:150px;">
                  <label style="color:var(--text-secondary);font-size:13px;">Don't Cares</label>
                  <input type="text" class="neon-input" id="qm-dontcares" placeholder="e.g. 10, 11">
                </div>
                <button class="neon-btn filled" onclick="App.solveQM()">⚡ Solve</button>
              </div>
            </div>

            <!-- Steps -->
            <div id="qm-steps-area"></div>
          </div>

          <!-- Result -->
          <div>
            <div class="glass-card reveal" id="qm-result-card" style="position:sticky;top:90px;">
              <h4 style="margin-bottom:16px;"><span class="gradient-text">Result</span></h4>
              <div class="result-expression">
                <div class="result-label">Minimized Expression</div>
                <div class="result-value" id="qm-result" style="font-size:16px;">Enter minterms and click Solve</div>
              </div>
              <div style="margin-top:16px;" id="qm-pi-list"></div>
              <div class="divider"></div>
              <button class="neon-btn sm purple" style="width:100%;margin-top:8px;" onclick="App.sendQMToKMap()">📤 View in K-Map</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  },

  initQM() {},

  solveQM() {
    const numVars = parseInt(document.getElementById('qm-vars')?.value || '4');
    const minterms = DLUtils.parseTerms(document.getElementById('qm-minterms')?.value || '');
    const dontCares = DLUtils.parseTerms(document.getElementById('qm-dontcares')?.value || '');

    if (minterms.length === 0) {
      DLUtils.toast('Enter at least one minterm', 'error');
      return;
    }

    QuineMcCluskey.init(numVars, minterms, dontCares);
    const result = QuineMcCluskey.solve();

    // Update result
    document.getElementById('qm-result').innerHTML = 
      `<span style="color:var(--neon-green);font-weight:600;">F = ${result.expression}</span>`;

    // PI List
    const piList = document.getElementById('qm-pi-list');
    if (piList && result.essential) {
      piList.innerHTML = `
        <div class="result-label">Essential Prime Implicants</div>
        ${result.essential.map(pi => `
          <div style="padding:6px 0;font-family:var(--font-mono);font-size:13px;color:var(--text-secondary);">
            <span style="color:var(--neon-cyan);">${pi.binary}</span> → 
            <span style="color:var(--neon-green);">${App.piToTerm(pi.binary, numVars)}</span>
            <span style="color:var(--text-muted);"> [${pi.minterms.join(',')}]</span>
          </div>
        `).join('')}`;
    }

    // Render steps
    const stepsArea = document.getElementById('qm-steps-area');
    if (stepsArea) {
      stepsArea.innerHTML = result.steps.map((step, i) => {
        let content = '';
        
        if (step.type === 'groups') {
          content = this.renderQMGroups(step.data, numVars);
        } else if (step.type === 'combination') {
          content = this.renderQMCombination(step.data);
        } else if (step.type === 'primeImplicants') {
          content = this.renderQMPIs(step.data);
        } else if (step.type === 'piChart') {
          content = this.renderQMPIChart(step.data, minterms);
        } else if (step.type === 'essential') {
          content = this.renderQMEssential(step.data);
        } else if (step.type === 'result') {
          content = `<div class="result-value" style="font-size:18px;color:var(--neon-green);padding:8px 0;">${step.data.expression}</div>`;
        }

        return `
          <div class="glass-card reveal" style="margin-bottom:16px;animation: slide-in-up 0.4s ease ${i*0.08}s both;">
            <h4 style="margin-bottom:12px;font-size:14px;color:var(--neon-cyan);">${step.title}</h4>
            ${content}
          </div>`;
      }).join('');
    }

    DLUtils.toast('Quine-McCluskey solved!', 'success');
  },

  piToTerm(binary, numVars) {
    return QuineMcCluskey.binaryToTerm.call({ numVars }, binary);
  },

  renderQMGroups(groups, numVars) {
    let html = '<div class="qm-table-container"><table class="qm-table"><thead><tr>';
    html += '<th>Group</th><th>Minterm</th><th>Binary</th>';
    html += '</tr></thead><tbody>';
    
    Object.entries(groups).sort(([a], [b]) => a - b).forEach(([ones, terms]) => {
      terms.forEach((t, i) => {
        html += '<tr>';
        if (i === 0) html += `<td rowspan="${terms.length}" style="color:var(--neon-cyan);font-weight:600;">${ones} one${ones !== '1' ? 's' : ''}</td>`;
        html += `<td>${t.minterms.join(', ')}</td>`;
        html += `<td style="color:var(--neon-green);">${t.binary}</td>`;
        html += '</tr>';
      });
    });
    
    html += '</tbody></table></div>';
    return html;
  },

  renderQMCombination(groups) {
    let html = '<div class="qm-table-container"><table class="qm-table"><thead><tr>';
    html += '<th>Group</th><th>Minterms</th><th>Binary</th>';
    html += '</tr></thead><tbody>';
    
    Object.entries(groups).forEach(([key, terms]) => {
      terms.forEach(t => {
        html += `<tr><td>${key}</td>`;
        html += `<td>${t.minterms.join(', ')}</td>`;
        html += `<td class="dash">${t.binary}</td></tr>`;
      });
    });
    
    html += '</tbody></table></div>';
    return html;
  },

  renderQMPIs(pis) {
    let html = '<div class="qm-table-container"><table class="qm-table"><thead><tr>';
    html += '<th>Binary</th><th>Minterms</th><th>Term</th>';
    html += '</tr></thead><tbody>';
    
    pis.forEach(pi => {
      html += `<tr>`;
      html += `<td class="prime">${pi.binary}</td>`;
      html += `<td>${pi.minterms.join(', ')}</td>`;
      html += `<td style="color:var(--neon-green);">${pi.term}</td>`;
      html += '</tr>';
    });
    
    html += '</tbody></table></div>';
    return html;
  },

  renderQMPIChart(chart, minterms) {
    if (!chart) return '';
    const pis = Object.keys(chart);
    
    let html = '<div class="qm-pi-chart"><table class="qm-pi-table"><thead><tr>';
    html += '<th>PI</th>';
    minterms.forEach(m => { html += `<th>${m}</th>`; });
    html += '</tr></thead><tbody>';

    pis.forEach(pi => {
      html += '<tr>';
      html += `<td style="color:var(--neon-purple);font-weight:600;">${pi}</td>`;
      minterms.forEach(m => {
        const covers = chart[pi][m];
        html += `<td class="${covers ? 'essential' : ''}">${covers ? '<span class="pi-check">✓</span>' : ''}</td>`;
      });
      html += '</tr>';
    });

    html += '</tbody></table></div>';
    return html;
  },

  renderQMEssential(essentials) {
    return essentials.map(pi => `
      <div style="padding:8px;margin-bottom:4px;background:rgba(0,255,136,0.04);border-radius:8px;font-family:var(--font-mono);font-size:13px;">
        <span style="color:var(--neon-cyan);">${pi.binary}</span> → 
        <span style="color:var(--neon-green);font-weight:600;">${pi.term}</span>
        <span style="color:var(--text-muted);"> covers [${pi.minterms.join(', ')}]</span>
      </div>
    `).join('');
  },

  sendQMToKMap() {
    const numVars = parseInt(document.getElementById('qm-vars')?.value || '4');
    const minterms = document.getElementById('qm-minterms')?.value || '';
    const dontCares = document.getElementById('qm-dontcares')?.value || '';
    KMapSolver.init(numVars);
    KMapSolver.setFromMinterms(minterms, dontCares);
    window.location.hash = '#/kmap';
    DLUtils.toast('Data sent to K-Map!', 'success');
  },

  /* ---------- LOGIC GATES PAGE ---------- */
  gatesPage() {
    const gateNames = GateSimulator.getGateNames();
    return `
    <div class="page active" id="page-gates">
      <div class="container">
        <div class="page-header reveal">
          <h1 class="gradient-text">Logic Gates Reference</h1>
          <p>Complete reference for all 7 basic logic gates with symbols, equations, and truth tables. Click inputs to test each gate interactively.</p>
        </div>

        <div class="gate-reference-grid">
          ${gateNames.map(name => {
            const gate = GateSimulator.getGateInfo(name);
            const tt = GateSimulator.getTruthTable(name);
            const svg = GateSimulator.getGateSVG(name, 80, 60);
            
            return `
            <div class="glass-card gate-ref-card hover-3d reveal">
              <div class="gate-ref-header">
                <div class="gate-symbol">${svg}</div>
                <div>
                  <h4 style="color:var(--neon-cyan);">${name}</h4>
                  <div class="gate-equation">${gate.equation}</div>
                </div>
              </div>
              <table class="gate-truth-table">
                <thead><tr>
                  ${gate.inputs === 1 ? '<th>A</th>' : '<th>A</th><th>B</th>'}
                  <th style="color:var(--neon-green);">Y</th>
                </tr></thead>
                <tbody>
                  ${tt.map(row => `<tr>
                    ${row.inputs.map(i => `<td>${i}</td>`).join('')}
                    <td class="${row.output ? 'out-1' : 'out-0'}">${row.output}</td>
                  </tr>`).join('')}
                </tbody>
              </table>
              
              <!-- Interactive tester -->
              <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--glass-border);">
                <div style="font-size:11px;color:var(--text-muted);margin-bottom:8px;">INTERACTIVE TEST</div>
                <div style="display:flex;align-items:center;gap:12px;">
                  <button class="neon-btn sm gate-input-btn" data-gate="${name}" data-idx="0" onclick="App.toggleGateInput(this)">A = 0</button>
                  ${gate.inputs === 2 ? `<button class="neon-btn sm gate-input-btn" data-gate="${name}" data-idx="1" onclick="App.toggleGateInput(this)">B = 0</button>` : ''}
                  <span style="color:var(--text-muted);">→</span>
                  <span class="gate-output-display" id="gate-out-${name}" style="font-family:var(--font-mono);font-size:18px;font-weight:700;color:var(--text-muted);">Y = 0</span>
                </div>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
  },

  _gateInputs: {},

  initGates() {
    this._gateInputs = {};
    GateSimulator.getGateNames().forEach(name => {
      this._gateInputs[name] = [0, 0];
    });
  },

  toggleGateInput(btn) {
    const gate = btn.dataset.gate;
    const idx = parseInt(btn.dataset.idx);
    if (!this._gateInputs[gate]) this._gateInputs[gate] = [0, 0];
    
    this._gateInputs[gate][idx] = this._gateInputs[gate][idx] ? 0 : 1;
    const val = this._gateInputs[gate][idx];
    btn.textContent = `${idx === 0 ? 'A' : 'B'} = ${val}`;
    btn.style.borderColor = val ? 'var(--neon-green)' : '';
    btn.style.color = val ? 'var(--neon-green)' : '';

    // Evaluate
    const gateInfo = GateSimulator.getGateInfo(gate);
    const inputs = gateInfo.inputs === 1 
      ? [this._gateInputs[gate][0]] 
      : [this._gateInputs[gate][0], this._gateInputs[gate][1]];
    const output = GateSimulator.evaluate(gate, inputs);

    const outEl = document.getElementById(`gate-out-${gate}`);
    if (outEl) {
      outEl.textContent = `Y = ${output}`;
      outEl.style.color = output ? 'var(--neon-green)' : 'var(--text-muted)';
      if (output) {
        outEl.style.textShadow = '0 0 10px rgba(0,255,136,0.5)';
      } else {
        outEl.style.textShadow = 'none';
      }
    }
  },

  /* ---------- CIRCUIT PAGE ---------- */
  circuitPage() {
    return `
    <div class="page active" id="page-circuit">
      <div class="container">
        <div class="page-header reveal">
          <h1 class="gradient-text">Circuit Visualizer</h1>
          <p>Convert Boolean expressions into visual circuit diagrams. View as SVG schematic or ASCII art.</p>
        </div>

        <div class="circuit-workspace">
          <div class="glass-card reveal">
            <h4 style="margin-bottom:12px;font-size:14px;color:var(--text-secondary);">Enter Boolean Expression</h4>
            <div class="tt-expression-input">
              <div class="input-group" style="flex:1">
                <input type="text" class="neon-input" id="circuit-expression" placeholder="e.g. AB + A'C or A·B + C'" value="AB + A'C">
              </div>
              <button class="neon-btn filled sm" onclick="App.drawCircuit()">🔌 Draw Circuit</button>
            </div>
            <div class="tt-operator-btns" style="margin-top:12px;">
              <button class="tt-operator-btn" onclick="App.insertCircuitOp('A')">A</button>
              <button class="tt-operator-btn" onclick="App.insertCircuitOp('B')">B</button>
              <button class="tt-operator-btn" onclick="App.insertCircuitOp('C')">C</button>
              <button class="tt-operator-btn" onclick="App.insertCircuitOp('D')">D</button>
              <button class="tt-operator-btn" onclick="App.insertCircuitOp(\"'\")">NOT</button>
              <button class="tt-operator-btn" onclick="App.insertCircuitOp('+')">OR</button>
              <button class="tt-operator-btn" onclick="App.insertCircuitOp('·')">AND</button>
            </div>
          </div>

          <!-- View Mode -->
          <div class="glass-card reveal">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
              <h4><span class="gradient-text">Circuit Diagram</span></h4>
              <div class="circuit-mode-tabs">
                <button class="tab-btn active" id="circuit-svg-tab" onclick="App.setCircuitMode('svg')">SVG Visual</button>
                <button class="tab-btn" id="circuit-ascii-tab" onclick="App.setCircuitMode('ascii')">ASCII Art</button>
              </div>
            </div>
            <div id="circuit-svg-container" class="circuit-container"></div>
            <div id="circuit-ascii-container" class="circuit-container" style="display:none;">
              <pre class="circuit-ascii" id="circuit-ascii-output"></pre>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  },

  initCircuit() {
    // Draw default circuit
    setTimeout(() => this.drawCircuit(), 100);
  },

  drawCircuit() {
    const expr = document.getElementById('circuit-expression')?.value;
    if (!expr) { DLUtils.toast('Enter an expression first', 'error'); return; }

    // SVG
    CircuitDrawer.renderSVG(expr, 'circuit-svg-container');
    
    // ASCII
    const ascii = CircuitDrawer.renderASCII(expr);
    const asciiEl = document.getElementById('circuit-ascii-output');
    if (asciiEl) asciiEl.textContent = ascii;

    DLUtils.toast('Circuit drawn!', 'success');
  },

  setCircuitMode(mode) {
    const svgCont = document.getElementById('circuit-svg-container');
    const asciiCont = document.getElementById('circuit-ascii-container');
    const svgTab = document.getElementById('circuit-svg-tab');
    const asciiTab = document.getElementById('circuit-ascii-tab');

    if (mode === 'svg') {
      svgCont.style.display = 'block';
      asciiCont.style.display = 'none';
      svgTab.classList.add('active');
      asciiTab.classList.remove('active');
    } else {
      svgCont.style.display = 'none';
      asciiCont.style.display = 'block';
      svgTab.classList.remove('active');
      asciiTab.classList.add('active');
    }
  },

  insertCircuitOp(op) {
    const input = document.getElementById('circuit-expression');
    if (input) {
      const pos = input.selectionStart;
      input.value = input.value.slice(0, pos) + op + input.value.slice(pos);
      input.focus();
      input.setSelectionRange(pos + op.length, pos + op.length);
    }
  }
};

/* ---------- Initialize on DOM Ready ---------- */
document.addEventListener('DOMContentLoaded', () => App.init());
