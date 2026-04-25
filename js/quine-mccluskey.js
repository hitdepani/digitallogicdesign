/* ============================================
   DigitalLogic Pro — Quine-McCluskey Engine
   ============================================ */

window.QuineMcCluskey = {
  numVars: 4,
  minterms: [],
  dontCares: [],

  init(numVars, minterms, dontCares = []) {
    this.numVars = numVars;
    this.minterms = minterms.sort((a, b) => a - b);
    this.dontCares = dontCares.sort((a, b) => a - b);
  },

  solve() {
    const allTerms = [...this.minterms, ...this.dontCares];
    const bits = this.numVars;
    const steps = [];

    if (this.minterms.length === 0) {
      return { expression: '0', primeImplicants: [], steps: [], piChart: null };
    }

    // Step 1: Convert to binary and group by number of 1s
    const groups = {};
    allTerms.forEach(m => {
      const bin = DLUtils.dec2bin(m, bits);
      const ones = DLUtils.countOnes(bin);
      if (!groups[ones]) groups[ones] = [];
      groups[ones].push({
        binary: bin,
        minterms: [m],
        used: false
      });
    });

    steps.push({
      title: 'Step 1: Group by Number of 1s',
      type: 'groups',
      data: JSON.parse(JSON.stringify(groups))
    });

    // Step 2: Iterative combining
    let currentGroups = groups;
    let round = 1;
    const allPrimeImplicants = [];

    while (true) {
      const nextGroups = {};
      const groupKeys = Object.keys(currentGroups).map(Number).sort((a, b) => a - b);
      let combined = false;

      for (let i = 0; i < groupKeys.length - 1; i++) {
        const key1 = groupKeys[i];
        const key2 = groupKeys[i + 1];
        
        if (key2 - key1 !== 1) continue;

        for (const term1 of currentGroups[key1]) {
          for (const term2 of currentGroups[key2]) {
            const diff = this.findDiff(term1.binary, term2.binary);
            if (diff !== -1) {
              const newBin = term1.binary.substring(0, diff) + '-' + term1.binary.substring(diff + 1);
              const newMinterms = [...new Set([...term1.minterms, ...term2.minterms])].sort((a, b) => a - b);

              if (!nextGroups[key1]) nextGroups[key1] = [];
              
              const exists = nextGroups[key1].some(t => t.binary === newBin);
              if (!exists) {
                nextGroups[key1].push({
                  binary: newBin,
                  minterms: newMinterms,
                  used: false
                });
              }

              term1.used = true;
              term2.used = true;
              combined = true;
            }
          }
        }
      }

      // Collect unused terms as prime implicants
      for (const key of Object.keys(currentGroups)) {
        for (const term of currentGroups[key]) {
          if (!term.used) {
            const exists = allPrimeImplicants.some(pi => pi.binary === term.binary);
            if (!exists) {
              allPrimeImplicants.push({
                binary: term.binary,
                minterms: term.minterms
              });
            }
          }
        }
      }

      if (!combined) break;

      steps.push({
        title: `Step 2.${round}: Combination Round ${round}`,
        type: 'combination',
        data: JSON.parse(JSON.stringify(nextGroups))
      });

      currentGroups = nextGroups;
      round++;
    }

    steps.push({
      title: 'Step 3: Prime Implicants',
      type: 'primeImplicants',
      data: allPrimeImplicants.map(pi => ({
        binary: pi.binary,
        minterms: pi.minterms,
        term: this.binaryToTerm(pi.binary)
      }))
    });

    // Step 3: Prime Implicant Chart
    const piChart = this.buildPIChart(allPrimeImplicants);
    
    steps.push({
      title: 'Step 4: Prime Implicant Chart',
      type: 'piChart',
      data: piChart
    });

    // Step 4: Select essential PIs
    const selectedPIs = this.selectEssentialPIs(allPrimeImplicants, piChart);

    steps.push({
      title: 'Step 5: Essential Prime Implicants',
      type: 'essential',
      data: selectedPIs.map(pi => ({
        binary: pi.binary,
        minterms: pi.minterms,
        term: this.binaryToTerm(pi.binary)
      }))
    });

    // Generate expression
    const terms = selectedPIs.map(pi => this.binaryToTerm(pi.binary));
    const expression = terms.join(' + ') || '0';

    steps.push({
      title: 'Step 6: Final Expression',
      type: 'result',
      data: { expression: 'F = ' + expression }
    });

    return {
      expression,
      primeImplicants: allPrimeImplicants,
      essential: selectedPIs,
      steps,
      piChart
    };
  },

  findDiff(a, b) {
    let diffCount = 0;
    let diffPos = -1;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) {
        diffCount++;
        diffPos = i;
        if (diffCount > 1) return -1;
      }
    }
    return diffCount === 1 ? diffPos : -1;
  },

  buildPIChart(primeImplicants) {
    const chart = {};
    for (const pi of primeImplicants) {
      const key = pi.binary;
      chart[key] = {};
      for (const m of this.minterms) {
        chart[key][m] = pi.minterms.includes(m);
      }
    }
    return chart;
  },

  selectEssentialPIs(primeImplicants, chart) {
    const selected = [];
    const covered = new Set();

    // Find essential PIs
    for (const m of this.minterms) {
      if (covered.has(m)) continue;
      const covering = primeImplicants.filter(pi => pi.minterms.includes(m));
      if (covering.length === 1) {
        if (!selected.includes(covering[0])) {
          selected.push(covering[0]);
          covering[0].minterms.forEach(t => covered.add(t));
        }
      }
    }

    // Cover remaining with greedy approach
    let uncovered = this.minterms.filter(m => !covered.has(m));
    while (uncovered.length > 0) {
      let best = null;
      let bestCount = 0;
      for (const pi of primeImplicants) {
        if (selected.includes(pi)) continue;
        const count = pi.minterms.filter(m => uncovered.includes(m)).length;
        if (count > bestCount) {
          bestCount = count;
          best = pi;
        }
      }
      if (!best) break;
      selected.push(best);
      best.minterms.forEach(m => covered.add(m));
      uncovered = this.minterms.filter(m => !covered.has(m));
    }

    return selected;
  },

  binaryToTerm(binary) {
    const vars = DLUtils.varNames(this.numVars);
    const parts = [];
    for (let i = 0; i < binary.length; i++) {
      if (binary[i] === '-') continue;
      parts.push(binary[i] === '1' ? vars[i] : vars[i] + "'");
    }
    return parts.length > 0 ? parts.join('') : '1';
  }
};
