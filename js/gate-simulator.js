/* ============================================
   DigitalLogic Pro — Gate Simulator
   ============================================ */

window.GateSimulator = {
  gates: {
    AND:  { inputs: 2, fn: (a, b) => a & b, symbol: '&', equation: 'Y = A · B' },
    OR:   { inputs: 2, fn: (a, b) => a | b, symbol: '≥1', equation: 'Y = A + B' },
    NOT:  { inputs: 1, fn: (a) => a ^ 1, symbol: '1', equation: "Y = A'" },
    NAND: { inputs: 2, fn: (a, b) => (a & b) ^ 1, symbol: '&', equation: "Y = (A·B)'" },
    NOR:  { inputs: 2, fn: (a, b) => (a | b) ^ 1, symbol: '≥1', equation: "Y = (A+B)'" },
    XOR:  { inputs: 2, fn: (a, b) => a ^ b, symbol: '=1', equation: 'Y = A ⊕ B' },
    XNOR: { inputs: 2, fn: (a, b) => (a ^ b) ^ 1, symbol: '=1', equation: "Y = (A⊕B)'" },
  },

  /* Get truth table for a gate */
  getTruthTable(gateName) {
    const gate = this.gates[gateName];
    if (!gate) return [];
    
    const rows = [];
    if (gate.inputs === 1) {
      for (let a = 0; a <= 1; a++) {
        rows.push({ inputs: [a], output: gate.fn(a) });
      }
    } else {
      for (let a = 0; a <= 1; a++) {
        for (let b = 0; b <= 1; b++) {
          rows.push({ inputs: [a, b], output: gate.fn(a, b) });
        }
      }
    }
    return rows;
  },

  /* Generate SVG for a gate */
  getGateSVG(gateName, width = 80, height = 60) {
    const isInverted = ['NOT', 'NAND', 'NOR', 'XNOR'].includes(gateName);
    const gate = this.gates[gateName];
    if (!gate) return '';

    let path = '';
    let bubble = '';
    const inputLines = [];
    const outputLine = `<line x1="${width - (isInverted ? 8 : 0)}" y1="${height/2}" x2="${width}" y2="${height/2}" class="gate-wire"/>`;

    if (gate.inputs === 1) {
      // NOT gate - triangle
      path = `<polygon points="10,10 ${width-15},${height/2} 10,${height-10}" class="gate-body"/>`;
      bubble = isInverted ? `<circle cx="${width-10}" cy="${height/2}" r="5" class="gate-body"/>` : '';
      inputLines.push(`<line x1="0" y1="${height/2}" x2="10" y2="${height/2}" class="gate-wire"/>`);
    } else if (gateName === 'AND' || gateName === 'NAND') {
      path = `<path d="M 10 8 L ${width/2-5} 8 A ${width/2-15} ${height/2-8} 0 0 1 ${width/2-5} ${height-8} L 10 ${height-8} Z" class="gate-body"/>`;
      bubble = isInverted ? `<circle cx="${width-10}" cy="${height/2}" r="5" class="gate-body"/>` : '';
      inputLines.push(
        `<line x1="0" y1="${height/3}" x2="10" y2="${height/3}" class="gate-wire"/>`,
        `<line x1="0" y1="${height*2/3}" x2="10" y2="${height*2/3}" class="gate-wire"/>`
      );
    } else if (gateName === 'OR' || gateName === 'NOR') {
      path = `<path d="M 10 8 Q ${width/2} 8, ${width-15} ${height/2} Q ${width/2} ${height-8}, 10 ${height-8} Q 22 ${height/2}, 10 8 Z" class="gate-body"/>`;
      bubble = isInverted ? `<circle cx="${width-10}" cy="${height/2}" r="5" class="gate-body"/>` : '';
      inputLines.push(
        `<line x1="0" y1="${height/3}" x2="16" y2="${height/3}" class="gate-wire"/>`,
        `<line x1="0" y1="${height*2/3}" x2="16" y2="${height*2/3}" class="gate-wire"/>`
      );
    } else if (gateName === 'XOR' || gateName === 'XNOR') {
      path = `<path d="M 14 8 Q ${width/2+4} 8, ${width-15} ${height/2} Q ${width/2+4} ${height-8}, 14 ${height-8} Q 26 ${height/2}, 14 8 Z" class="gate-body"/>`;
      path += `<path d="M 8 8 Q 20 ${height/2}, 8 ${height-8}" fill="none" class="gate-body" style="fill:none"/>`;
      bubble = isInverted ? `<circle cx="${width-10}" cy="${height/2}" r="5" class="gate-body"/>` : '';
      inputLines.push(
        `<line x1="0" y1="${height/3}" x2="18" y2="${height/3}" class="gate-wire"/>`,
        `<line x1="0" y1="${height*2/3}" x2="18" y2="${height*2/3}" class="gate-wire"/>`
      );
    }

    // Labels
    const label = `<text x="${width/2 - 2}" y="${height/2 + 1}" class="gate-text" text-anchor="middle" dominant-baseline="middle">${gate.symbol}</text>`;

    return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">
      <style>
        .gate-body { fill: rgba(15,15,46,0.8); stroke: #00f0ff; stroke-width: 2; }
        .gate-wire { stroke: #6b6b99; stroke-width: 2; stroke-linecap: round; }
        .gate-text { fill: #e8e8ff; font-family: 'Orbitron', sans-serif; font-size: 10px; font-weight: 600; }
      </style>
      ${path}
      ${bubble}
      ${inputLines.join('\n')}
      ${outputLine}
      ${label}
    </svg>`;
  },

  /* Evaluate expression with gate types */
  evaluate(gateType, inputs) {
    const gate = this.gates[gateType];
    if (!gate) return 0;
    return gate.fn(...inputs);
  },

  /* Get all gate names */
  getGateNames() {
    return Object.keys(this.gates);
  },

  /* Get gate info */
  getGateInfo(name) {
    return this.gates[name] || null;
  }
};
