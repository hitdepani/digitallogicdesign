/* ============================================
   DigitalLogic Pro — Boolean Algebra Simplifier
   ============================================ */

window.BooleanAlgebra = {
  /* ---------- Simplify with step tracking ---------- */
  simplify(expression) {
    const steps = [];
    let current = this.normalize(expression);
    steps.push({ expression: current, law: 'Original Expression' });

    const rules = [
      { name: 'Idempotent Law', fn: e => this.applyIdempotent(e) },
      { name: 'Complement Law', fn: e => this.applyComplement(e) },
      { name: 'Identity Law', fn: e => this.applyIdentity(e) },
      { name: 'Null Law', fn: e => this.applyNull(e) },
      { name: 'Absorption Law', fn: e => this.applyAbsorption(e) },
      { name: "De Morgan's Law", fn: e => this.applyDeMorgan(e) },
      { name: 'Double Negation', fn: e => this.applyDoubleNegation(e) },
      { name: 'Distributive Law', fn: e => this.applyDistributive(e) },
    ];

    let changed = true;
    let iterations = 0;
    const maxIter = 20;

    while (changed && iterations < maxIter) {
      changed = false;
      iterations++;
      for (const rule of rules) {
        const result = rule.fn(current);
        if (result !== current) {
          current = result;
          steps.push({ expression: current, law: rule.name });
          changed = true;
          break;
        }
      }
    }

    if (steps.length === 1) {
      steps.push({ expression: current, law: 'Already in simplest form' });
    }

    return { result: current, steps };
  },

  normalize(expr) {
    return expr.trim()
      .replace(/\s+/g, ' ')
      .replace(/\*/g, '·')
      .replace(/\bAND\b/gi, '·')
      .replace(/\bOR\b/gi, '+')
      .replace(/\bNOT\s*/gi, "'");
  },

  /* Idempotent: A + A = A, A·A = A */
  applyIdempotent(expr) {
    // A + A = A
    const sumTerms = expr.split('+').map(t => t.trim());
    const unique = [...new Set(sumTerms)];
    if (unique.length < sumTerms.length) {
      return unique.join(' + ');
    }
    return expr;
  },

  /* Complement: A + A' = 1, A·A' = 0 */
  applyComplement(expr) {
    const vars = expr.match(/[A-F]/gi);
    if (!vars) return expr;
    const uniqueVars = [...new Set(vars.map(v => v.toUpperCase()))];
    
    for (const v of uniqueVars) {
      const hasPlain = new RegExp(`(?<![A-Z])${v}(?!')`, 'i').test(expr);
      const hasComp = new RegExp(`${v}'`, 'i').test(expr);
      
      if (hasPlain && hasComp) {
        // Check if they're OR'd: A + A' = 1
        const sumTerms = expr.split('+').map(t => t.trim());
        const plainIdx = sumTerms.findIndex(t => t === v || t === v.toUpperCase());
        const compIdx = sumTerms.findIndex(t => t === v + "'" || t === v.toUpperCase() + "'");
        
        if (plainIdx !== -1 && compIdx !== -1) {
          const remaining = sumTerms.filter((_, i) => i !== plainIdx && i !== compIdx);
          if (remaining.length === 0) return '1';
          return '1 + ' + remaining.join(' + ');
        }

        // Check if they're AND'd: A·A' = 0
        const prodTerms = expr.split('·').map(t => t.trim());
        const pPlain = prodTerms.findIndex(t => t === v || t === v.toUpperCase());
        const pComp = prodTerms.findIndex(t => t === v + "'" || t === v.toUpperCase() + "'");
        
        if (pPlain !== -1 && pComp !== -1) {
          return '0';
        }
      }
    }
    return expr;
  },

  /* Identity: A + 0 = A, A·1 = A */
  applyIdentity(expr) {
    let result = expr;
    // A + 0 = A
    result = result.replace(/\b0\s*\+\s*/g, '');
    result = result.replace(/\s*\+\s*0\b/g, '');
    // A · 1 = A
    result = result.replace(/\b1\s*·\s*/g, '');
    result = result.replace(/\s*·\s*1\b/g, '');
    if (result.trim() === '') result = expr;
    return result;
  },

  /* Null: A + 1 = 1, A·0 = 0 */
  applyNull(expr) {
    // Check for A + 1 = 1
    const sumTerms = expr.split('+').map(t => t.trim());
    if (sumTerms.includes('1')) return '1';
    
    // Check for A·0 = 0
    const prodTerms = expr.split('·').map(t => t.trim());
    if (prodTerms.includes('0')) return '0';
    
    return expr;
  },

  /* Absorption: A + A·B = A, A·(A+B) = A */
  applyAbsorption(expr) {
    const sumTerms = expr.split('+').map(t => t.trim());
    if (sumTerms.length <= 1) return expr;

    const result = [];
    const absorbed = new Set();

    for (let i = 0; i < sumTerms.length; i++) {
      if (absorbed.has(i)) continue;
      let keep = true;
      for (let j = 0; j < sumTerms.length; j++) {
        if (i === j || absorbed.has(j)) continue;
        // If term j is a subset of term i (i.e., j absorbs i)
        if (sumTerms[i].includes(sumTerms[j]) && sumTerms[i] !== sumTerms[j]) {
          absorbed.add(i);
          keep = false;
          break;
        }
      }
      if (keep) result.push(sumTerms[i]);
    }

    return result.join(' + ') || expr;
  },

  /* De Morgan's: (A·B)' = A' + B', (A+B)' = A'·B' */
  applyDeMorgan(expr) {
    // Simple pattern matching for (X·Y)' or (X+Y)'
    let result = expr;
    
    // (A·B)' → A' + B'
    result = result.replace(/\(([^)]+)\)'/g, (match, inner) => {
      if (inner.includes('·')) {
        return inner.split('·').map(t => t.trim() + "'").join(' + ');
      }
      if (inner.includes('+')) {
        return inner.split('+').map(t => t.trim() + "'").join('·');
      }
      return match;
    });
    
    return result;
  },

  /* Double Negation: A'' = A */
  applyDoubleNegation(expr) {
    return expr.replace(/''/g, '');
  },

  /* Distributive: A·(B+C) = A·B + A·C (expansion) */
  applyDistributive(expr) {
    // Simple factoring: AB + AC = A(B+C)
    const sumTerms = expr.split('+').map(t => t.trim());
    if (sumTerms.length < 2) return expr;

    // Try to find common factor
    for (let i = 0; i < sumTerms.length - 1; i++) {
      for (let j = i + 1; j < sumTerms.length; j++) {
        const common = this.findCommonFactor(sumTerms[i], sumTerms[j]);
        if (common) {
          const rem1 = sumTerms[i].replace(common, '').replace(/^·|·$/g, '').trim() || '1';
          const rem2 = sumTerms[j].replace(common, '').replace(/^·|·$/g, '').trim() || '1';
          const newTerms = [...sumTerms];
          newTerms[i] = `${common}·(${rem1} + ${rem2})`;
          newTerms.splice(j, 1);
          return newTerms.join(' + ');
        }
      }
    }
    return expr;
  },

  findCommonFactor(a, b) {
    const varsA = a.match(/[A-F]'?/gi) || [];
    const varsB = b.match(/[A-F]'?/gi) || [];
    for (const v of varsA) {
      if (varsB.includes(v)) return v;
    }
    return null;
  },

  /* ---------- Boolean Laws Reference ---------- */
  getLaws() {
    return [
      { name: 'Identity', formulas: ['A + 0 = A', 'A · 1 = A'] },
      { name: 'Null', formulas: ['A + 1 = 1', 'A · 0 = 0'] },
      { name: 'Idempotent', formulas: ['A + A = A', 'A · A = A'] },
      { name: 'Complement', formulas: ["A + A' = 1", "A · A' = 0"] },
      { name: 'Double Negation', formulas: ["(A')' = A"] },
      { name: 'Commutative', formulas: ['A + B = B + A', 'A · B = B · A'] },
      { name: 'Associative', formulas: ['(A+B)+C = A+(B+C)', '(A·B)·C = A·(B·C)'] },
      { name: 'Distributive', formulas: ['A·(B+C) = A·B + A·C', 'A+(B·C) = (A+B)·(A+C)'] },
      { name: 'Absorption', formulas: ['A + A·B = A', 'A·(A+B) = A'] },
      { name: "De Morgan's", formulas: ["(A·B)' = A' + B'", "(A+B)' = A' · B'"] },
      { name: 'Consensus', formulas: ["AB + A'C + BC = AB + A'C"] },
    ];
  }
};
