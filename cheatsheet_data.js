/* =========================================================
   國小 1～6 年級數學必背重點手冊 (8 頁 A4 彩色語意版＋挖空自測)
   - 純資料與參數化 Inline SVG 產生器 (Zero-Magic-Numbers)
   - 嚴守兒童數學呈現規範：零 *、/、^、LaTeX 反斜線
   ========================================================= */
(function (global) {
  'use strict';

  function escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function b(val, widthMm, isQuiz) {
    if (isQuiz) {
      return `<span class="cs-blank" style="min-width:${widthMm || '10mm'}" aria-label="填空">&nbsp;</span>`;
    }
    return `<span class="cs-val">${val}</span>`;
  }

  function frac(num, den) {
    return `<span class="cs-frac"><span class="cs-f-num">${num}</span><span class="cs-f-den">${den}</span></span>`;
  }

  function mixFrac(whole, num, den) {
    return `<span class="cs-mix">${whole}${frac(num, den)}</span>`;
  }

  function sup(base, exp) {
    return `${base}<sup>${exp}</sup>`;
  }

  // ---------- 數學真值常數 (供渲染與 verify_cheatsheet.js 共用) ----------
  const PI_K_LIST = [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 16, 18, 25, 36, 49, 64, 81];
  const PI_MULTS = PI_K_LIST.map(k => ({
    k,
    val: Number((3.14 * k).toFixed(2)),
    str: (3.14 * k).toFixed(2).replace(/\.?0+$/, ''),
    isSquare: [4, 9, 16, 25, 36, 49, 64, 81].includes(k),
  }));

  const SQUARES = Array.from({ length: 20 }, (_, i) => ({
    n: i + 1,
    val: (i + 1) * (i + 1),
  }));

  const CUBES = Array.from({ length: 10 }, (_, i) => ({
    n: i + 1,
    val: (i + 1) * (i + 1) * (i + 1),
  }));

  const FRAC_TABLE = [
    { num: 1, den: 2, dec: '0.5', pct: '50', blankDec: true },
    { num: 1, den: 4, dec: '0.25', pct: '25', blankPct: true },
    { num: 3, den: 4, dec: '0.75', pct: '75', blankDec: true },
    { num: 1, den: 5, dec: '0.2', pct: '20' },
    { num: 2, den: 5, dec: '0.4', pct: '40' },
    { num: 3, den: 5, dec: '0.6', pct: '60' },
    { num: 4, den: 5, dec: '0.8', pct: '80' },
    { num: 1, den: 8, dec: '0.125', pct: '12.5', blankDec: true, blankPct: true },
    { num: 3, den: 8, dec: '0.375', pct: '37.5', blankDec: true },
    { num: 5, den: 8, dec: '0.625', pct: '62.5', blankDec: true },
    { num: 7, den: 8, dec: '0.875', pct: '87.5', blankPct: true },
    { num: 1, den: 20, dec: '0.05', pct: '5' },
    { num: 1, den: 25, dec: '0.04', pct: '4', blankDec: true },
    { num: 1, den: 50, dec: '0.02', pct: '2' },
    { num: 1, den: 3, dec: '0.333…', pct: '33.3…', repeating: true, blankDec: true },
    { num: 2, den: 3, dec: '0.666…', pct: '66.7…', repeating: true },
    { num: 1, den: 6, dec: '0.166…', pct: '16.7…', repeating: true },
    { num: 1, den: 9, dec: '0.111…', pct: '11.1…', repeating: true },
    { num: 1, den: 7, dec: '0.142857…', pct: '14.3…', repeating: true, blankDec: true },
  ];

  const PRIMES_100 = [
    2, 3, 5, 7, 11, 13, 17, 19, 23, 29,
    31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
    73, 79, 83, 89, 97,
  ];

  const PSEUDO_PRIMES = [
    { n: 51, a: 3, b: 17 },
    { n: 57, a: 3, b: 19 },
    { n: 87, a: 3, b: 29 },
    { n: 91, a: 7, b: 13 },
  ];

  const POLY_ANGLES = [3, 4, 5, 6, 8, 10, 12].map(n => ({
    n,
    name: { 3: '正三角形', 4: '正方形', 5: '正五邊形', 6: '正六邊形', 8: '正八邊形', 10: '正十邊形', 12: '正十二邊形' }[n],
    sum: (n - 2) * 180,
    each: ((n - 2) * 180) / n,
  }));

  // 11 種正方體展開圖 (row, col)
  const CUBE_NETS_11 = [
    // 1-4-1 型 (6 種)
    { group: '1-4-1', label: '十字型', cells: [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]] },
    { group: '1-4-1', label: '1-4-1 偏移1', cells: [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]] },
    { group: '1-4-1', label: '1-4-1 偏移2', cells: [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]] },
    { group: '1-4-1', label: '1-4-1 兩端', cells: [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 3]] },
    { group: '1-4-1', label: '1-4-1 同側1', cells: [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0]] },
    { group: '1-4-1', label: '1-4-1 中偏', cells: [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]] },
    // 2-3-1 型 (3 種)
    { group: '2-3-1', label: '2-3-1 頭尾', cells: [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 1]] },
    { group: '2-3-1', label: '2-3-1 中移', cells: [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 2]] },
    { group: '2-3-1', label: '2-3-1 遠移', cells: [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3]] },
    // 2-2-2 階梯型 (1 種)
    { group: '2-2-2', label: '樓梯型', cells: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]] },
    // 3-3 型 (1 種)
    { group: '3-3', label: '雙三連', cells: [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [1, 4]] },
  ];

  // 3D 摺疊演算法：傳回每格對應的相對面配對編號 (0: ±X 藍, 1: ±Y 黃, 2: ±Z 綠)
  function foldCubeNet(cells) {
    const neg = a => [-a[0], -a[1], -a[2]];
    const idxMap = new Map(cells.map(([r, c], i) => [`${r},${c}`, i]));
    const bases = new Array(cells.length);
    bases[0] = { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
    const queue = [0];

    while (queue.length > 0) {
      const i = queue.shift();
      const [r, c] = cells[i];
      const cur = bases[i];
      const moves = [
        [0, 1, () => ({ n: cur.u, u: neg(cur.n), v: cur.v })],
        [0, -1, () => ({ n: neg(cur.u), u: cur.n, v: cur.v })],
        [1, 0, () => ({ n: cur.v, u: cur.u, v: neg(cur.n) })],
        [-1, 0, () => ({ n: neg(cur.v), u: cur.u, v: cur.n })],
      ];
      for (const [dr, dc, fn] of moves) {
        const j = idxMap.get(`${r + dr},${c + dc}`);
        if (j !== undefined && !bases[j]) {
          bases[j] = fn();
          queue.push(j);
        }
      }
    }
    return bases.map(bs => {
      const n = bs.n;
      if (Math.abs(n[0]) === 1) return 0;
      if (Math.abs(n[1]) === 1) return 1;
      return 2;
    });
  }

  const PIE_ANGLES = [5, 10, 15, 20, 25, 30, 50].map(pct => ({
    pct,
    deg: Number((pct * 3.6).toFixed(2)),
  }));

  const HANDSHAKE_SAMPLES = [4, 5, 6, 8, 10].map(n => ({
    n,
    ways: (n * (n - 1)) / 2,
  }));

  const CONSTANTS = {
    PI_MULTS,
    SQUARES,
    CUBES,
    FRAC_TABLE,
    PRIMES_100,
    PSEUDO_PRIMES,
    POLY_ANGLES,
    PIE_ANGLES,
    HANDSHAKE_SAMPLES,
  };

  // ---------- 參數化 SVG 繪圖函式 (Layer 1) ----------

  function svgUnitLadder(title, steps, mults, color, bgTint) {
    const W = 540, H = 96;
    const n = steps.length;
    const boxW = 86, boxH = 30;
    const gap = (W - 24 - n * boxW) / (n - 1);
    const yBox = 33;

    let inner = '';
    steps.forEach((st, i) => {
      const x = 12 + i * (boxW + gap);
      inner += `<rect x="${x.toFixed(1)}" y="${yBox}" width="${boxW}" height="${boxH}" rx="6" fill="${bgTint}" stroke="${color}" stroke-width="1.6"/>`;
      inner += `<text x="${(x + boxW / 2).toFixed(1)}" y="${yBox + 19}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">${escHtml(st)}</text>`;

      if (i < n - 1) {
        const x1 = x + boxW + 2;
        const x2 = x + boxW + gap - 2;
        const mx = (x1 + x2) / 2;
        const mLabel = mults[i];
        // 上弧箭頭：大轉小 (乘)
        inner += `<path d="M ${x1.toFixed(1)} ${yBox + 4} Q ${mx.toFixed(1)} 14 ${x2.toFixed(1)} ${yBox + 4}" fill="none" stroke="${color}" stroke-width="1.5"/>`;
        inner += `<polygon points="${x2.toFixed(1)},${yBox + 4} ${(x2 - 5).toFixed(1)},${yBox - 1} ${(x2 - 6).toFixed(1)},${yBox + 5}" fill="${color}"/>`;
        inner += `<text x="${mx.toFixed(1)}" y="14" text-anchor="middle" font-size="10.5" font-weight="800" fill="${color}">×${escHtml(mLabel)}</text>`;

        // 下弧箭頭：小轉大 (除)
        inner += `<path d="M ${x2.toFixed(1)} ${yBox + boxH - 4} Q ${mx.toFixed(1)} ${H - 12} ${x1.toFixed(1)} ${yBox + boxH - 4}" fill="none" stroke="#475569" stroke-width="1.4" stroke-dasharray="3 2"/>`;
        inner += `<polygon points="${x1.toFixed(1)},${yBox + boxH - 4} ${(x1 + 5).toFixed(1)},${yBox + boxH + 1} ${(x1 + 6).toFixed(1)},${yBox + boxH - 5}" fill="#475569"/>`;
        inner += `<text x="${mx.toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">÷${escHtml(mLabel)}</text>`;
      }
    });

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="${escHtml(title)}">${inner}</svg>`;
  }

  function svgAreaGrid() {
    const W = 540, H = 104;
    const items = [
      { unit: '1 平方公里', sub: '1000m × 1000m', mult: '×100', w: 40, fill: '#d1fae5', stroke: '#059669' },
      { unit: '1 公頃 (ha)', sub: '100m × 100m', mult: '×100', w: 32, fill: '#dcfce7', stroke: '#059669' },
      { unit: '1 公畝 (a)', sub: '10m × 10m', mult: '×100', w: 24, fill: '#ecfdf5', stroke: '#10b981' },
      { unit: '1 平方公尺', sub: '1m × 1m', mult: '×10000', w: 18, fill: '#f0fdf4', stroke: '#10b981' },
      { unit: '1 平方公分', sub: '1cm × 1cm', mult: null, w: 12, fill: '#ffffff', stroke: '#047857' },
    ];
    let inner = '';
    const colW = 104;
    items.forEach((it, i) => {
      const cx = 56 + i * colW;
      const sx = cx - it.w / 2;
      const sy = 42 - it.w / 2;
      inner += `<rect x="${sx}" y="${sy}" width="${it.w}" height="${it.w}" rx="2" fill="${it.fill}" stroke="${it.stroke}" stroke-width="1.6"/>`;
      if (i === 0) {
        inner += `<line x1="${sx + it.w / 2}" y1="${sy}" x2="${sx + it.w / 2}" y2="${sy + it.w}" stroke="${it.stroke}" stroke-width="0.8" stroke-dasharray="2 2"/>`;
        inner += `<line x1="${sx}" y1="${sy + it.w / 2}" x2="${sx + it.w}" y2="${sy + it.w / 2}" stroke="${it.stroke}" stroke-width="0.8" stroke-dasharray="2 2"/>`;
      }
      inner += `<text x="${cx}" y="79" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${it.unit}</text>`;
      inner += `<text x="${cx}" y="95" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">${it.sub}</text>`;
      if (it.mult) {
        const ax1 = cx + it.w / 2 + 6;
        const ax2 = cx + colW - items[i + 1].w / 2 - 6;
        const mx = (ax1 + ax2) / 2;
        inner += `<line x1="${ax1}" y1="42" x2="${ax2}" y2="42" stroke="#059669" stroke-width="1.6"/>`;
        inner += `<polygon points="${ax2},42 ${ax2 - 5},38 ${ax2 - 5},46" fill="#059669"/>`;
        inner += `<text x="${mx}" y="34" text-anchor="middle" font-size="10.5" font-weight="800" fill="#047857">${it.mult}</text>`;
      }
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="面積單位換算視覺錨點">${inner}</svg>`;
  }

  function svgVolumeBridge() {
    const W = 540, H = 82;
    const boxes = [
      { x: 10, w: 145, top: '1 立方公分 (1 cm³)', bot: '＝ 1 毫升 (1 mL)', fill: '#ecfdf5', stroke: '#059669' },
      { x: 190, w: 165, top: '1000 cm³ ＝ 1 公升', bot: '＝ 1000 毫升 (mL)', fill: '#d1fae5', stroke: '#059669' },
      { x: 388, w: 142, top: '1 立方公尺 (1 m³)', bot: '＝ 1 公秉 ＝ 1000 L', fill: '#fef3c7', stroke: '#d97706' },
    ];
    let inner = '';
    boxes.forEach((bx, i) => {
      inner += `<rect x="${bx.x}" y="14" width="${bx.w}" height="52" rx="8" fill="${bx.fill}" stroke="${bx.stroke}" stroke-width="1.6"/>`;
      const cx = bx.x + bx.w / 2;
      inner += `<text x="${cx}" y="35" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${bx.top}</text>`;
      inner += `<text x="${cx}" y="54" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">${bx.bot}</text>`;
      if (i < boxes.length - 1) {
        const nx = boxes[i + 1].x;
        const ax1 = bx.x + bx.w + 3;
        const ax2 = nx - 3;
        const mx = (ax1 + ax2) / 2;
        inner += `<line x1="${ax1}" y1="40" x2="${ax2}" y2="40" stroke="#0f172a" stroke-width="1.5"/>`;
        inner += `<polygon points="${ax2},40 ${ax2 - 5},36 ${ax2 - 5},44" fill="#0f172a"/>`;
        inner += `<text x="${mx}" y="31" text-anchor="middle" font-size="10" font-weight="800" fill="#047857">×1000</text>`;
      }
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="體積與容積換算橋樑">${inner}</svg>`;
  }

  function svgRegularPolygons() {
    const W = 540, H = 98;
    const polys = [
      { n: 3, name: '正三角形', angle: '60°', sum: '180°' },
      { n: 4, name: '正方形', angle: '90°', sum: '360°' },
      { n: 5, name: '正五邊形', angle: '108°', sum: '540°' },
      { n: 6, name: '正六邊形', angle: '120°', sum: '720°' },
      { n: 8, name: '正八邊形', angle: '135°', sum: '1080°' },
    ];
    let inner = '';
    const R = 24;
    polys.forEach((p, idx) => {
      const cx = 54 + idx * 108;
      const cy = 36;
      const pts = [];
      const startDeg = p.n === 4 ? -45 : -90;
      for (let k = 0; k < p.n; k++) {
        const rad = ((startDeg + (360 / p.n) * k) * Math.PI) / 180;
        pts.push([cx + R * Math.cos(rad), cy + R * Math.sin(rad)]);
      }
      const ptsStr = pts.map(pt => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ');
      inner += `<polygon points="${ptsStr}" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/>`;
      // 標示頂點角度小弧
      const v0 = pts[0];
      inner += `<circle cx="${v0[0].toFixed(1)}" cy="${v0[1].toFixed(1)}" r="2.6" fill="#e11d48"/>`;
      inner += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0369a1">${p.angle}</text>`;
      inner += `<text x="${cx}" y="76" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${p.name}</text>`;
      inner += `<text x="${cx}" y="91" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">內角和 ${p.sum}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="正多邊形內角示意圖">${inner}</svg>`;
  }

  function svgQuadFamilyTree() {
    const W = 540, H = 136;
    const nodes = [
      { id: 'quad', x: 205, y: 6, w: 130, h: 24, label: '任意四邊形', fill: '#f8fafc', stroke: '#475569' },
      { id: 'trap', x: 24, y: 46, w: 126, h: 24, label: '梯形 (1組對邊平行)', fill: '#f0f9ff', stroke: '#0284c7' },
      { id: 'para', x: 200, y: 46, w: 140, h: 24, label: '平行四邊形 (2組平行)', fill: '#e0f2fe', stroke: '#0284c7' },
      { id: 'kite', x: 392, y: 46, w: 124, h: 24, label: '箏形 (兩雙鄰邊等)', fill: '#f0f9ff', stroke: '#0284c7' },
      { id: 'rect', x: 112, y: 84, w: 130, h: 24, label: '長方形 (4個直角)', fill: '#dcfce7', stroke: '#059669' },
      { id: 'rhom', x: 298, y: 84, w: 130, h: 24, label: '菱形 (4條等邊)', fill: '#fef9c3', stroke: '#ca8a04' },
      { id: 'sq', x: 196, y: 112, w: 148, h: 22, label: '正方形 (4等邊＋4直角)', fill: '#fee2e2', stroke: '#dc2626' },
    ];
    const map = Object.fromEntries(nodes.map(n => [n.id, n]));
    const edges = [
      ['quad', 'trap'], ['quad', 'para'], ['quad', 'kite'],
      ['para', 'rect'], ['para', 'rhom'], ['kite', 'rhom'],
      ['rect', 'sq'], ['rhom', 'sq'],
    ];

    let inner = '';
    edges.forEach(([a, d]) => {
      const na = map[a], nd = map[d];
      const x1 = na.x + na.w / 2, y1 = na.y + na.h;
      const x2 = nd.x + nd.w / 2, y2 = nd.y;
      inner += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#64748b" stroke-width="1.3"/>`;
    });
    nodes.forEach(n => {
      inner += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="6" fill="${n.fill}" stroke="${n.stroke}" stroke-width="1.5"/>`;
      inner += `<text x="${n.x + n.w / 2}" y="${n.y + n.h / 2 + 4}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">${n.label}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="四邊形包含關係樹">${inner}</svg>`;
  }

  function svgAreaDerivation() {
    const W = 540, H = 98;
    let inner = '';
    // 1. 長方形
    inner += `<rect x="14" y="16" width="66" height="40" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.6"/>`;
    inner += `<text x="47" y="40" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">長 × 寬</text>`;
    inner += `<text x="47" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">長方形</text>`;
    inner += `<text x="47" y="90" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">面積根基</text>`;

    // 箭頭 1->2
    inner += `<line x1="86" y1="36" x2="108" y2="36" stroke="#0d9488" stroke-width="1.6"/><polygon points="108,36 103,32 103,40" fill="#0d9488"/>`;

    // 2. 平行四邊形 (左三角割補到右邊)
    inner += `<polygon points="130,16 196,16 180,56 114,56" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.6"/>`;
    inner += `<polygon points="130,16 130,56 114,56" fill="#bbf7d0" stroke="#16a34a" stroke-width="1.2" stroke-dasharray="3 2"/>`;
    inner += `<polygon points="196,16 196,56 180,56" fill="#dcfce7" stroke="#16a34a" stroke-width="1.2" stroke-dasharray="3 2"/>`;
    inner += `<line x1="130" y1="16" x2="130" y2="56" stroke="#dc2626" stroke-width="1.3" stroke-dasharray="3 2"/>`;
    inner += `<text x="163" y="40" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">底 × 高</text>`;
    inner += `<text x="155" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">平行四邊形</text>`;
    inner += `<text x="155" y="90" text-anchor="middle" font-size="10" font-weight="600" fill="#15803d">剪左補右變長方</text>`;

    // 箭頭 2->3
    inner += `<line x1="204" y1="36" x2="226" y2="36" stroke="#0d9488" stroke-width="1.6"/><polygon points="226,36 221,32 221,40" fill="#0d9488"/>`;

    // 3. 三角形 (兩全等三角拼平行四邊形)
    inner += `<polygon points="248,16 304,16 286,56 230,56" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>`;
    inner += `<polygon points="248,16 286,56 230,56" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.6"/>`;
    inner += `<line x1="248" y1="16" x2="248" y2="56" stroke="#dc2626" stroke-width="1.3" stroke-dasharray="3 2"/>`;
    inner += `<text x="267" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">三角形</text>`;
    inner += `<text x="267" y="90" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">平行四邊形的一半</text>`;

    // 箭頭 3->4
    inner += `<line x1="312" y1="36" x2="334" y2="36" stroke="#0d9488" stroke-width="1.6"/><polygon points="334,36 329,32 329,40" fill="#0d9488"/>`;

    // 4. 梯形 (雙拼)
    inner += `<polygon points="342,16 376,16 392,56 342,56" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.6"/>`;
    inner += `<polygon points="376,16 426,16 426,56 392,56" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.2" stroke-dasharray="3 2"/>`;
    inner += `<text x="384" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">梯形</text>`;
    inner += `<text x="384" y="90" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">雙拼變平行四邊形</text>`;

    // 5. 菱形・箏形
    inner += `<polygon points="484,12 520,36 484,60 448,36" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.6"/>`;
    inner += `<line x1="484" y1="12" x2="484" y2="60" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="3 2"/>`;
    inner += `<line x1="448" y1="36" x2="520" y2="36" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="3 2"/>`;
    inner += `<text x="484" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">菱形・箏形</text>`;
    inner += `<text x="484" y="90" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">對角線乘積 ÷ 2</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="平面面積割補推導鏈">${inner}</svg>`;
  }

  function svgCircleSector() {
    const W = 540, H = 114;
    let inner = '';
    // 左：圓 (cx=58, r=36, 佔 x=22..94)
    inner += `<circle cx="58" cy="56" r="36" fill="#ccfbf1" fill-opacity="0.65" stroke="#0d9488" stroke-width="2.2"/>`;
    inner += `<line x1="22" y1="56" x2="94" y2="56" stroke="#0369a1" stroke-width="1.5" stroke-dasharray="4 2"/>`;
    inner += `<line x1="58" y1="56" x2="84" y2="30" stroke="#0f172a" stroke-width="1.8"/>`;
    inner += `<circle cx="58" cy="56" r="3" fill="#0f172a"/>`;
    inner += `<text x="64" y="34" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">半徑 r</text>`;
    inner += `<text x="58" y="72" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0369a1">d ＝ 2r</text>`;
    inner += `<text x="108" y="36" font-size="11" font-weight="800" fill="#0f172a">圓周長 ＝ 直徑 × π</text>`;
    inner += `<text x="108" y="57" font-size="11" font-weight="800" fill="#0f172a">圓面積 ＝ 半徑 × 半徑 × π</text>`;
    inner += `<text x="108" y="79" font-size="10" font-weight="700" fill="#0f766e">半徑變 k 倍 → 面積變 k² 倍</text>`;

    // 分隔線
    inner += `<line x1="274" y1="10" x2="274" y2="104" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="4 3"/>`;

    // 右：扇形（apex at cx=326, cy=84, R=44）
    const cx = 326, cy = 84, R = 44;
    const radEnd = (-68 * Math.PI) / 180;
    const x2 = cx + R * Math.cos(radEnd);
    const y2 = cy + R * Math.sin(radEnd);
    const x1 = cx + R, y1 = cy;
    inner += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${R} ${R} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="#fef2f2" stroke="none"/>`;
    inner += `<path d="M ${x1} ${y1} A ${R} ${R} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="#0284c7" stroke-width="2.8"/>`;
    inner += `<line x1="${cx}" y1="${cy}" x2="${x1}" y2="${y1}" stroke="#e11d48" stroke-width="2.4"/>`;
    inner += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#e11d48" stroke-width="2.4"/>`;
    inner += `<circle cx="${cx}" cy="${cy}" r="3" fill="#0f172a"/>`;
    inner += `<text x="${cx + 16}" y="${cy - 10}" font-size="10" font-weight="800" fill="#0f172a">圓心角</text>`;
    inner += `<text x="${cx + 39}" y="${cy - 32}" font-size="10.5" font-weight="800" fill="#0284c7">弧長</text>`;
    inner += `<text x="${cx + 22}" y="${cy + 16}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#e11d48">半徑 r</text>`;
    inner += `<text x="${cx - 6}" y="${cy - 24}" text-anchor="end" font-size="10.5" font-weight="800" fill="#e11d48">半徑 r</text>`;

    inner += `<text x="394" y="38" font-size="11" font-weight="800" fill="#e11d48">扇形周長</text>`;
    inner += `<text x="394" y="58" font-size="10.5" font-weight="800" fill="#0f172a">＝ 弧長 ＋ 2 × 半徑</text>`;
    inner += `<text x="394" y="79" font-size="10" font-weight="700" fill="#475569">（兩條紅線別漏算！）</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="圓與扇形周長陷阱圖解">${inner}</svg>`;
  }

  function svgCubeNetsGallery() {
    const W = 540, H = 192;
    const pairColors = [
      { fill: '#dbeafe', stroke: '#2563eb' }, // 相對面 0: 藍
      { fill: '#fef9c3', stroke: '#ca8a04' }, // 相對面 1: 黃
      { fill: '#dcfce7', stroke: '#16a34a' }, // 相對面 2: 綠
    ];

    const positions = [
      // Row 1: 1-4-1 (6 種)
      { idx: 0, x: 10, y: 20, cell: 15.5 },
      { idx: 1, x: 88, y: 20, cell: 15.5 },
      { idx: 2, x: 166, y: 20, cell: 15.5 },
      { idx: 3, x: 244, y: 20, cell: 15.5 },
      { idx: 4, x: 322, y: 20, cell: 15.5 },
      { idx: 5, x: 400, y: 20, cell: 15.5 },
      // Row 2: 2-3-1 (3 種), 2-2-2 (1 種), 3-3 (1 種)
      { idx: 6, x: 10, y: 98, cell: 15.5 },
      { idx: 7, x: 88, y: 98, cell: 15.5 },
      { idx: 8, x: 166, y: 98, cell: 15.5 },
      { idx: 9, x: 248, y: 98, cell: 15.5 },
      { idx: 10, x: 328, y: 98, cell: 15.5 },
    ];

    let inner = '';
    inner += `<text x="10" y="13" font-size="10.5" font-weight="800" fill="#ea580c">① 1-4-1 型（6 種・中間四格連成一排，上下各一）</text>`;
    inner += `<text x="10" y="90" font-size="10.5" font-weight="800" fill="#ea580c">② 2-3-1 型（3 種）　　　　　　　　③ 2-2-2（1 種）　　④ 3-3（1 種）</text>`;

    positions.forEach(pos => {
      const net = CUBE_NETS_11[pos.idx];
      const pairs = foldCubeNet(net.cells);
      const s = pos.cell;
      net.cells.forEach(([r, c], i) => {
        const col = pairColors[pairs[i]];
        const px = pos.x + c * s;
        const py = pos.y + r * s;
        inner += `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${s}" height="${s}" fill="${col.fill}" stroke="${col.stroke}" stroke-width="1.2"/>`;
      });
    });

    // 右側畫兩個必死錯誤展開圖 + 圖例
    inner += `<rect x="424" y="80" width="108" height="104" rx="7" fill="#fff1f2" stroke="#e11d48" stroke-width="1.4"/>`;
    inner += `<text x="478" y="96" text-anchor="middle" font-size="10.5" font-weight="800" fill="#9f1239">✖ 必失敗禁形</text>`;

    // 田字型 (2x2 + 2)
    const bad1 = [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 0]];
    bad1.forEach(([r, c]) => {
      inner += `<rect x="${434 + c * 11}" y="${104 + r * 11}" width="11" height="11" fill="#fecdd3" stroke="#e11d48" stroke-width="1"/>`;
    });
    inner += `<text x="450" y="149" text-anchor="middle" font-size="10" font-weight="700" fill="#9f1239">田字重疊</text>`;

    // 凹字型
    const bad2 = [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2], [1, 3]];
    bad2.forEach(([r, c]) => {
      inner += `<rect x="${480 + c * 11}" y="${109 + r * 11}" width="11" height="11" fill="#fecdd3" stroke="#e11d48" stroke-width="1"/>`;
    });
    inner += `<text x="502" y="149" text-anchor="middle" font-size="10" font-weight="700" fill="#9f1239">凹字撞面</text>`;

    inner += `<text x="478" y="164" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">找對面口訣：</text>`;
    inner += `<text x="478" y="179" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">同色即相對面！</text>`;

    // 下方圖例說明
    inner += `<rect x="10" y="162" width="12" height="12" fill="#dbeafe" stroke="#2563eb" stroke-width="1.2"/>`;
    inner += `<text x="26" y="172" font-size="10.5" font-weight="700" fill="#0f172a">藍對藍</text>`;
    inner += `<rect x="74" y="162" width="12" height="12" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.2"/>`;
    inner += `<text x="90" y="172" font-size="10.5" font-weight="700" fill="#0f172a">黃對黃</text>`;
    inner += `<rect x="138" y="162" width="12" height="12" fill="#dcfce7" stroke="#16a34a" stroke-width="1.2"/>`;
    inner += `<text x="154" y="172" font-size="10.5" font-weight="700" fill="#0f172a">綠對綠（同行跳一格、Z字兩端）</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="正方體 11 種展開圖與相對面配對">${inner}</svg>`;
  }

  function svgScaleBox() {
    const W = 540, H = 88;
    let inner = '';
    // 原圖邊長 1
    inner += `<rect x="20" y="34" width="24" height="24" fill="#fae8ff" stroke="#c026d3" stroke-width="1.6"/>`;
    inner += `<text x="32" y="50" text-anchor="middle" font-size="10.5" font-weight="800" fill="#86198f">1</text>`;
    inner += `<text x="32" y="75" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">原正方形</text>`;

    inner += `<line x1="54" y1="46" x2="102" y2="46" stroke="#c026d3" stroke-width="1.8"/><polygon points="102,46 96,42 96,50" fill="#c026d3"/>`;
    inner += `<text x="78" y="38" text-anchor="middle" font-size="10.5" font-weight="800" fill="#a21caf">放大 k 倍</text>`;

    // 放大 k 倍正方形 (例 k=2)
    inner += `<rect x="112" y="12" width="48" height="48" fill="#fae8ff" stroke="#c026d3" stroke-width="1.8"/>`;
    inner += `<line x1="136" y1="12" x2="136" y2="60" stroke="#d946ef" stroke-width="1" stroke-dasharray="3 2"/>`;
    inner += `<line x1="112" y1="36" x2="160" y2="36" stroke="#d946ef" stroke-width="1" stroke-dasharray="3 2"/>`;
    inner += `<text x="136" y="75" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">面積變 k² 倍</text>`;

    // 右側結論卡片
    inner += `<rect x="188" y="10" width="342" height="68" rx="8" fill="#fdf4ff" stroke="#c026d3" stroke-width="1.5"/>`;
    inner += `<text x="202" y="29" font-size="11" font-weight="800" fill="#86198f">放大・縮小圖四大鐵律（例如全部邊長放大 3 倍）：</text>`;
    inner += `<text x="202" y="48" font-size="10.5" font-weight="700" fill="#0f172a">① 對應角：完全不變！　　② 周長・對應邊：變 k 倍（×3）</text>`;
    inner += `<text x="202" y="67" font-size="10.5" font-weight="700" fill="#0f172a">③ 面積：變 k² 倍（×9）　④ 體積：變 k³ 倍（×27）</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="圖形縮放倍率關係圖">${inner}</svg>`;
  }

  function svgSpeedPyramid() {
    const W = 540, H = 96;
    let inner = '';
    // 左：速率三角形金字塔
    inner += `<polygon points="88,10 156,82 20,82" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>`;
    inner += `<line x1="54" y1="46" x2="122" y2="46" stroke="#dc2626" stroke-width="1.6"/>`;
    inner += `<line x1="88" y1="46" x2="88" y2="82" stroke="#dc2626" stroke-width="1.6"/>`;
    inner += `<text x="88" y="36" text-anchor="middle" font-size="12" font-weight="900" fill="#991b1b">距離</text>`;
    inner += `<text x="58" y="72" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">速率</text>`;
    inner += `<text x="118" y="72" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">時間</text>`;
    inner += `<text x="88" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">×</text>`;

    // 中：相遇 (相向)
    inner += `<rect x="174" y="10" width="174" height="76" rx="8" fill="#fff7ed" stroke="#ea580c" stroke-width="1.4"/>`;
    inner += `<text x="261" y="27" text-anchor="middle" font-size="11" font-weight="800" fill="#9a3412">相遇問題（相向而行）</text>`;
    inner += `<line x1="190" y1="48" x2="246" y2="48" stroke="#0284c7" stroke-width="2.2"/><polygon points="246,48 240,44 240,52" fill="#0284c7"/>`;
    inner += `<line x1="332" y1="48" x2="276" y2="48" stroke="#dc2626" stroke-width="2.2"/><polygon points="276,48 282,44 282,52" fill="#dc2626"/>`;
    inner += `<text x="261" y="73" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">時間 ＝ 總距 ÷ (甲速 ＋ 乙速)</text>`;

    // 右：追趕 (同向)
    inner += `<rect x="358" y="10" width="174" height="76" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="1.4"/>`;
    inner += `<text x="445" y="27" text-anchor="middle" font-size="11" font-weight="800" fill="#991b1b">追趕問題（同向追及）</text>`;
    inner += `<line x1="374" y1="44" x2="438" y2="44" stroke="#dc2626" stroke-width="2.2"/><polygon points="438,44 432,40 432,48" fill="#dc2626"/>`;
    inner += `<line x1="454" y1="53" x2="496" y2="53" stroke="#0284c7" stroke-width="2.2"/><polygon points="496,53 490,49 490,57" fill="#0284c7"/>`;
    inner += `<text x="445" y="73" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">時間 ＝ 距差 ÷ (快速 － 慢速)</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="速率距離時間金字塔與相遇追趕圖">${inner}</svg>`;
  }

  function svgWordProblemBars() {
    const W = 540, H = 92;
    let inner = '';
    // 左：植樹問題三型示意
    inner += `<rect x="8" y="6" width="268" height="80" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.3"/>`;
    inner += `<text x="20" y="22" font-size="10.5" font-weight="800" fill="#0f172a">植樹間隔圖解（先算 間隔數 ＝ 總長 ÷ 間距）</text>`;

    // 兩端都種
    inner += `<line x1="22" y1="36" x2="112" y2="36" stroke="#64748b" stroke-width="1.5"/>`;
    [22, 52, 82, 112].forEach(x => {
      inner += `<circle cx="${x}" cy="36" r="3.5" fill="#16a34a"/>`;
    });
    inner += `<text x="122" y="40" font-size="10" font-weight="700" fill="#15803d">兩端都種：棵數 ＝ 間隔 ＋ 1</text>`;

    // 一端種一端不種
    inner += `<line x1="22" y1="54" x2="112" y2="54" stroke="#64748b" stroke-width="1.5"/>`;
    [22, 52, 82].forEach(x => {
      inner += `<circle cx="${x}" cy="54" r="3.5" fill="#0284c7"/>`;
    });
    inner += `<circle cx="112" cy="54" r="3.5" fill="#ffffff" stroke="#0284c7" stroke-width="1.3"/>`;
    inner += `<text x="122" y="58" font-size="10" font-weight="700" fill="#0369a1">只種一端・封閉：棵數 ＝ 間隔</text>`;

    // 兩端都不種
    inner += `<line x1="22" y1="72" x2="112" y2="72" stroke="#64748b" stroke-width="1.5"/>`;
    [22, 112].forEach(x => {
      inner += `<circle cx="${x}" cy="72" r="3.5" fill="#ffffff" stroke="#dc2626" stroke-width="1.3"/>`;
    });
    [52, 82].forEach(x => {
      inner += `<circle cx="${x}" cy="72" r="3.5" fill="#dc2626"/>`;
    });
    inner += `<text x="122" y="76" font-size="10" font-weight="700" fill="#b91c1c">兩端都不種：棵數 ＝ 間隔 － 1</text>`;

    // 右：容斥原理兩圓重疊 (Venn Diagram)
    inner += `<rect x="288" y="6" width="244" height="80" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.3"/>`;
    inner += `<text x="410" y="22" text-anchor="middle" font-size="10.5" font-weight="800" fill="#92400e">★ 容斥原理（兩集合重疊）</text>`;
    inner += `<circle cx="386" cy="50" r="21" fill="#3b82f6" fill-opacity="0.22" stroke="#2563eb" stroke-width="1.6"/>`;
    inner += `<circle cx="420" cy="50" r="21" fill="#ef4444" fill-opacity="0.22" stroke="#dc2626" stroke-width="1.6"/>`;
    inner += `<text x="374" y="54" text-anchor="middle" font-size="11" font-weight="800" fill="#1e40af">A</text>`;
    inner += `<text x="432" y="54" text-anchor="middle" font-size="11" font-weight="800" fill="#991b1b">B</text>`;
    inner += `<text x="403" y="53" text-anchor="middle" font-size="10" font-weight="900" fill="#0f172a">∩</text>`;
    inner += `<text x="410" y="81" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">總人數 ＝ A ＋ B － 重疊 ＋ 都不</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="植樹與容斥原理圖解">${inner}</svg>`;
  }

  function svgPlaceValueChart() {
    const W = 540, H = 96;
    const cols = [
      { top: '兆', sub: '萬億', g: 0 },
      { top: '千億', sub: '', g: 1 },
      { top: '百億', sub: '', g: 1 },
      { top: '十億', sub: '', g: 1 },
      { top: '億', sub: '1億', g: 1 },
      { top: '千萬', sub: '', g: 2 },
      { top: '百萬', sub: '', g: 2 },
      { top: '十萬', sub: '', g: 2 },
      { top: '萬', sub: '1萬', g: 2 },
      { top: '千', sub: '1000', g: 3 },
      { top: '百', sub: '100', g: 3 },
      { top: '十', sub: '10', g: 3 },
      { top: '個', sub: '1', g: 3 },
      { top: '十分位', sub: '0.1', g: 4 },
      { top: '百分位', sub: '0.01', g: 4 },
      { top: '千分位', sub: '0.001', g: 4 },
    ];
    const gStyles = [
      { fill: '#ede9fe', stroke: '#7c3aed' },
      { fill: '#dbeafe', stroke: '#2563eb' },
      { fill: '#dcfce7', stroke: '#059669' },
      { fill: '#cffafe', stroke: '#0891b2' },
      { fill: '#fef9c3', stroke: '#ca8a04' },
    ];
    const x0 = 6, cw = 33, yBox = 24, ch = 44;
    let inner = '';

    // 四位一節頂部標記
    const brackets = [
      { s: 0, e: 0, label: '兆節', col: '#6d28d9' },
      { s: 1, e: 4, label: '億節（4位）', col: '#1d4ed8' },
      { s: 5, e: 8, label: '萬節（4位）', col: '#047857' },
      { s: 9, e: 12, label: '個節（4位）', col: '#0e7490' },
      { s: 13, e: 15, label: '小數位', col: '#a16207' },
    ];
    brackets.forEach(br => {
      const bx1 = x0 + br.s * cw + 2;
      const bx2 = x0 + (br.e + 1) * cw - 2;
      const mx = (bx1 + bx2) / 2;
      inner += `<path d="M ${bx1} 20 L ${bx1} 16 L ${bx2} 16 L ${bx2} 20" fill="none" stroke="${br.col}" stroke-width="1.3"/>`;
      inner += `<text x="${mx}" y="12" text-anchor="middle" font-size="10" font-weight="800" fill="${br.col}">${br.label}</text>`;
    });

    cols.forEach((c, i) => {
      const x = x0 + i * cw;
      const st = gStyles[c.g];
      inner += `<rect x="${x}" y="${yBox}" width="${cw}" height="${ch}" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.1"/>`;
      const cx = x + cw / 2;
      const is3Char = c.top.length >= 3;
      inner += `<text x="${cx}" y="${yBox + 19}" text-anchor="middle" font-size="${is3Char ? 9.6 : 10.5}" font-weight="800" fill="#0f172a">${c.top}</text>`;
      if (c.sub) {
        inner += `<text x="${cx}" y="${yBox + 37}" text-anchor="middle" font-size="9.6" font-weight="700" fill="#334155">${c.sub}</text>`;
      }
    });

    // 小數點標記 (介於 個 與 十分位 之間: i=13)
    const dotX = x0 + 13 * cw;
    inner += `<circle cx="${dotX}" cy="${yBox + ch - 4}" r="3.6" fill="#dc2626"/>`;

    // 底部移位口訣
    inner += `<text x="115" y="86" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0e7490">← 往左移 1 格 ＝ × 10</text>`;
    inner += `<text x="295" y="86" text-anchor="middle" font-size="10.5" font-weight="800" fill="#a16207">往右移 1 格 ＝ ÷ 10 →</text>`;
    inner += `<text x="${dotX}" y="86" text-anchor="middle" font-size="10.5" font-weight="900" fill="#dc2626">▲ 小數點</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="十進位兆至千分位位值表">${inner}</svg>`;
  }

  function svgMulDivScale() {
    const W = 540, H = 92;
    let inner = '';

    // 左：乘法看乘數
    inner += `<rect x="8" y="6" width="254" height="80" rx="8" fill="#ecfeff" stroke="#0891b2" stroke-width="1.5"/>`;
    inner += `<text x="135" y="23" text-anchor="middle" font-size="11" font-weight="900" fill="#0e7490">乘法：積與被乘數比較（看乘數）</text>`;
    inner += `<text x="22" y="42" font-size="10.5" font-weight="800" fill="#0f766e">• 乘數 ＞ 1  →  積 ＞ 原數（變大）</text>`;
    inner += `<text x="22" y="59" font-size="10.5" font-weight="700" fill="#334155">• 乘數 ＝ 1  →  積 ＝ 原數（不變）</text>`;
    inner += `<text x="22" y="76" font-size="10.5" font-weight="800" fill="#be123c">• 乘數 ＜ 1  →  積 ＜ 原數（變小！）</text>`;

    // 右：除法看除數
    inner += `<rect x="278" y="6" width="254" height="80" rx="8" fill="#fff1f2" stroke="#e11d48" stroke-width="1.5"/>`;
    inner += `<text x="405" y="23" text-anchor="middle" font-size="11" font-weight="900" fill="#9f1239">除法：商與被除數比較（看除數・相反！）</text>`;
    inner += `<text x="292" y="42" font-size="10.5" font-weight="800" fill="#334155">• 除數 ＞ 1  →  商 ＜ 原數（變小）</text>`;
    inner += `<text x="292" y="59" font-size="10.5" font-weight="700" fill="#334155">• 除數 ＝ 1  →  商 ＝ 原數（不變）</text>`;
    inner += `<text x="292" y="76" font-size="10.5" font-weight="900" fill="#dc2626">• 除數 ＜ 1  →  商 ＞ 原數（反而變大！）</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="分數小數乘除大小比較規則">${inner}</svg>`;
  }

  function svgStatsCharts() {
    const W = 540, H = 108;
    let inner = '';

    // 1. 長條圖
    inner += `<rect x="6" y="6" width="166" height="96" rx="8" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.4"/>`;
    inner += `<text x="89" y="22" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">長條圖（比多少）</text>`;
    inner += `<line x1="28" y1="30" x2="28" y2="80" stroke="#475569" stroke-width="1.3"/>`;
    inner += `<line x1="28" y1="80" x2="156" y2="80" stroke="#475569" stroke-width="1.3"/>`;
    const bars = [
      { x: 40, h: 28, c: '#60a5fa' },
      { x: 68, h: 42, c: '#2563eb' },
      { x: 96, h: 20, c: '#93c5fd' },
      { x: 124, h: 35, c: '#3b82f6' },
    ];
    bars.forEach(br => {
      inner += `<rect x="${br.x}" y="${80 - br.h}" width="18" height="${br.h}" rx="2" fill="${br.c}"/>`;
    });
    inner += `<text x="89" y="95" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">適合：比較各項目數量</text>`;

    // 2. 折線圖 + ≈ 省略符號
    inner += `<rect x="184" y="6" width="170" height="96" rx="8" fill="#f0fdfa" stroke="#0d9488" stroke-width="1.4"/>`;
    inner += `<text x="269" y="22" text-anchor="middle" font-size="11" font-weight="900" fill="#0f766e">折線圖（看趨勢）</text>`;
    inner += `<line x1="208" y1="30" x2="208" y2="62" stroke="#475569" stroke-width="1.3"/>`;
    inner += `<line x1="208" y1="70" x2="208" y2="80" stroke="#475569" stroke-width="1.3"/>`;
    inner += `<text x="208" y="69" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">≈</text>`;
    inner += `<line x1="208" y1="80" x2="340" y2="80" stroke="#475569" stroke-width="1.3"/>`;
    inner += `<polyline points="222,64 252,48 282,55 312,35 334,40" fill="none" stroke="#0d9488" stroke-width="2.2"/>`;
    [[222, 64], [252, 48], [282, 55], [312, 35], [334, 40]].forEach(([px, py]) => {
      inner += `<circle cx="${px}" cy="${py}" r="2.8" fill="#0f766e"/>`;
    });
    inner += `<text x="269" y="95" text-anchor="middle" font-size="10" font-weight="700" fill="#b91c1c">紅 ≈ 省略符號，勿目測倍數</text>`;

    // 3. 圓形圖（cos/sin 真實切分）
    inner += `<rect x="366" y="6" width="168" height="96" rx="8" fill="#eef2ff" stroke="#4f46e5" stroke-width="1.4"/>`;
    inner += `<text x="450" y="22" text-anchor="middle" font-size="11" font-weight="900" fill="#3730a3">圓形圖（佔比與圓心角）</text>`;
    const cx = 408, cy = 58, R = 28;
    const slices = [
      { deg: 180, fill: '#60a5fa', label: '50%＝180°' },
      { deg: 90, fill: '#34d399', label: '25%＝90°' },
      { deg: 54, fill: '#fbbf24', label: '15%＝54°' },
      { deg: 36, fill: '#f87171', label: '10%＝36°' },
    ];
    let accDeg = -90;
    slices.forEach((sl, idx) => {
      const a1 = (accDeg * Math.PI) / 180;
      const a2 = ((accDeg + sl.deg) * Math.PI) / 180;
      const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
      const x2 = cx + R * Math.cos(a2), y2 = cy + R * Math.sin(a2);
      const largeArc = sl.deg > 180 ? 1 : 0;
      inner += `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${R} ${R} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${sl.fill}" stroke="#ffffff" stroke-width="1.2"/>`;
      accDeg += sl.deg;
      const ly = 40 + idx * 16;
      inner += `<rect x="448" y="${ly - 8}" width="8" height="8" rx="1.5" fill="${sl.fill}"/>`;
      inner += `<text x="460" y="${ly}" font-size="10" font-weight="800" fill="#0f172a">${sl.label}</text>`;
    });

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="長條圖、折線圖與圓形圖對照">${inner}</svg>`;
  }

  function svgCountingTree() {
    const W = 540, H = 114;
    let inner = '';

    // 1. 乘法原理樹狀圖
    inner += `<rect x="6" y="6" width="182" height="102" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="1.4"/>`;
    inner += `<text x="97" y="20" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">乘法原理（分步驟完成）</text>`;
    inner += `<rect x="16" y="34" width="32" height="17" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="1.1"/><text x="32" y="46" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">衣A</text>`;
    inner += `<rect x="16" y="77" width="32" height="17" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="1.1"/><text x="32" y="89" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">衣B</text>`;
    [30, 44, 58].forEach((y, i) => {
      inner += `<line x1="48" y1="42" x2="82" y2="${y}" stroke="#64748b" stroke-width="1.1"/>`;
      inner += `<text x="86" y="${y + 3.5}" font-size="9.6" font-weight="700" fill="#0f172a">褲${i + 1}</text>`;
    });
    [73, 87, 101].forEach((y, i) => {
      inner += `<line x1="48" y1="85" x2="82" y2="${y}" stroke="#64748b" stroke-width="1.1"/>`;
      inner += `<text x="86" y="${y + 3.5}" font-size="9.6" font-weight="700" fill="#0f172a">褲${i + 1}</text>`;
    });
    inner += `<text x="146" y="61" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1e40af">2 × 3</text>`;
    inner += `<text x="146" y="78" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1e40af">＝ 6 種</text>`;

    // 2. 加法原理分類
    inner += `<rect x="198" y="6" width="168" height="102" rx="8" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.4"/>`;
    inner += `<text x="282" y="21" text-anchor="middle" font-size="10.5" font-weight="900" fill="#15803d">加法原理（分類不重複）</text>`;
    inner += `<rect x="210" y="34" width="144" height="21" rx="5" fill="#dcfce7" stroke="#16a34a" stroke-width="1"/><text x="282" y="48" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">搭公車：3 班可選</text>`;
    inner += `<rect x="210" y="61" width="144" height="21" rx="5" fill="#dcfce7" stroke="#16a34a" stroke-width="1"/><text x="282" y="75" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">搭捷運：2 班可選</text>`;
    inner += `<text x="282" y="99" text-anchor="middle" font-size="10.5" font-weight="900" fill="#166534">共 3 ＋ 2 ＝ 5 種選法</text>`;

    // 3. ★ 巴斯卡格子捷徑法
    inner += `<rect x="376" y="6" width="158" height="102" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.4"/>`;
    inner += `<text x="455" y="21" text-anchor="middle" font-size="10.5" font-weight="900" fill="#92400e">★ 捷徑標數法（只走右與上）</text>`;
    const gx0 = 398, gy0 = 90, dx = 38, dy = 26;
    for (let r = 0; r <= 2; r++) {
      inner += `<line x1="${gx0}" y1="${gy0 - r * dy}" x2="${gx0 + 2 * dx}" y2="${gy0 - r * dy}" stroke="#b45309" stroke-width="1.3"/>`;
    }
    for (let c = 0; c <= 2; c++) {
      inner += `<line x1="${gx0 + c * dx}" y1="${gy0}" x2="${gx0 + c * dx}" y2="${gy0 - 2 * dy}" stroke="#b45309" stroke-width="1.3"/>`;
    }
    const pts = [
      [0, 0, '起', '#0f172a'], [1, 0, '1', '#475569'], [2, 0, '1', '#475569'],
      [0, 1, '1', '#475569'], [1, 1, '2', '#d97706'], [2, 1, '3', '#d97706'],
      [0, 2, '1', '#475569'], [1, 2, '3', '#d97706'], [2, 2, '6', '#dc2626'],
    ];
    pts.forEach(([c, r, txt, col]) => {
      const px = gx0 + c * dx, py = gy0 - r * dy;
      inner += `<circle cx="${px}" cy="${py}" r="8" fill="#ffffff" stroke="${col}" stroke-width="1.2"/>`;
      inner += `<text x="${px}" y="${py + 3.5}" text-anchor="middle" font-size="9.8" font-weight="900" fill="${col}">${txt}</text>`;
    });
    inner += `<text x="504" y="59" text-anchor="middle" font-size="10" font-weight="800" fill="#92400e">左＋下</text>`;
    inner += `<text x="504" y="75" text-anchor="middle" font-size="10" font-weight="800" fill="#92400e">＝本點</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="cs-svg" role="img" aria-label="乘法原理、加法原理與格子捷徑圖解">${inner}</svg>`;
  }

  // ---------- 8 頁完整內容定義 ----------
  const PAGES = [
    // P1: 高頻速算常數表
    {
      id: 'cs-p1',
      no: 1,
      title: '高頻速算常數表',
      subtitle: 'π 倍數・分小百黃金表・平方立方・湊整好朋友',
      themeColor: '#4f46e5',
      themeTint: '#eef2ff',
      themeBorder: '#a5b4fc',
      render: ({ mode, showStars }) => {
        const q = mode === 'quiz';
        const piLeft = PI_MULTS.slice(0, 9);
        const piRight = PI_MULTS.slice(9);
        const piRows = piLeft.map((L, idx) => {
          const R = piRight[idx];
          const lBlank = [3, 4, 6, 7, 8].includes(L.k);
          const rBlank = [16, 25, 36, 49, 64].includes(R.k);
          return `<tr>
            <td class="c-num">3.14 × ${L.k}</td>
            <td class="c-val">${lBlank ? b(L.str, '13mm', q) : L.str}</td>
            <td class="c-num ${R.isSquare ? 'c-hi' : ''}">3.14 × ${R.k}${R.isSquare ? ' <span class="cs-tag-mini">圓面積</span>' : ''}</td>
            <td class="c-val">${rBlank ? b(R.str, '15mm', q) : R.str}</td>
          </tr>`;
        }).join('');

        const fracRows = FRAC_TABLE.map(r => {
          const fHtml = frac(r.num, r.den);
          const dHtml = r.blankDec ? b(r.dec, '14mm', q) : r.dec;
          const pHtml = r.blankPct ? b(r.pct + '%', '12mm', q) : r.pct + '%';
          return `<tr><td class="c-center">${fHtml}</td><td class="c-val">${dHtml}</td><td class="c-val">${pHtml}</td></tr>`;
        }).join('');

        const sqItems = SQUARES.map(s => {
          const needB = s.n >= 11 && s.n <= 19;
          return `<div class="cs-chip-cell"><b>${sup(s.n, 2)}</b> = ${needB ? b(s.val, '10mm', q) : s.val}</div>`;
        }).join('');

        const cubeItems = CUBES.map(c => {
          const needB = c.n >= 4 && c.n <= 9;
          return `<div class="cs-chip-cell"><b>${sup(c.n, 3)}</b> = ${needB ? b(c.val, '11mm', q) : c.val}</div>`;
        }).join('');

        const starHtml = showStars ? `
          <div class="cs-star-box">
            <div class="cs-box-title">★ 私中・AMC 8 秒殺常數</div>
            <div class="cs-two-col-tight">
              <div>
                <p><b>連續整數平方差：</b>${sup('a', 2)} － ${sup('b', 2)} ＝ (a ＋ b) × (a － b)</p>
                <p class="cs-muted">例：${sup('16', 2)} － ${sup('15', 2)} ＝ 16 ＋ 15 ＝ ${b('31', '9mm', q)}</p>
                <p><b>常見畢氏數組（直角三角形三邊）：</b></p>
                <p>(3, 4, 5)・(6, 8, 10)・(5, 12, ${b('13', '8mm', q)})・(8, 15, 17)・(7, 24, 25)</p>
              </div>
              <div>
                <p><b>湊整好朋友（連乘必搶）：</b></p>
                <ul class="cs-ul">
                  <li>2 × 5 ＝ 10　｜　4 × 25 ＝ ${b('100', '10mm', q)}</li>
                  <li>8 × 125 ＝ ${b('1000', '11mm', q)}　｜　37 × 3 ＝ 111</li>
                  <li>7 × 11 × 13 ＝ ${b('1001', '11mm', q)}（三位數連寫兩次！）</li>
                </ul>
              </div>
            </div>
          </div>` : '';

        return `
          <div class="cs-grid-2">
            <div class="cs-col">
              <div class="cs-card">
                <div class="cs-card-head">① 圓周率 π（3.14）高頻倍數表</div>
                <table class="cs-tbl cs-tbl-compact">
                  <thead><tr><th>算式</th><th>乘積</th><th>算式（含平方數）</th><th>乘積</th></tr></thead>
                  <tbody>${piRows}</tbody>
                </table>
                <div class="cs-note">💡 遇到 r ＝ 6 算圓面積，直接查 3.14 × 36 ＝ 113.04，不用直式重算！</div>
              </div>

              <div class="cs-card">
                <div class="cs-card-head">② 平方表（${sup('1', 2)}～${sup('20', 2)}）與 立方表（${sup('1', 3)}～${sup('10', 3)}）</div>
                <div class="cs-subhead">常用平方數（面積與數論必背）</div>
                <div class="cs-grid-4">${sqItems}</div>
                <div class="cs-subhead" style="margin-top:2.5mm;">常用立方數（體積必背）</div>
                <div class="cs-grid-5">${cubeItems}</div>
              </div>
            </div>

            <div class="cs-col">
              <div class="cs-card">
                <div class="cs-card-head">③ 分數・小數・百分率 黃金互換表</div>
                <table class="cs-tbl cs-tbl-compact">
                  <thead><tr><th>分數</th><th>小數</th><th>百分率</th></tr></thead>
                  <tbody>${fracRows}</tbody>
                </table>
                <div class="cs-note">💡 分母為 7 的循環節是「142857 走馬燈」：${frac(2, 7)} ＝ 0.285714…</div>
              </div>

              <div class="cs-trap-box">
                <div class="cs-box-title">⚠️ 必死陷阱：常見錯算</div>
                <ul class="cs-ul">
                  <li>${sup('2', 3)} ＝ 2 × 2 × 2 ＝ ${b('8', '8mm', q)}（不是 2 × 3 ＝ 6！）</li>
                  <li>0.2 ＝ ${b('20%', '10mm', q)}（不是 2%！小數點向右移兩位才是百分率）</li>
                  <li>圓周率通常取 3.14，但題目若有寫「用 ${frac(22, 7)} 或保留 π」要看清楚！</li>
                </ul>
              </div>
            </div>
          </div>
          ${starHtml}
        `;
      },
    },

    // P2: 單位換算全攻略
    {
      id: 'cs-p2',
      no: 2,
      title: '單位換算全攻略',
      subtitle: '長度・重量・面積進位・體積容積橋樑・時間非十進位',
      themeColor: '#059669',
      themeTint: '#ecfdf5',
      themeBorder: '#6ee7b7',
      render: ({ mode, showStars }) => {
        const q = mode === 'quiz';
        const lenSvg = svgUnitLadder('長度單位階梯', ['公里 km', '公尺 m', '公分 cm', '毫米 mm'], ['1000', '100', '10'], '#059669', '#ecfdf5');
        const wtSvg = svgUnitLadder('重量單位階梯', ['公噸 t', '公斤 kg', '公克 g', '毫克 mg'], ['1000', '1000', '1000'], '#0284c7', '#f0f9ff');
        const areaSvg = svgAreaGrid();
        const volSvg = svgVolumeBridge();

        const starHtml = showStars ? `
          <div class="cs-star-box">
            <div class="cs-box-title">★ 私中・AMC 8 單位速算技巧</div>
            <p><b>① 大化小用乘（小數點往右移），小化大用除（小數點往左移）：</b>例如 2.4 公頃 ＝ 2.4 × ${b('10000', '13mm', q)} ＝ 24000 平方公尺。</p>
            <p><b>② 複名數拆算：</b>3 時 12 分 ＝ 3 ＋ ${frac(12, 60)} 時 ＝ ${b('3.2', '10mm', q)} 時（先換成分數約分最快）。</p>
          </div>` : '';

        return `
          <div class="cs-card">
            <div class="cs-card-head">① 長度與重量階梯（口訣：大單位換小單位「乘」，小換大「除」）</div>
            <div class="cs-grid-2">
              <div>${lenSvg}</div>
              <div>${wtSvg}</div>
            </div>
            <div class="cs-inline-facts">
              <span>1 公里 ＝ ${b('1000', '11mm', q)} 公尺 ＝ ${b('100000', '14mm', q)} 公分</span>
              <span>｜</span>
              <span>1 公噸 ＝ ${b('1000', '11mm', q)} 公斤</span>
              <span>｜</span>
              <span>台灣日常：1 台斤 ＝ ${b('600', '10mm', q)} 公克</span>
            </div>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">② 面積單位大魔王（正方形邊長各乘 10 倍，面積就乘 ${b('100', '10mm', q)} 倍！）</div>
            ${areaSvg}
            <div class="cs-inline-facts">
              <span>1 平方公里 ＝ ${b('100', '10mm', q)} 公頃 ＝ ${b('10000', '12mm', q)} 公畝 ＝ 1000000 平方公尺</span>
              <span>｜</span>
              <span>1 公頃 ＝ ${b('10000', '12mm', q)} 平方公尺</span>
            </div>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">③ 體積 ↔ 容積 跨界橋樑（水箱題必考）</div>
            ${volSvg}
            <div class="cs-inline-facts">
              <span>1 立方公尺 ＝ ${b('100萬', '12mm', q)} 立方公分（100 × 100 × 100）</span>
              <span>｜</span>
              <span>1 公升 (L) ＝ ${b('10', '9mm', q)} 分公升 (dL) ＝ ${b('1000', '11mm', q)} 毫升 (mL)</span>
            </div>
          </div>

          <div class="cs-grid-2">
            <div class="cs-card">
              <div class="cs-card-head">④ 時間非十進位（60 進位與大小月）</div>
              <ul class="cs-ul">
                <li>1 日 ＝ 24 時 ＝ 1440 分　｜　1 時 ＝ 60 分 ＝ ${b('3600', '11mm', q)} 秒</li>
                <li><b>大小月拳頭法：</b>大月 31 天（1、3、5、7、8、10、12）；小月 30 天（4、6、9、11）；2 月平年 28 天、閏年 29 天（西元 4 的倍數閏，100 不閏、400 又閏）。</li>
                <li><b>時間小數速查：</b>0.1 時 ＝ ${b('6', '8mm', q)} 分・0.2 時 ＝ 12 分・0.25 時 ＝ ${b('15', '8mm', q)} 分・0.5 時 ＝ 30 分・0.75 時 ＝ ${b('45', '8mm', q)} 分</li>
              </ul>
            </div>

            <div class="cs-trap-box">
              <div class="cs-box-title">⚠️ 必死陷阱區（段考最常扣分）</div>
              <ul class="cs-ul">
                <li>1 平方公尺 ＝ ${b('10000', '12mm', q)} 平方公分（絕不是 100！）</li>
                <li>1 立方公尺 ＝ 1000000 立方公分（絕不是 1000！）</li>
                <li>1.5 小時 ＝ 1 時 ${b('30', '8mm', q)} 分（絕不是 1 時 50 分！）</li>
                <li>容積題別忘記：盒子有厚度時，內長 ＝ 外長 － <b>2 × 厚度</b>（無蓋只減 1 次高厚度）。</li>
              </ul>
            </div>
          </div>
          ${starHtml}
        `;
      },
    },

    // P3: 數論與整除密碼
    {
      id: 'cs-p3',
      no: 3,
      title: '數論與整除密碼',
      subtitle: '100 以內質數表・偽質數地雷・倍數判別・短除法與互質',
      themeColor: '#7c3aed',
      themeTint: '#f5f3ff',
      themeBorder: '#c4b5fd',
      render: ({ mode, showStars }) => {
        const q = mode === 'quiz';
        const primeChips = PRIMES_100.map(p => {
          const hide = [37, 41, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97].includes(p);
          return `<span class="cs-prime-pill ${p === 2 ? 'is-even' : ''}">${hide ? b(p, '8mm', q) : p}</span>`;
        }).join('');

        const pseudoRows = PSEUDO_PRIMES.map(pp => `
          <span class="cs-pseudo-pill"><b>${pp.n}</b> ＝ ${b(pp.a, '7mm', q)} × ${pp.b}</span>
        `).join('');

        const divSvg = `
          <svg viewBox="0 0 540 76" class="cs-svg" role="img" aria-label="短除法與兩數關係圖">
            <rect x="8" y="6" width="246" height="64" rx="8" fill="#f5f3ff" stroke="#7c3aed" stroke-width="1.5"/>
            <text x="20" y="23" font-size="11" font-weight="800" fill="#5b21b6">短除法找最大公因數與最小公倍數</text>
            <text x="24" y="42" font-size="11.5" font-weight="800" fill="#0f172a">6 ｜ 24　36</text>
            <line x1="42" y1="46" x2="108" y2="46" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="42" y1="30" x2="42" y2="46" stroke="#0f172a" stroke-width="1.5"/>
            <text x="52" y="61" font-size="11.5" font-weight="800" fill="#0f172a">2 ｜ 4　　6</text>
            <text x="128" y="42" font-size="10.5" font-weight="700" fill="#4c1d95">左邊乘 ＝ (24, 36) ＝ 12</text>
            <text x="128" y="60" font-size="10.5" font-weight="700" fill="#4c1d95">L 形乘 ＝ [24, 36] ＝ 72</text>

            <rect x="268" y="6" width="264" height="64" rx="8" fill="#eef2ff" stroke="#4f46e5" stroke-width="1.5"/>
            <text x="400" y="25" text-anchor="middle" font-size="11" font-weight="800" fill="#3730a3">黃金雙數公式（三數不適用！）</text>
            <text x="400" y="46" text-anchor="middle" font-size="12" font-weight="900" fill="#0f172a">甲 × 乙 ＝ (甲, 乙) × [甲, 乙]</text>
            <text x="400" y="62" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">例：24 × 36 ＝ 12 × 72 ＝ 864</text>
          </svg>
        `;

        const starHtml = showStars ? `
          <div class="cs-star-box">
            <div class="cs-box-title">★ 私中・AMC 8 數論大招</div>
            <div class="cs-two-col-tight">
              <div>
                <p><b>正因數個數公式（質因數分解 → 次方加 1 相乘）：</b></p>
                <p>例：72 ＝ ${sup('2', 3)} × ${sup('3', 2)}，正因數共 (3 ＋ 1) × (2 ＋ 1) ＝ ${b('12', '8mm', q)} 個。</p>
                <p class="cs-muted">★ 只有「完全平方數」的正因數個數是<b>奇數</b>（如 36 有 9 個）。</p>
              </div>
              <div>
                <p><b>奇偶性分析：</b>奇 ± 奇 ＝ <b>偶</b>｜奇 ± 偶 ＝ <b>奇</b>｜奇 × 奇 ＝ <b>奇</b>｜只要乘到偶數結果必為<b>偶</b>。</p>
                <p><b>11 的倍數判別：</b>（奇數位和 － 偶數位和）是 0 或 11 的倍數。</p>
              </div>
            </div>
          </div>` : '';

        return `
          <div class="cs-card">
            <div class="cs-card-head">① 100 以內質數總表（共 ${b('25', '8mm', q)} 個・請把綠色與紫色區塊熟記！）</div>
            <div class="cs-prime-grid">${primeChips}</div>
            <div class="cs-note">💡 <b>2</b> 是唯一的偶質數；<b>1</b> 既不是質數也不是合數（最小質數是 2，最小合數是 4）。</div>
          </div>

          <div class="cs-trap-box">
            <div class="cs-box-title">⚠️ 假裝是質數的「四大偽質數陷阱」（全都是合數！）</div>
            <div class="cs-pseudo-row">${pseudoRows}</div>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">② 倍數判別速查表（看到數字尾數或數字和秒判斷）</div>
            <table class="cs-tbl cs-tbl-compact">
              <thead><tr><th>倍數</th><th>速判規則</th><th>例子</th></tr></thead>
              <tbody>
                <tr><td class="c-center"><b>2 ・ 5</b></td><td>看<b>末 1 位</b>：偶數（0,2,4,6,8）為 2 的倍數；0 或 5 為 5 的倍數</td><td>138（2 倍）・75（5 倍）</td></tr>
                <tr><td class="c-center"><b>4 ・ 25</b></td><td>看<b>末 2 位</b>能被 ${b('4', '7mm', q)} 或 25 整除（00 也算！）</td><td>13<b>24</b>・5<b>75</b></td></tr>
                <tr><td class="c-center"><b>8 ・ 125</b></td><td>看<b>末 3 位</b>能被 ${b('8', '7mm', q)} 或 125 整除</td><td>3<b>128</b>・7<b>375</b></td></tr>
                <tr><td class="c-center"><b>3 ・ 9</b></td><td><b>各位數字總和</b>能被 ${b('3', '7mm', q)} 或 ${b('9', '7mm', q)} 整除</td><td>273（2+7+3=12，3 倍）</td></tr>
                <tr><td class="c-center"><b>6</b></td><td>同時滿足「<b>2 的倍數</b>」且「<b>3 的倍數</b>」（偶數且數字和被 3 整除）</td><td>414（偶且 4+1+4=9）</td></tr>
              </tbody>
            </table>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">③ 最大公因數 (甲, 乙) ・ 最小公倍數 [甲, 乙] ・ 互質</div>
            ${divSvg}
            <ul class="cs-ul" style="margin-top:1.5mm;">
              <li><b>互質：</b>兩數的最大公因數為 ${b('1', '7mm', q)}（如：相鄰兩正整數、相異兩質數、1 與任何正整數必互質）。</li>
              <li><b>互質兩數：</b>最小公倍數 ＝ 兩數${b('相乘', '10mm', q)}（例：[8, 9] ＝ 72）。</li>
            </ul>
          </div>
          ${starHtml}
        `;
      },
    },

    // P4: 平面幾何：角度與圖形家族
    {
      id: 'cs-p4',
      no: 4,
      title: '平面幾何：角度與圖形家族',
      subtitle: '多邊形內外角・四邊形包含樹・對稱軸數量・時鐘夾角',
      themeColor: '#0284c7',
      themeTint: '#f0f9ff',
      themeBorder: '#7dd3fc',
      render: ({ mode, showStars }) => {
        const q = mode === 'quiz';
        const polySvg = svgRegularPolygons();
        const quadSvg = svgQuadFamilyTree();

        const polyRows = POLY_ANGLES.map(p => {
          const hideSum = [5, 6, 8].includes(p.n);
          const hideEach = [5, 6, 8, 10, 12].includes(p.n);
          return `<tr>
            <td><b>${p.name}</b></td>
            <td class="c-center">${hideSum ? b(p.sum + '°', '12mm', q) : p.sum + '°'}</td>
            <td class="c-center">${hideEach ? b(p.each + '°', '11mm', q) : p.each + '°'}</td>
          </tr>`;
        }).join('');

        const starHtml = showStars ? `
          <div class="cs-star-box">
            <div class="cs-box-title">★ 私中・AMC 8 幾何角度公式</div>
            <p><b>① n 邊形對角線總數：</b>${frac('n × (n － 3)', '2')} 條（例：六邊形共 ${b('9', '8mm', q)} 條・八邊形共 20 條）。</p>
            <p><b>② 三角形外角定理：</b>任一外角 ＝ 不相鄰的兩個內角和。<b>③ 凸多邊形外角和：</b>不論幾邊形永遠是 ${b('360°', '11mm', q)}！</p>
          </div>` : '';

        return `
          <div class="cs-card">
            <div class="cs-card-head">① 多邊形內角和公式 ＝ (邊數 n － ${b('2', '7mm', q)}) × 180°</div>
            ${polySvg}
            <div class="cs-grid-2" style="margin-top:1.5mm;">
              <table class="cs-tbl cs-tbl-compact">
                <thead><tr><th>正多邊形</th><th>內角和</th><th>每個內角</th></tr></thead>
                <tbody>${polyRows}</tbody>
              </table>
              <div class="cs-col" style="gap:2mm;">
                <div class="cs-mini-box">
                  <div class="cs-subhead">⏱️ 時鐘指針夾角（秒殺速率）</div>
                  <ul class="cs-ul">
                    <li>一大格 ＝ 30°（360° ÷ 12）；一小格 ＝ ${b('6°', '8mm', q)}</li>
                    <li>分針每分鐘走 <b>6°</b>；時針每分鐘走 ${b('0.5°', '10mm', q)}</li>
                    <li>兩針追趕速度差 ＝ 每分鐘 <b>5.5°</b></li>
                  </ul>
                </div>
                <div class="cs-mini-box">
                  <div class="cs-subhead">📐 三角形、旋轉角與對稱鐵律</div>
                  <ul class="cs-ul">
                    <li>任意兩邊和 <b>＞</b> 第三邊；兩邊差 <b>＜</b> 第三邊；最多 1 個鈍角或直角</li>
                    <li>平角 ＝ ${b('180°', '10mm', q)}・周角 ＝ 360°；順・逆時針旋轉看始邊到終邊</li>
                    <li>平行線間距離處處相等；全等圖形對應邊與對應角相等；<b>對稱軸${b('垂直平分', '13mm', q)}對稱點連線</b></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">② 四邊形包含關係樹與對角線・對稱軸完全對照表</div>
            ${quadSvg}
            <table class="cs-tbl cs-tbl-compact" style="margin-top:1.5mm;">
              <thead><tr><th>圖形</th><th>對邊與角</th><th>對角線性質</th><th>線對稱軸數</th></tr></thead>
              <tbody>
                <tr><td><b>正方形</b></td><td>4 等邊、4 直角</td><td>等長、互相平分且<b>垂直</b></td><td class="c-center">${b('4', '7mm', q)} 條</td></tr>
                <tr><td><b>長方形</b></td><td>兩雙對邊等長、4 直角</td><td><b>等長</b>、互相平分（不垂直）</td><td class="c-center">${b('2', '7mm', q)} 條</td></tr>
                <tr><td><b>菱形</b></td><td>4 等邊、對角相等</td><td>互相平分且<b>垂直</b>（不等長）</td><td class="c-center">${b('2', '7mm', q)} 條</td></tr>
                <tr><td><b>平行四邊形</b></td><td>兩雙對邊平行等長、對角等</td><td>互相平分（不等長、不垂直）</td><td class="c-center">${b('0', '7mm', q)} 條（陷阱！）</td></tr>
                <tr><td><b>箏形</b></td><td>兩雙鄰邊等長</td><td>互相<b>垂直</b>（僅一條被平分）</td><td class="c-center">1 條</td></tr>
                <tr><td><b>等腰梯形</b></td><td>僅一雙平行、兩腰相等</td><td>對角線<b>等長</b>（不互相平分）</td><td class="c-center">1 條</td></tr>
              </tbody>
            </table>
          </div>
          ${starHtml}
        `;
      },
    },

    // P5: 平面幾何：周長與面積推導樹
    {
      id: 'cs-p5',
      no: 5,
      title: '平面幾何：周長與面積推導樹',
      subtitle: '割補推導鏈・圓與扇形・必死半徑陷阱・等底等高',
      themeColor: '#0d9488',
      themeTint: '#f0fdfa',
      themeBorder: '#5eead4',
      render: ({ mode, showStars }) => {
        const q = mode === 'quiz';
        const areaSvg = svgAreaDerivation();
        const circleSvg = svgCircleSector();

        const starHtml = showStars ? `
          <div class="cs-star-box">
            <div class="cs-box-title">★ 私中・AMC 8 幾何秒殺模型</div>
            <div class="cs-two-col-tight">
              <div>
                <p><b>① 等底等高（拉窗簾模型）：</b>兩平行線間底邊固定，頂點怎麼滑動，三角形面積都${b('相等', '10mm', q)}！</p>
                <p><b>② 葉子形（兩四分之一圓重疊）：</b>面積 ＝ ${b('0.57', '10mm', q)} × ${sup('r', 2)}（精算為 ${frac('π － 2', '2')} × ${sup('r', 2)}）。</p>
              </div>
              <div>
                <p><b>③ 圓外切正方形 vs 圓內接正方形（方中圓・圓中方）：</b></p>
                <p>大正方形面積：圓面積：小正方形面積 ＝ <b>4 ： π ： 2</b>（大是小的 ${b('2', '7mm', q)} 倍）。</p>
              </div>
            </div>
          </div>` : '';

        return `
          <div class="cs-card">
            <div class="cs-card-head">① 面積割補推導鏈（記住怎麼變出來，考場忘記也能自己推！）</div>
            ${areaSvg}
            <table class="cs-tbl cs-tbl-compact" style="margin-top:1.5mm;">
              <thead><tr><th>圖形</th><th>面積公式</th><th>反推公式・注意事項</th></tr></thead>
              <tbody>
                <tr><td><b>平行四邊形</b></td><td>底 × 高</td><td>高 ＝ 面積 ÷ ${b('底', '8mm', q)}（底和高必須互相<b>垂直</b>！）</td></tr>
                <tr><td><b>三角形</b></td><td>底 × 高 ÷ ${b('2', '7mm', q)}</td><td>求底或高時，面積要先 <b>× 2</b> 再除以另一邊！</td></tr>
                <tr><td><b>梯形</b></td><td>(上底 ＋ 下底) × 高 ÷ ${b('2', '7mm', q)}</td><td>中線長 ＝ (上底 ＋ 下底) ÷ 2；面積 ＝ 中線 × 高</td></tr>
                <tr><td><b>菱形・箏形</b></td><td>對角線 × 對角線 ÷ ${b('2', '7mm', q)}</td><td>只要兩條對角線互相垂直，四邊形面積都可這樣算！</td></tr>
              </tbody>
            </table>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">② 圓與扇形公式總整理（弧長與扇形看「圓心角佔 360° 的幾分之幾」）</div>
            ${circleSvg}
            <table class="cs-tbl cs-tbl-compact" style="margin-top:1.5mm;">
              <thead><tr><th>項目</th><th>完整計算公式</th></tr></thead>
              <tbody>
                <tr><td><b>圓周長・圓面積</b></td><td>圓周長 ＝ 直徑 × π ＝ 2 × r × π　｜　圓面積 ＝ ${b('r × r × π', '20mm', q)}</td></tr>
                <tr><td><b>扇形弧長</b></td><td>弧長 ＝ 圓周長 × ${frac('圓心角', '360°')}</td></tr>
                <tr><td><b>扇形面積</b></td><td>面積 ＝ 圓面積 × ${frac('圓心角', '360°')}（已知幾分之幾圓，直接乘 ${frac('1', 'n')} 更快）</td></tr>
                <tr><td><b>扇形周長</b></td><td>周長 ＝ 弧長 ＋ ${b('2 × 半徑', '16mm', q)}（兩條直邊一定不能少！）</td></tr>
              </tbody>
            </table>
          </div>

          <div class="cs-trap-box">
            <div class="cs-box-title">⚠️ 必死陷阱區（小六上第六單元失分第一名）</div>
            <ul class="cs-ul">
              <li><b>半圓周長陷阱：</b>半圓周長 ＝ 圓周長的一半 ＋ <b>直徑</b> ＝ (π ＋ 2) × r ≈ ${b('5.14', '10mm', q)} × r（絕不是只有 3.14 × r！）</li>
              <li><b>圓環面積：</b>大圓面積 － 小圓面積 ＝ (${sup('R', 2)} － ${sup('r', 2)}) × π（先算平方差再乘 3.14 省一半時間，絕不是 (R － r) 的平方 × π！）</li>
              <li><b>複合圖形周長：</b>只算「最外圍一圈摸得到的邊」，裡面貼合的虛線不要加進周長！</li>
            </ul>
          </div>
          ${starHtml}
        `;
      },
    },

    // P6: 立體幾何與展開圖
    {
      id: 'cs-p6',
      no: 6,
      title: '立體幾何與展開圖',
      subtitle: '角柱角錐要素表・正方體 11 種展開圖三色相對面・體積與表面積',
      themeColor: '#ea580c',
      themeTint: '#fff7ed',
      themeBorder: '#fdba74',
      render: ({ mode, showStars }) => {
        const q = mode === 'quiz';
        const netsSvg = svgCubeNetsGallery();

        const starHtml = showStars ? `
          <div class="cs-star-box">
            <div class="cs-box-title">★ 私中・AMC 8 立體進階密技</div>
            <div class="cs-two-col-tight">
              <div>
                <p><b>① 歐拉多面體公式：</b>頂點數 ＋ 面數 － 邊數 ＝ ${b('2', '7mm', q)}（柱體・錐體皆成立！）。</p>
                <p><b>② 切一刀表面積：</b>立體每切 1 刀，多出 ${b('2', '7mm', q)} 個切面面積。</p>
              </div>
              <div>
                <p><b>③ 大正方體切小塊（邊長 n 等分，表面塗色）：</b></p>
                <p>3 面塗色固定 ${b('8', '7mm', q)} 個（頂點）・2 面塗色 12 × (n－2)・1 面 6 × ${sup('(n－2)', 2)}・0 面 ${sup('(n－2)', 3)}</p>
              </div>
            </div>
          </div>` : '';

        return `
          <div class="cs-card">
            <div class="cs-card-head">① n 角柱 vs n 角錐（看底面邊數 n 秒算出頂點・邊・面）</div>
            <table class="cs-tbl cs-tbl-compact">
              <thead>
                <tr><th>立體圖形</th><th>底面個數</th><th>側面形狀</th><th>面數 F</th><th>邊數 E</th><th>頂點數 V</th><th>實例（三・四・五・六角）</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><b>n 角柱</b></td><td class="c-center">2 個（全等平行）</td><td class="c-center">長方形</td>
                  <td class="c-center">${b('n ＋ 2', '11mm', q)}</td>
                  <td class="c-center">${b('3 × n', '11mm', q)}</td>
                  <td class="c-center">${b('2 × n', '11mm', q)}</td>
                  <td>四角柱（長方體）：6 面・12 邊・8 頂點</td>
                </tr>
                <tr>
                  <td><b>n 角錐</b></td><td class="c-center">1 個</td><td class="c-center">等腰三角形</td>
                  <td class="c-center">${b('n ＋ 1', '11mm', q)}</td>
                  <td class="c-center">${b('2 × n', '11mm', q)}</td>
                  <td class="c-center">${b('n ＋ 1', '11mm', q)}</td>
                  <td>三角錐：4 面・6 邊・4 頂點</td>
                </tr>
                <tr>
                  <td><b>圓柱 ・ 圓錐</b></td><td class="c-center">2 圓 ｜ 1 圓</td><td class="c-center">長方形 ｜ 扇形</td>
                  <td class="c-center">3 ｜ 2</td>
                  <td class="c-center">0 ｜ 0（無直線邊）</td>
                  <td class="c-center">0 ｜ 1（尖頂）</td>
                  <td>圓柱側面長方形寬 ＝ 底面<b>圓周長</b></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">② 正方體 11 種展開圖全圖鑑（相同顏色就是摺起來後的相對面！）</div>
            ${netsSvg}
          </div>

          <div class="cs-grid-2">
            <div class="cs-card">
              <div class="cs-card-head">③ 柱體統一體積與表面積公式</div>
              <ul class="cs-ul">
                <li><b>所有柱體體積 ＝</b> ${b('底面積 × 柱高', '24mm', q)}（圓柱體積 ＝ r × r × π × 柱高）</li>
                <li><b>長方體表面積 ＝</b> (長×寬 ＋ 寬×高 ＋ 高×長) × 2</li>
                <li><b>柱體表面積 ＝</b> 底面積 × ${b('2', '7mm', q)} ＋ 底面周長 × 柱高（圓柱 ＝ 2×r×r×π ＋ 2×r×π×高）</li>
                <li><b>空間關係（長方體）：</b>相對兩面平行・相鄰兩面垂直・柱高垂直底面；排水法 ＝ 底面積 × 水位<b>上升高</b>。</li>
              </ul>
            </div>

            <div class="cs-trap-box">
              <div class="cs-box-title">⚠️ 必死陷阱區（立體題高頻錯法）</div>
              <ul class="cs-ul">
                <li><b>圓柱展開圖：</b>側面長方形的「長」等於底面${b('圓周長', '13mm', q)}（不是直徑，也不是面積！）。</li>
                <li><b>無蓋容器表面積：</b>只算 <b>1 個底面積</b> ＋ 側面積；水管兩端開口只算側面積！</li>
                <li><b>邊長倍數：</b>正方體邊長變 2 倍，表面積變 <b>4 倍</b>，體積變 ${b('8 倍', '10mm', q)}！</li>
              </ul>
            </div>
          </div>
          ${starHtml}
        `;
      },
    },

    // P7: 運算律、比例與百分率
    {
      id: 'cs-p7',
      no: 7,
      title: '運算律、比例與百分率',
      subtitle: '四則去括號變號・比例尺與縮放・正反比・基準量與比較量',
      themeColor: '#c026d3',
      themeTint: '#fdf4ff',
      themeBorder: '#f0abfc',
      render: ({ mode, showStars }) => {
        const q = mode === 'quiz';
        const scaleSvg = svgScaleBox();

        const starHtml = showStars ? `
          <div class="cs-star-box">
            <div class="cs-box-title">★ 私中・AMC 8 數列與分拆巧算</div>
            <div class="cs-two-col-tight">
              <div>
                <p><b>① 等差數列公式（高斯求和）：</b></p>
                <p>總和 ＝ ${frac('(首項＋末項)×項數', '2')}｜項數 ＝ (末項－首項)÷公差＋${b('1', '7mm', q)}</p>
              </div>
              <div>
                <p><b>② 分數裂項對消（母積子差）：</b></p>
                <p>${frac('1', 'n × (n ＋ 1)')} ＝ ${frac('1', 'n')} － ${b(frac('1', 'n ＋ 1'), '12mm', q)}（例：${frac('1', '2×3')} ＝ ${frac('1', '2')} － ${frac('1', '3')}）</p>
              </div>
            </div>
          </div>` : '';

        return `
          <div class="cs-card">
            <div class="cs-card-head">① 四則運算律與去括號變號鐵律（括號前面是減號或除號一定要變號！）</div>
            <div class="cs-grid-2">
              <ul class="cs-ul">
                <li><b>四則順序：</b>括號先算 → 先乘除後加減 → 由左往右；整數相除 a ÷ b ＝ ${frac('a', 'b')}</li>
                <li><b>分配律提取公因數：</b>a × c ＋ b × c ＝ (a ＋ b) × c</li>
                <li><b>連減・連除：</b>a － b － c ＝ a － (b ${b('＋', '7mm', q)} c)｜a ÷ b ÷ c ＝ a ÷ (b ${b('×', '7mm', q)} c)</li>
              </ul>
              <ul class="cs-ul">
                <li><b>括號前是「－」去括號：</b>a － (b － c) ＝ a － b ${b('＋', '7mm', q)} c</li>
                <li><b>括號前是「÷」去括號：</b>a ÷ (b ÷ c) ＝ a ÷ b ${b('×', '7mm', q)} c</li>
                <li><b>分數除法口訣：</b>除以一個分數 ＝ 乘上它的${b('倒數', '10mm', q)}（被除數不動！）</li>
              </ul>
            </div>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">② 比例尺三種寫法與縮放性質</div>
            ${scaleSvg}
            <div class="cs-inline-facts">
              <span><b>比例尺 ＝</b> ${frac('圖上距離', '實際距離')}（務必先統一成同單位<b>公分</b>再約分！）</span>
              <span>｜</span>
              <span>三寫法：比 1：50000 ・ 比值 ${frac('1', '50000')} ・ 圖示線段尺</span>
            </div>
          </div>

          <div class="cs-grid-2">
            <div class="cs-card">
              <div class="cs-card-head">③ 比、正比 vs 反比</div>
              <ul class="cs-ul">
                <li><b>比與比值：</b>甲：乙 ＝ 前項：後項；比值 ＝ ${frac('前項', '後項')}。</li>
                <li><b>比例式內項乘積＝外項乘積：</b>若 a：b ＝ c：d，則 a × d ＝ ${b('b × c', '12mm', q)}。</li>
                <li><b>正比（商固定）：</b>甲 ÷ 乙 ＝ 定數（例：單價固定時總價與數量；圖形過原點斜直線）。</li>
                <li><b>反比（積固定）：</b>甲 × 乙 ＝ 定數（例：距離固定時速率與時間；長方形面積固定時長與寬）。</li>
              </ul>
            </div>

            <div class="cs-card">
              <div class="cs-card-head">④ 基準量・比較量・百分率（第六冊第 5 單元核心）</div>
              <ul class="cs-ul">
                <li><b>找基準量（當作 1）：</b>「是・佔・比・相當於」<b>後面</b>的那個量！</li>
                <li><b>比值 ＝</b> 比較量 ÷ 基準量　｜　<b>交換基準：</b>甲是乙的 k 倍 → 乙是甲的 ${frac('1', 'k')} 倍</li>
                <li><b>兩量和 ＝</b> 基準量 × (1 ＋ 比值)　｜　<b>兩量差 ＝</b> 基準量 × |1 － 比值|</li>
                <li><b>打折與加成：</b>75 折 ＝ × ${b('0.75', '10mm', q)}（省 25%）；加兩成 ＝ × ${b('1.2', '9mm', q)}；1 ppm ＝ 百萬分之一。</li>
              </ul>
            </div>
          </div>

          <div class="cs-trap-box">
            <div class="cs-box-title">⚠️ 必死陷阱：漲 10% 再跌 10% 會回本嗎？</div>
            <p><b>不會！</b>100 × (1 ＋ 10%) × (1 － 10%) ＝ 100 × 1.1 × 0.9 ＝ ${b('99', '8mm', q)}（反而少 1%！因為基準量變了）。另：比例尺 1：200 的地圖上面積，換成實際面積要乘 ${b('40000', '12mm', q)}（200 × 200）！</p>
          </div>
          ${starHtml}
        `;
      },
    },

    // P8: 經典應用題模型（怎樣解題）
    {
      id: 'cs-p8',
      no: 8,
      title: '經典應用題模型（怎樣解題）',
      subtitle: '速率金字塔・平均速率陷阱・植樹與和差倍・雞兔・年齡・工程・濃度',
      themeColor: '#dc2626',
      themeTint: '#fef2f2',
      themeBorder: '#fca5a5',
      render: ({ mode, showStars }) => {
        const q = mode === 'quiz';
        const speedSvg = svgSpeedPyramid();
        const barsSvg = svgWordProblemBars();

        const starHtml = showStars ? `
          <div class="cs-star-box">
            <div class="cs-box-title">★ 私中・AMC 8 必勝推理原理</div>
            <p><b>① 抽屜原理（鴿籠原理）：</b>把 (k × n ＋ 1) 個蘋果放進 n 個抽屜，至少有一個抽屜不少於 ${b('k ＋ 1', '11mm', q)} 個（例：13 人中必有至少 2 人同月生）。</p>
            <p><b>② 最不利原則：</b>「至少拿幾個才能保證…」→ 先把最倒楣、差一點就達成的情況全拿光，最後再 <b>＋ 1</b>！</p>
          </div>` : '';

        return `
          <div class="cs-card">
            <div class="cs-card-head">① 速率家族公式與流水・火車過橋</div>
            ${speedSvg}
            <div class="cs-grid-2" style="margin-top:1.5mm;">
              <ul class="cs-ul">
                <li><b>速率單位換算：</b>公里每時 ÷ ${b('3.6', '9mm', q)} ＝ 公尺每秒（如 72 km每時 ＝ 20 m每秒）</li>
                <li><b>流水問題：</b>順流速 ＝ 船速 ＋ 水速　｜　逆流速 ＝ 船速 － 水速</li>
              </ul>
              <ul class="cs-ul">
                <li><b>船速 ＝</b> (順流 ＋ 逆流) ÷ ${b('2', '7mm', q)}　｜　<b>水速 ＝</b> (順流 － 逆流) ÷ 2</li>
                <li><b>火車過橋：</b>完全通過的總距離 ＝ 橋長 ＋ ${b('車長', '10mm', q)}！</li>
              </ul>
            </div>
          </div>

          <div class="cs-trap-box">
            <div class="cs-box-title">⚠️ 必死陷阱：平均速率 ＝ 總距離 ÷ 總時間（絕不是兩個速率相加 ÷ 2！）</div>
            <p>例：上山速率 3 公里每時、下山速率 6 公里每時，設山路 6 公里 → 總距 12 ÷ (上山 2 時 ＋ 下山 1 時) ＝ ${b('4', '7mm', q)} 公里每時（不是 4.5！）。</p>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">② 六大結構模型（怎樣解題）＋ 圖解</div>
            ${barsSvg}
            <table class="cs-tbl cs-tbl-compact" style="margin-top:1.5mm;">
              <thead><tr><th>題型模型</th><th>核心公式・解題口訣</th><th>關鍵防錯提醒</th></tr></thead>
              <tbody>
                <tr><td><b>和差問題</b></td><td>大數 ＝ ${frac('和 ＋ 差', '2')}　｜　小數 ＝ ${b(frac('和 － 差', '2'), '15mm', q)}</td><td>先畫線段圖把「多出的差」補齊或減掉！</td></tr>
                <tr><td><b>和倍 ・ 差倍</b></td><td>1 倍數 ＝ 和 ÷ (倍數 ＋ 1)　｜　差 ÷ (倍數 － 1)</td><td>先找誰是「1 倍（基準量）」。</td></tr>
                <tr><td><b>雞兔同籠</b></td><td>全假設成雞：多出的腳 ÷ (4 － 2) ＝ ${b('兔數', '10mm', q)}</td><td>全假設為甲，算出來的差除以「兩者單隻腳差」＝ 乙！</td></tr>
                <tr><td><b>年齡問題</b></td><td>兩人<b>年齡${b('差', '7mm', q)}永遠不變</b>；過 n 年兩人都加 n 歲</td><td>倍數會隨時間變小，只有「差」固定！</td></tr>
                <tr><td><b>工程問題</b></td><td>把總工程設為 ${b('1', '7mm', q)}；合作時間 ＝ 1 ÷ (甲效 ＋ 乙效)</td><td>甲 6 天做完，甲每天效率就是 ${frac('1', '6')}。</td></tr>
                <tr><td><b>濃度問題</b></td><td>濃度 ＝ ${frac('溶質（鹽・糖）', '溶液（鹽＋水）')} × 100%</td><td>加水稀釋時「${b('溶質', '10mm', q)}不變」；加鹽時分子分母都要加！</td></tr>
              </tbody>
            </table>
          </div>
          ${starHtml}
        `;
      },
    },

    // P9: 數感判別・位值・概數與平均
    {
      id: 'cs-p9',
      no: 9,
      title: '數感判別・位值・概數與平均',
      subtitle: '兆至千分位・概數三法・乘除大小判別・三大餘數地雷・平均數',
      themeColor: '#0891b2',
      themeTint: '#ecfeff',
      themeBorder: '#67e8f9',
      render: ({ mode, showStars }) => {
        const q = mode === 'quiz';
        const pvSvg = svgPlaceValueChart();
        const mdSvg = svgMulDivScale();

        const starHtml = showStars ? `
          <div class="cs-star-box">
            <div class="cs-box-title">★ 私中・AMC 8 加權平均與目標反推</div>
            <div class="cs-two-col-tight">
              <div>
                <p><b>① 加權平均（不同人數班級合併）：</b>總平均 ＝ ${b('總分和 ÷ 總人數', '24mm', q)}（絕不能把兩班平均直接相加 ÷ 2！）。</p>
              </div>
              <div>
                <p><b>② 目標平均反推：</b>前 4 次平均 85 分，想讓 5 次平均變 88 分 → 第 5 次需 88 × 5 － 85 × 4 ＝ ${b('100', '9mm', q)} 分（或移補法 88 ＋ 3 × 4）。</p>
              </div>
            </div>
          </div>` : '';

        return `
          <div class="cs-card">
            <div class="cs-card-head">① 十進位位值系統總表（四位一節：個節・萬節・億節・兆 ＋ 小數位）</div>
            ${pvSvg}
            <div class="cs-inline-facts">
              <span>相鄰兩位滿 ${b('10', '7mm', q)} 進 1；1 萬 ＝ 10000；1 億 ＝ 10000 萬；1 兆 ＝ ${b('10000', '11mm', q)} 億</span>
              <span>｜</span>
              <span>1 ＝ ${b('10', '7mm', q)} 個 0.1 ＝ 100 個 0.01 ＝ 1000 個 0.001</span>
            </div>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">② 概數三法對照表（近似符號「 ≈ 」・看「指定位數的下一位」）</div>
            <table class="cs-tbl cs-tbl-compact">
              <thead><tr><th>方法</th><th>判斷規則</th><th>常見生活題型</th><th>例：取 23.462 到小數第 1 位</th></tr></thead>
              <tbody>
                <tr><td><b>四捨五入法</b></td><td>下一位 0～4 捨去，5～9 進 1</td><td>一般估算・除法求到第 2 位（要算到第 ${b('3', '7mm', q)} 位）</td><td class="c-center">看第 2 位「6」進位 → ${b('23.5', '11mm', q)}</td></tr>
                <tr><td><b>無條件進入法</b></td><td>只要後面還有非 0 數字一律進 1</td><td>買東西帶錢・派車載人・裝箱至少需幾個</td><td class="c-center">後面有 62 → ${b('23.5', '11mm', q)}</td></tr>
                <tr><td><b>無條件捨去法</b></td><td>指定位後數字全部直接變 0</td><td>商店特價去零頭・定額能買最多幾個</td><td class="c-center">後面全捨去 → ${b('23.4', '11mm', q)}</td></tr>
              </tbody>
            </table>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">③ 分數・小數「乘除大小」秒判圖（段考比較大小必考！）</div>
            ${mdSvg}
          </div>

          <div class="cs-grid-2">
            <div class="cs-trap-box">
              <div class="cs-box-title">⚠️ 必死陷阱：三大「餘數」地雷區</div>
              <ul class="cs-ul">
                <li><b>① 整數消 0 除法：</b>6500 ÷ 400 ＝ 16 … <b>${b('100', '10mm', q)}</b>（消掉幾個 0，餘數就要補回幾個 0，不是餘 1！）。</li>
                <li><b>② 小數除法餘數：</b>餘數的小數點一定要對齊<b>${b('原被除數', '15mm', q)}</b>的小數點位置！</li>
                <li><b>③ 分數除法剩餘量：</b>如 2 公尺繩每 ${frac('3', '5')} 公尺剪一段，可剪 3 段剩「${frac('1', '3')} 段」＝ ${frac('1', '3')} × ${frac('3', '5')} ＝ ${b(frac('1', '5'), '9mm', q)} 公尺！</li>
              </ul>
            </div>

            <div class="cs-card">
              <div class="cs-card-head">④ 平均數核心（N-5-2 ・ R-5-1）</div>
              <ul class="cs-ul">
                <li><b>平均數 ＝</b> ${b('總和 ÷ 個數', '22mm', q)}　｜　<b>總和 ＝</b> 平均 × 個數</li>
                <li><b>移多補少法：</b>把多的移給少的，基準線就是平均數。</li>
                <li><b>奇數個連續整數：</b>平均剛好就是最中間那個數！</li>
                <li><b>範圍鐵律：</b>平均數一定介於「最大值」與「最小值」之間，且會被極端值拉走。</li>
              </ul>
            </div>
          </div>
          ${starHtml}
        `;
      },
    },

    // P10: 統計圖表・圓形圖・計數與機率
    {
      id: 'cs-p10',
      no: 10,
      title: '統計圖表・圓形圖・計數與機率',
      subtitle: '長條折線圓形圖・百分率換圓心角・加乘計數原理・可能性與排列組合',
      themeColor: '#2563eb',
      themeTint: '#eff6ff',
      themeBorder: '#93c5fd',
      render: ({ mode, showStars }) => {
        const q = mode === 'quiz';
        const statsSvg = svgStatsCharts();
        const countSvg = svgCountingTree();

        const pieRows = PIE_ANGLES.map(p => `
          <div class="cs-chip-cell"><b>${p.pct}%</b> → ${[15, 25, 30].includes(p.pct) ? b(p.deg + '°', '9mm', q) : p.deg + '°'}</div>
        `).join('');

        const starHtml = showStars ? `
          <div class="cs-star-box">
            <div class="cs-box-title">★ 私中・AMC 8 排列組合與機率秒殺</div>
            <div class="cs-two-col-tight">
              <div>
                <p><b>① 兩兩配對・握手公式（不計順序）：</b>n 人每兩人握手一次共 ${frac('n × (n － 1)', '2')} 次（例：6 人共 ${b('15', '8mm', q)} 次・10 人共 45 次）。</p>
                <p><b>② 單淘汰賽總場數：</b>n 隊比出 1 冠軍 ＝ 淘汰 ${b('n － 1', '11mm', q)} 隊 → 固定打 (n － 1) 場！</p>
              </div>
              <div>
                <p><b>③ 直線排隊（計順序）：</b>n 人排一列 ＝ n × (n－1) × … × 1（例：4 人排一列 ＝ 4×3×2×1 ＝ ${b('24', '8mm', q)} 種）。</p>
                <p><b>④ 反面思考（至少一個）：</b>機率 ＝ 1 － (全部都沒發生)；事件發生數 ＝ 全部 － 都不合。</p>
              </div>
            </div>
          </div>` : '';

        return `
          <div class="cs-card">
            <div class="cs-card-head">① 三大統計圖對照與圓形圖換算（D-4-1 ・ D-5-1 ・ D-6-1）</div>
            ${statsSvg}
            <div class="cs-inline-facts">
              <span><b>圓心角 ＝</b> 百分率 × ${b('360°', '10mm', q)}（即 部分數量 ÷ 總數量 × 360°）</span>
              <span>｜</span>
              <span><b>百格圓形圖：</b>1 格 ＝ 1% ＝ ${b('3.6°', '9mm', q)}</span>
            </div>
            <div class="cs-grid-7" style="margin-top:1.3mm;">${pieRows}</div>
          </div>

          <div class="cs-card">
            <div class="cs-card-head">② 計數兩大原理（N-6-9 乘法原理 vs 加法原理・格子捷徑）</div>
            ${countSvg}
          </div>

          <div class="cs-grid-2">
            <div class="cs-card">
              <div class="cs-card-head">③ 可能性與機率直覺（D-6-2）</div>
              <ul class="cs-ul">
                <li><b>機率 ＝</b> ${b(frac('有利結果數', '全部可能結果數'), '24mm', q)}（分數或百分率表示）。</li>
                <li><b>範圍鐵律：</b>一定發生 ＝ ${b('1', '6mm', q)}（100%）；不可能發生 ＝ ${b('0', '6mm', q)}；所有機率都在 0～1 之間。</li>
                <li><b>公平遊戲比較：</b>抽中機會比「<b>比例（分數）</b>」，不看誰紅球顆數多（如 10 顆紅球放在 100 顆中只有 10%，不如 3 顆放在 10 顆中的 30%！）。</li>
              </ul>
            </div>

            <div class="cs-trap-box">
              <div class="cs-box-title">⚠️ 必死陷阱區（統計與計數常見錯法）</div>
              <ul class="cs-ul">
                <li><b>折線圖「≈」省略符號：</b>縱軸縮掉一大段！絕對不可看長條或折線高度「看起來兩倍」就說數量是 2 倍，必看<b>刻度數值</b>！</li>
                <li><b>圓形圖總和核對：</b>所有扇形百分率加起來必為 ${b('100%', '10mm', q)}、圓心角總和必為 <b>360°</b>（四捨五入有誤差時常調整最大項目）。</li>
                <li><b>乘法 vs 加法誤用：</b>要「連續完成才算一次」用<b>乘</b>；「擇一就完成」用<b>加</b>！</li>
              </ul>
            </div>
          </div>
          ${starHtml}
        `;
      },
    },
  ];

  global.MATH_CHEATSHEET_DATA = {
    PAGES,
    CONSTANTS,
    CUBE_NETS_11,
    foldCubeNet,
    helpers: { b, frac, mixFrac, sup, escHtml },
  };
})(window);

