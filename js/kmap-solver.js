/* ============================================
   DigitalLogic Pro — K-Map Solver Engine
   Supports 2, 3, 4, 5, and 6 variables
   ============================================ */

window.KMapSolver = {
  numVars: 3,
  cells: {},       // { mintermIndex: 0|1|'x' }
  groups: [],
  expression: '',
  mode: 'SOP',     // SOP or POS

  /* ---------- Initialize K-Map ---------- */
  init(numVars = 3) {
    this.numVars = numVars;
    this.cells = {};
    this.groups = [];
    this.expression = '';
    const total = Math.pow(2, numVars);
    for (let i = 0; i < total; i++) {
      this.cells[i] = 0;
    }
  },

  /* ---------- Set cell value ---------- */
  setCell(index, value) {
    this.cells[index] = value;
  },

  toggleCell(index) {
    const current = this.cells[index];
    if (current === 0) this.cells[index] = 1;
    else if (current === 1) this.cells[index] = 'x';
    else this.cells[index] = 0;
    return this.cells[index];
  },

  /* ---------- Get grid layout for variable count ---------- */
  getGridLayout() {
    switch (this.numVars) {
      case 2: return { rows: 2, cols: 2, rowVars: 1, colVars: 1 };
      case 3: return { rows: 2, cols: 4, rowVars: 1, colVars: 2 };
      case 4: return { rows: 4, cols: 4, rowVars: 2, colVars: 2 };
      case 5: return { rows: 4, cols: 4, rowVars: 2, colVars: 2, maps: 2, splitVar: 1 };
      case 6: return { rows: 4, cols: 4, rowVars: 2, colVars: 2, maps: 4, splitVars: 2 };
      default: return { rows: 2, cols: 4, rowVars: 1, colVars: 2 };
    }
  },

  /* ---------- Gray code for headers ---------- */
  grayCode(bits) {
    return DLUtils.grayCode(bits);
  },

  /* ---------- Get minterm index from row/col gray codes ---------- */
  getMintermIndex(rowGray, colGray, mapIndex = 0) {
    if (this.numVars <= 4) {
      return DLUtils.bin2dec(rowGray + colGray);
    }
    if (this.numVars === 5) {
      const mapBit = mapIndex.toString();
      return DLUtils.bin2dec(mapBit + rowGray + colGray);
    }
    if (this.numVars === 6) {
      const mapBits = DLUtils.dec2bin(mapIndex, 2);
      // Use gray code for map index too
      const mapGray = this.grayCode(2);
      return DLUtils.bin2dec(mapGray[mapIndex] + rowGray + colGray);
    }
    return 0;
  },

  /* ---------- Get all minterms where value is 1 ---------- */
  getMinterms() {
    return Object.entries(this.cells)
      .filter(([, v]) => v === 1)
      .map(([k]) => parseInt(k));
  },

  /* ---------- Get all don't cares ---------- */
  getDontCares() {
    return Object.entries(this.cells)
      .filter(([, v]) => v === 'x')
      .map(([k]) => parseInt(k));
  },

  /* ---------- Get maxterms (where value is 0) ---------- */
  getMaxterms() {
    return Object.entries(this.cells)
      .filter(([, v]) => v === 0)
      .map(([k]) => parseInt(k));
  },

  /* ---------- SOLVE: Find prime implicants ---------- */
  solve() {
    const minterms = this.getMinterms();
    const dontCares = this.getDontCares();
    
    if (minterms.length === 0) {
      this.expression = '0';
      this.groups = [];
      return { expression: '0', groups: [], steps: [] };
    }

    const total = Math.pow(2, this.numVars);
    if (minterms.length + dontCares.length === total) {
      this.expression = '1';
      this.groups = [{ cells: minterms.concat(dontCares), term: '1' }];
      return { expression: '1', groups: this.groups, steps: [] };
    }

    if (this.mode === 'SOP') {
      return this.solveSOP(minterms, dontCares);
    } else {
      return this.solvePOS();
    }
  },

  /* ---------- Solve SOP ---------- */
  solveSOP(minterms, dontCares) {
    const allTerms = [...minterms, ...dontCares];
    const steps = [];

    // Step 1: Convert to binary
    const bits = this.numVars;
    const binaryTerms = allTerms.map(m => ({
      minterm: m,
      binary: DLUtils.dec2bin(m, bits),
      used: false,
      isDontCare: dontCares.includes(m)
    }));

    steps.push({
      title: 'Binary Representation',
      desc: `Convert minterms to ${bits}-bit binary`
    });

    // Step 2: Find all prime implicants using Quine-McCluskey approach
    let currentGroup = binaryTerms.map(t => ({
      binary: t.binary,
      minterms: [t.minterm],
      isDontCare: t.isDontCare
    }));

    const primeImplicants = [];
    let round = 0;

    while (currentGroup.length > 0) {
      const nextGroup = [];
      const used = new Set();

      for (let i = 0; i < currentGroup.length; i++) {
        let wasCombined = false;
        for (let j = i + 1; j < currentGroup.length; j++) {
          const combined = this.combineTerms(currentGroup[i].binary, currentGroup[j].binary);
          if (combined) {
            const newMinterms = [...new Set([...currentGroup[i].minterms, ...currentGroup[j].minterms])];
            const exists = nextGroup.some(g => g.binary === combined && 
              g.minterms.length === newMinterms.length &&
              g.minterms.every(m => newMinterms.includes(m)));
            
            if (!exists) {
              nextGroup.push({
                binary: combined,
                minterms: newMinterms,
                isDontCare: newMinterms.every(m => dontCares.includes(m))
              });
            }
            used.add(i);
            used.add(j);
            wasCombined = true;
          }
        }
        if (!used.has(i)) {
          primeImplicants.push(currentGroup[i]);
        }
      }

      round++;
      if (nextGroup.length > 0) {
        steps.push({
          title: `Combination Round ${round}`,
          desc: `Combined terms, found ${nextGroup.length} new groups`
        });
      }
      currentGroup = nextGroup;
    }

    steps.push({
      title: 'Prime Implicants Found',
      desc: `${primeImplicants.length} prime implicant(s) identified`
    });

    // Step 3: Select essential prime implicants
    const essentialPIs = this.selectEssentialPIs(primeImplicants, minterms);

    steps.push({
      title: 'Essential Prime Implicants',
      desc: `${essentialPIs.length} essential PI(s) selected for minimum cover`
    });

    // Step 4: Generate expression
    this.groups = essentialPIs.map((pi, idx) => ({
      cells: pi.minterms,
      term: this.binaryToTerm(pi.binary, 'SOP'),
      binary: pi.binary,
      groupIndex: idx
    }));

    const terms = essentialPIs
      .filter(pi => !pi.isDontCare)
      .map(pi => this.binaryToTerm(pi.binary, 'SOP'));

    this.expression = terms.length > 0 ? terms.join(' + ') : '0';

    steps.push({
      title: 'Simplified Expression (SOP)',
      desc: `F = ${this.expression}`
    });

    return { expression: this.expression, groups: this.groups, steps };
  },

  /* ---------- Solve POS ---------- */
  solvePOS() {
    const maxterms = this.getMaxterms();
    const dontCares = this.getDontCares();

    if (maxterms.length === 0) {
      this.expression = '1';
      this.groups = [];
      return { expression: '1', groups: [], steps: [] };
    }

    // For POS, we group the 0s
    const allTerms = [...maxterms, ...dontCares];
    const bits = this.numVars;
    
    let currentGroup = allTerms.map(t => ({
      binary: DLUtils.dec2bin(t, bits),
      minterms: [t],
      isDontCare: dontCares.includes(t)
    }));

    const primeImplicants = [];

    while (currentGroup.length > 0) {
      const nextGroup = [];
      const used = new Set();

      for (let i = 0; i < currentGroup.length; i++) {
        for (let j = i + 1; j < currentGroup.length; j++) {
          const combined = this.combineTerms(currentGroup[i].binary, currentGroup[j].binary);
          if (combined) {
            const newMinterms = [...new Set([...currentGroup[i].minterms, ...currentGroup[j].minterms])];
            const exists = nextGroup.some(g => g.binary === combined);
            if (!exists) {
              nextGroup.push({
                binary: combined,
                minterms: newMinterms,
                isDontCare: newMinterms.every(m => dontCares.includes(m))
              });
            }
            used.add(i);
            used.add(j);
          }
        }
        if (!used.has(i)) primeImplicants.push(currentGroup[i]);
      }
      currentGroup = nextGroup;
    }

    const essentialPIs = this.selectEssentialPIs(primeImplicants, maxterms);

    this.groups = essentialPIs.map((pi, idx) => ({
      cells: pi.minterms,
      term: this.binaryToTerm(pi.binary, 'POS'),
      binary: pi.binary,
      groupIndex: idx
    }));

    const terms = essentialPIs
      .filter(pi => !pi.isDontCare)
      .map(pi => '(' + this.binaryToTerm(pi.binary, 'POS') + ')');

    this.expression = terms.length > 0 ? terms.join('·') : '1';

    return { expression: this.expression, groups: this.groups, steps: [] };
  },

  /* ---------- Combine two binary terms ---------- */
  combineTerms(a, b) {
    let diffCount = 0;
    let diffPos = -1;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) {
        diffCount++;
        diffPos = i;
        if (diffCount > 1) return null;
      }
    }
    if (diffCount !== 1) return null;
    return a.substring(0, diffPos) + '-' + a.substring(diffPos + 1);
  },

  /* ---------- Select essential prime implicants ---------- */
  selectEssentialPIs(primeImplicants, requiredTerms) {
    const selected = [];
    const covered = new Set();
    const pis = primeImplicants.map(pi => ({ ...pi }));

    // Find essential PIs (cover a minterm that no other PI covers)
    let changed = true;
    while (changed) {
      changed = false;
      for (const term of requiredTerms) {
        if (covered.has(term)) continue;
        const covering = pis.filter(pi => 
          !selected.includes(pi) && pi.minterms.includes(term)
        );
        if (covering.length === 1) {
          selected.push(covering[0]);
          covering[0].minterms.forEach(m => covered.add(m));
          changed = true;
        }
      }
    }

    // Greedy cover remaining
    const uncovered = requiredTerms.filter(m => !covered.has(m));
    while (uncovered.length > 0) {
      let bestPI = null;
      let bestCount = 0;
      for (const pi of pis) {
        if (selected.includes(pi)) continue;
        const count = pi.minterms.filter(m => uncovered.includes(m)).length;
        if (count > bestCount) {
          bestCount = count;
          bestPI = pi;
        }
      }
      if (!bestPI) break;
      selected.push(bestPI);
      bestPI.minterms.forEach(m => {
        const idx = uncovered.indexOf(m);
        if (idx !== -1) uncovered.splice(idx, 1);
      });
    }

    return selected;
  },

  /* ---------- Convert binary pattern to term ---------- */
  binaryToTerm(binary, mode = 'SOP') {
    const vars = DLUtils.varNames(this.numVars);
    const parts = [];

    for (let i = 0; i < binary.length; i++) {
      if (binary[i] === '-') continue;
      if (mode === 'SOP') {
        parts.push(binary[i] === '1' ? vars[i] : vars[i] + "'");
      } else {
        parts.push(binary[i] === '0' ? vars[i] : vars[i] + "'");
      }
    }

    if (parts.length === 0) return mode === 'SOP' ? '1' : '0';
    return mode === 'SOP' ? parts.join('') : parts.join(' + ');
  },

  /* ---------- Set from minterms string ---------- */
  setFromMinterms(mintermStr, dontCareStr = '') {
    const minterms = DLUtils.parseTerms(mintermStr);
    const dontCares = DLUtils.parseTerms(dontCareStr);
    const total = Math.pow(2, this.numVars);
    
    for (let i = 0; i < total; i++) {
      if (minterms.includes(i)) this.cells[i] = 1;
      else if (dontCares.includes(i)) this.cells[i] = 'x';
      else this.cells[i] = 0;
    }
  },

  /* ---------- Reset all cells ---------- */
  reset() {
    const total = Math.pow(2, this.numVars);
    for (let i = 0; i < total; i++) {
      this.cells[i] = 0;
    }
    this.groups = [];
    this.expression = '';
  }
};
