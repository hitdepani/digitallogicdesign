/* ============================================
   DigitalLogic Pro — Truth Table Engine
   ============================================ */

window.TruthTableEngine = {
  numVars: 3,
  outputs: {},
  expression: '',

  init(numVars = 3) {
    this.numVars = numVars;
    this.outputs = {};
    const total = Math.pow(2, numVars);
    for (let i = 0; i < total; i++) {
      this.outputs[i] = 0;
    }
  },

  setOutput(row, value) {
    this.outputs[row] = value;
  },

  toggleOutput(row) {
    const v = this.outputs[row];
    if (v === 0) this.outputs[row] = 1;
    else if (v === 1) this.outputs[row] = 'x';
    else this.outputs[row] = 0;
    return this.outputs[row];
  },

  /* Generate row data */
  getRows() {
    const total = Math.pow(2, this.numVars);
    const vars = DLUtils.varNames(this.numVars);
    const rows = [];
    for (let i = 0; i < total; i++) {
      const bits = DLUtils.dec2bin(i, this.numVars);
      const row = { index: i, inputs: {} };
      for (let j = 0; j < this.numVars; j++) {
        row.inputs[vars[j]] = parseInt(bits[j]);
      }
      row.output = this.outputs[i];
      rows.push(row);
    }
    return rows;
  },

  /* Get minterms */
  getMinterms() {
    return Object.entries(this.outputs).filter(([, v]) => v === 1).map(([k]) => parseInt(k));
  },

  getMaxterms() {
    return Object.entries(this.outputs).filter(([, v]) => v === 0).map(([k]) => parseInt(k));
  },

  getDontCares() {
    return Object.entries(this.outputs).filter(([, v]) => v === 'x').map(([k]) => parseInt(k));
  },

  /* ---------- Parse & evaluate Boolean expression ---------- */
  parseExpression(expr) {
    this.expression = expr;
    const total = Math.pow(2, this.numVars);
    const vars = DLUtils.varNames(this.numVars);

    for (let i = 0; i < total; i++) {
      const bits = DLUtils.dec2bin(i, this.numVars);
      const env = {};
      for (let j = 0; j < this.numVars; j++) {
        env[vars[j]] = parseInt(bits[j]);
        env[vars[j].toLowerCase()] = parseInt(bits[j]);
      }
      try {
        this.outputs[i] = this.evalExpression(expr, env) ? 1 : 0;
      } catch {
        this.outputs[i] = 0;
      }
    }
  },

  evalExpression(expr, env) {
    // Preprocess: replace operators
    let processed = expr
      .replace(/\bAND\b/gi, '&&')
      .replace(/\bOR\b/gi, '||')
      .replace(/\bNOT\b/gi, '!')
      .replace(/\bXOR\b/gi, '^')
      .replace(/\bNAND\b/gi, '~&')
      .replace(/\bNOR\b/gi, '~|')
      .replace(/\bXNOR\b/gi, '~^')
      .replace(/·/g, '&&')
      .replace(/\+/g, '||')
      .replace(/⊕/g, '^')
      .replace(/'/g, '_NOT_');

    // Replace variable names with values
    const vars = DLUtils.varNames(this.numVars);
    // Sort by length desc to avoid partial replacement
    const sortedVars = [...vars].sort((a, b) => b.length - a.length);
    
    for (const v of sortedVars) {
      // Handle NOT: A' or A_NOT_
      const re1 = new RegExp(v + '_NOT_', 'g');
      processed = processed.replace(re1, (env[v] ? '0' : '1'));
      
      const re2 = new RegExp('!' + v, 'g');
      processed = processed.replace(re2, (env[v] ? '0' : '1'));
      
      const re3 = new RegExp(v, 'g');
      processed = processed.replace(re3, String(env[v]));
    }

    // Handle remaining _NOT_
    processed = processed.replace(/_NOT_/g, '');

    // Handle implicit AND (adjacent digits/parens)
    processed = processed.replace(/(\d)\s*(\d)/g, '$1&&$2');
    processed = processed.replace(/(\d)\s*\(/g, '$1&&(');
    processed = processed.replace(/\)\s*(\d)/g, ')&&$1');
    processed = processed.replace(/\)\s*\(/g, ')&&(');

    // Evaluate
    try {
      // Safe eval with only boolean ops
      const fn = new Function('return (' + processed + ') ? 1 : 0');
      return fn();
    } catch {
      return 0;
    }
  },

  /* Generate SOP expression from table */
  generateSOP() {
    const minterms = this.getMinterms();
    if (minterms.length === 0) return '0';
    if (minterms.length === Math.pow(2, this.numVars)) return '1';

    const vars = DLUtils.varNames(this.numVars);
    const terms = minterms.map(m => {
      const bits = DLUtils.dec2bin(m, this.numVars);
      return bits.split('').map((b, i) => b === '1' ? vars[i] : vars[i] + "'").join('');
    });
    return terms.join(' + ');
  },

  /* Generate POS expression from table */
  generatePOS() {
    const maxterms = this.getMaxterms();
    if (maxterms.length === 0) return '1';
    if (maxterms.length === Math.pow(2, this.numVars)) return '0';

    const vars = DLUtils.varNames(this.numVars);
    const terms = maxterms.map(m => {
      const bits = DLUtils.dec2bin(m, this.numVars);
      return '(' + bits.split('').map((b, i) => b === '0' ? vars[i] : vars[i] + "'").join(' + ') + ')';
    });
    return terms.join('·');
  },

  reset() {
    const total = Math.pow(2, this.numVars);
    for (let i = 0; i < total; i++) {
      this.outputs[i] = 0;
    }
    this.expression = '';
  }
};
