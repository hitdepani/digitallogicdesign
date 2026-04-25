/* ============================================
   DigitalLogic Pro — Circuit Drawer
   Expression → Circuit Visualization
   ============================================ */

window.CircuitDrawer = {
  /* ---------- Parse expression into tree ---------- */
  parseToTree(expression) {
    const tokens = this.tokenize(expression);
    return this.buildTree(tokens);
  },

  tokenize(expr) {
    const tokens = [];
    let i = 0;
    const s = expr.replace(/\s+/g, '');
    
    while (i < s.length) {
      if (s[i] === '(') { tokens.push({ type: 'LPAREN' }); i++; }
      else if (s[i] === ')') { tokens.push({ type: 'RPAREN' }); i++; }
      else if (s[i] === '+') { tokens.push({ type: 'OR' }); i++; }
      else if (s[i] === '·' || s[i] === '*') { tokens.push({ type: 'AND' }); i++; }
      else if (s[i] === "'") { tokens.push({ type: 'NOT' }); i++; }
      else if (s[i] === '⊕') { tokens.push({ type: 'XOR' }); i++; }
      else if (/[A-Fa-f]/.test(s[i])) {
        tokens.push({ type: 'VAR', value: s[i].toUpperCase() });
        i++;
        // Check for complement
        if (i < s.length && s[i] === "'") {
          tokens.push({ type: 'NOT' });
          i++;
        }
        // Implicit AND
        if (i < s.length && (/[A-Fa-f(]/.test(s[i]))) {
          tokens.push({ type: 'AND' });
        }
      }
      else if (s[i] === '0' || s[i] === '1') {
        tokens.push({ type: 'CONST', value: parseInt(s[i]) });
        i++;
      }
      else i++;
    }
    return tokens;
  },

  buildTree(tokens) {
    let pos = 0;

    function parseOr() {
      let left = parseAnd();
      while (pos < tokens.length && tokens[pos].type === 'OR') {
        pos++;
        const right = parseAnd();
        left = { type: 'OR', left, right };
      }
      return left;
    }

    function parseAnd() {
      let left = parseUnary();
      while (pos < tokens.length && tokens[pos].type === 'AND') {
        pos++;
        const right = parseUnary();
        left = { type: 'AND', left, right };
      }
      return left;
    }

    function parseUnary() {
      let node = parsePrimary();
      while (pos < tokens.length && tokens[pos].type === 'NOT') {
        pos++;
        node = { type: 'NOT', child: node };
      }
      return node;
    }

    function parsePrimary() {
      if (pos >= tokens.length) return { type: 'CONST', value: 0 };
      
      const token = tokens[pos];
      if (token.type === 'LPAREN') {
        pos++;
        const node = parseOr();
        if (pos < tokens.length && tokens[pos].type === 'RPAREN') pos++;
        // Check for NOT after paren
        if (pos < tokens.length && tokens[pos].type === 'NOT') {
          pos++;
          return { type: 'NOT', child: node };
        }
        return node;
      }
      if (token.type === 'VAR') {
        pos++;
        return { type: 'VAR', value: token.value };
      }
      if (token.type === 'CONST') {
        pos++;
        return { type: 'CONST', value: token.value };
      }
      pos++;
      return { type: 'CONST', value: 0 };
    }

    return parseOr();
  },

  /* ---------- Render Circuit as SVG ---------- */
  renderSVG(expression, containerId) {
    const tree = this.parseToTree(expression);
    if (!tree) return;

    const layout = this.layoutTree(tree, 0, 0);
    const svgWidth = layout.width + 120;
    const svgHeight = Math.max(layout.height + 40, 200);

    let svg = `<svg viewBox="0 0 ${svgWidth} ${svgHeight}" xmlns="http://www.w3.org/2000/svg" class="circuit-svg">
      <style>
        .c-gate { fill: rgba(15,15,46,0.8); stroke: #00f0ff; stroke-width: 1.5; }
        .c-wire { stroke: #4d7cff; stroke-width: 1.5; fill: none; stroke-linecap: round; }
        .c-text { fill: #e8e8ff; font-family: 'JetBrains Mono', monospace; font-size: 11px; }
        .c-var { fill: #00ff88; font-family: 'Orbitron', sans-serif; font-size: 12px; font-weight: 600; }
        .c-label { fill: #b44aff; font-family: 'Orbitron', sans-serif; font-size: 9px; font-weight: 600; }
        .c-output { fill: #ff2d7c; font-family: 'Orbitron', sans-serif; font-size: 12px; font-weight: 700; }
        .c-dot { fill: #00f0ff; }
      </style>`;

    svg += this.drawNode(tree, 60, svgHeight / 2, svgWidth - 60);
    
    // Output label
    svg += `<text x="${svgWidth - 30}" y="${svgHeight / 2 + 4}" class="c-output">F</text>`;
    
    svg += '</svg>';

    const container = document.getElementById(containerId);
    if (container) container.innerHTML = svg;
    return svg;
  },

  drawNode(node, x, y, maxX) {
    if (!node) return '';
    let svg = '';
    const gateW = 50;
    const gateH = 36;
    const spacing = 30;

    if (node.type === 'VAR') {
      svg += `<text x="${x}" y="${y + 4}" class="c-var">${node.value}</text>`;
      svg += `<line x1="${x + 14}" y1="${y}" x2="${maxX}" y2="${y}" class="c-wire"/>`;
      node._outX = maxX;
      node._outY = y;
      return svg;
    }

    if (node.type === 'CONST') {
      svg += `<text x="${x}" y="${y + 4}" class="c-var">${node.value}</text>`;
      svg += `<line x1="${x + 10}" y1="${y}" x2="${maxX}" y2="${y}" class="c-wire"/>`;
      node._outX = maxX;
      node._outY = y;
      return svg;
    }

    if (node.type === 'NOT') {
      const gateX = maxX - gateW - 20;
      // Draw child to the left
      svg += this.drawNode(node.child, x, y, gateX - 10);
      
      // NOT triangle
      svg += `<polygon points="${gateX},${y-14} ${gateX+gateW-12},${y} ${gateX},${y+14}" class="c-gate"/>`;
      svg += `<circle cx="${gateX+gateW-7}" cy="${y}" r="4" class="c-gate"/>`;
      svg += `<text x="${gateX+12}" y="${y+4}" class="c-label">NOT</text>`;
      
      // Input wire
      svg += `<line x1="${gateX - 10}" y1="${y}" x2="${gateX}" y2="${y}" class="c-wire"/>`;
      // Output wire
      svg += `<line x1="${gateX+gateW-3}" y1="${y}" x2="${maxX}" y2="${y}" class="c-wire"/>`;
      
      node._outX = maxX;
      node._outY = y;
      return svg;
    }

    // Binary gate (AND, OR, XOR)
    const gateX = maxX - gateW - 20;
    const labelMap = { AND: 'AND', OR: 'OR', XOR: 'XOR', NAND: 'NAND', NOR: 'NOR' };
    const label = labelMap[node.type] || node.type;

    const topY = y - spacing;
    const botY = y + spacing;

    // Draw children
    svg += this.drawNode(node.left, x, topY, gateX - 15);
    svg += this.drawNode(node.right, x, botY, gateX - 15);

    // Gate body
    svg += `<rect x="${gateX}" y="${y - gateH/2}" width="${gateW}" height="${gateH}" rx="6" class="c-gate"/>`;
    svg += `<text x="${gateX + gateW/2}" y="${y + 4}" class="c-label" text-anchor="middle">${label}</text>`;

    // Input wires
    svg += `<line x1="${gateX - 15}" y1="${topY}" x2="${gateX - 15}" y2="${y - 8}" class="c-wire"/>`;
    svg += `<line x1="${gateX - 15}" y1="${y - 8}" x2="${gateX}" y2="${y - 8}" class="c-wire"/>`;
    svg += `<line x1="${gateX - 15}" y1="${botY}" x2="${gateX - 15}" y2="${y + 8}" class="c-wire"/>`;
    svg += `<line x1="${gateX - 15}" y1="${y + 8}" x2="${gateX}" y2="${y + 8}" class="c-wire"/>`;

    // Dots at junctions
    svg += `<circle cx="${gateX - 15}" cy="${y - 8}" r="2" class="c-dot"/>`;
    svg += `<circle cx="${gateX - 15}" cy="${y + 8}" r="2" class="c-dot"/>`;

    // Output wire
    svg += `<line x1="${gateX + gateW}" y1="${y}" x2="${maxX}" y2="${y}" class="c-wire"/>`;

    node._outX = maxX;
    node._outY = y;
    return svg;
  },

  layoutTree(node, depth, index) {
    if (!node) return { width: 0, height: 40 };
    if (node.type === 'VAR' || node.type === 'CONST') {
      return { width: 80, height: 40 };
    }
    if (node.type === 'NOT') {
      const child = this.layoutTree(node.child, depth + 1, 0);
      return { width: child.width + 80, height: child.height };
    }
    const left = this.layoutTree(node.left, depth + 1, 0);
    const right = this.layoutTree(node.right, depth + 1, 1);
    return {
      width: Math.max(left.width, right.width) + 100,
      height: left.height + right.height + 20
    };
  },

  /* ---------- Render as ASCII Art ---------- */
  renderASCII(expression) {
    const tree = this.parseToTree(expression);
    if (!tree) return 'Invalid expression';
    return this.nodeToASCII(tree, 0);
  },

  nodeToASCII(node, depth) {
    const indent = '  '.repeat(depth);
    
    if (!node) return indent + '?';

    if (node.type === 'VAR') return indent + `── ${node.value}`;
    if (node.type === 'CONST') return indent + `── ${node.value}`;

    if (node.type === 'NOT') {
      const child = this.nodeToASCII(node.child, depth + 1);
      return `${indent}┌─[NOT]─┐\n${child}`;
    }

    const left = this.nodeToASCII(node.left, depth + 1);
    const right = this.nodeToASCII(node.right, depth + 1);

    return `${left}\n${indent}├─[${node.type}]─┤\n${right}`;
  }
};
