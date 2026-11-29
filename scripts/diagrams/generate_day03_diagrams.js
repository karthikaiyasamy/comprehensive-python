const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day03');

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #ffffff;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    padding: 16px;
    color: #24292f;
  }
  .aquascope-card {
    width: 780px;
    border: 2px dashed #cccccc;
    border-radius: 6px;
    background: #ffffff;
    overflow: hidden;
    position: relative;
  }
  .code-panel {
    background: #f6f8fa;
    padding: 14px 18px;
    border-bottom: 1px solid #e1e4e8;
    font-family: "SF Mono", "JetBrains Mono", Menlo, Monaco, Consolas, monospace;
    font-size: 13px;
    line-height: 1.65;
  }
  .code-line { white-space: pre; }
  .code-line .step-pill { margin-left: 6px; vertical-align: 1px; }
  .kw { color: #8250df; font-weight: 600; }
  .fn { color: #0550ae; font-weight: 600; }
  .num { color: #cf222e; }
  .str { color: #116329; }
  .cmt { color: #6e7781; font-style: italic; }
  .step-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 11px;
    font-weight: 700;
    padding: 1px 6px;
    border: 1.5px solid #24292f;
    border-radius: 4px;
    background: #ffffff;
    color: #24292f;
    line-height: 1.2;
  }
  .step-pill.warn { border-color: #cf222e; background: #cf222e; color: #ffffff; }
  .step-pill.ok { border-color: #1a7f37; background: #1a7f37; color: #ffffff; }
  .step-pill.blue { border-color: #0969da; background: #0969da; color: #ffffff; }
  .diagrams-panel {
    padding: 18px;
    display: flex;
    flex-wrap: wrap;
    gap: 22px 28px;
    align-items: flex-start;
    position: relative;
  }
  .step-block {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .step-header { display: flex; align-items: center; gap: 8px; }
  .step-caption { font-size: 12px; font-weight: 600; color: #57606a; }
  .step-caption.warn { color: #cf222e; }
  .step-caption.ok { color: #1a7f37; }
  .step-caption.blue { color: #0969da; }
  .mem-row { display: flex; align-items: flex-start; gap: 36px; position: relative; }
  .mem-zone {
    border: 1.5px dashed #cccccc;
    border-radius: 4px;
    padding: 8px 10px 10px 10px;
    background: #ffffff;
  }
  .zone-title { font-size: 12px; font-weight: 700; color: #24292f; margin-bottom: 6px; }
  .var-table {
    border-collapse: collapse;
    font-family: "SF Mono", Menlo, Consolas, monospace;
    font-size: 12px;
  }
  .var-table td { border: 1px solid #d0d7de; padding: 3px 7px; background: #ffffff; }
  .var-table td.name-cell { background: #f6f8fa; font-weight: 500; }
  .var-table td.slack { background: #f6f8fa; color: #8c959f; font-style: italic; }
  .var-table td.hi-ok { background: #dafbe1; color: #1a7f37; font-weight: 700; }
  .var-table td.hi-warn { background: #ffebe9; color: #cf222e; font-weight: 700; }
  .var-table td.hi-blue { background: #ddf4ff; color: #0969da; font-weight: 700; }
  .dot-cell { text-align: center; width: 24px; font-weight: 700; }
  .heap-obj {
    border: 1px solid #d0d7de;
    border-radius: 4px;
    background: #ffffff;
    font-family: "SF Mono", Menlo, Consolas, monospace;
    font-size: 11.5px;
    overflow: hidden;
  }
  .heap-obj.warn-box { border-color: #cf222e; background: #fff8f8; }
  .heap-obj.ok-box { border-color: #1a7f37; background: #f6fff8; }
  .heap-obj.blue-box { border-color: #0969da; background: #f0f7ff; }
  .heap-hdr {
    background: #f6f8fa;
    border-bottom: 1px solid #d0d7de;
    padding: 2px 7px;
    font-size: 10.5px;
    color: #57606a;
    display: flex;
    justify-content: space-between;
    gap: 10px;
  }
  .refcnt { font-weight: 700; color: #0969da; }
  .refcnt.warn { color: #cf222e; }
  .refcnt.ok { color: #1a7f37; }
  .struct-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 3px 8px;
    border-top: 1px solid #eaeef2;
    font-size: 11px;
  }
  .struct-row:first-child { border-top: none; }
  .arr-cells { display: flex; }
  .arr-cell {
    border: 1px solid #d0d7de;
    padding: 4px 8px;
    font-family: "SF Mono", Menlo, Consolas, monospace;
    font-size: 11.5px;
    text-align: center;
    min-width: 34px;
    background: #ffffff;
    margin-left: -1px;
  }
  .arr-cell:first-child { margin-left: 0; }
  .arr-cell.slack { background: #f6f8fa; color: #8c959f; border-style: dashed; }
  .arr-cell.ok { background: #dafbe1; color: #1a7f37; font-weight: 700; border-color: #1a7f37; z-index: 1; }
  .arr-cell.warn { background: #ffebe9; color: #cf222e; font-weight: 700; border-color: #cf222e; z-index: 1; }
  .arr-cell.blue { background: #ddf4ff; color: #0969da; font-weight: 700; border-color: #0969da; z-index: 1; }
  .tree-node {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 1.5px solid #24292f;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: "SF Mono", Menlo, Consolas, monospace;
    font-size: 12px;
    font-weight: 700;
    position: relative;
  }
  .tree-node.min { border-color: #1a7f37; background: #dafbe1; color: #1a7f37; }
  svg.arrow-layer {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    pointer-events: none;
    overflow: visible;
  }
`;

const ARROW_SCRIPT = `
  document.querySelectorAll('.step-block').forEach(block => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'arrow-layer');
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const makeMarker = (id, color) => {
      const m = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
      m.setAttribute('id', id);
      m.setAttribute('viewBox', '0 0 10 10');
      m.setAttribute('refX', '8');
      m.setAttribute('refY', '5');
      m.setAttribute('markerWidth', '6');
      m.setAttribute('markerHeight', '6');
      m.setAttribute('orient', 'auto-start-reverse');
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', 'M 0 1 L 10 5 L 0 9 z');
      p.setAttribute('fill', color);
      m.appendChild(p);
      return m;
    };
    defs.appendChild(makeMarker('arr-dark', '#24292f'));
    defs.appendChild(makeMarker('arr-red', '#cf222e'));
    defs.appendChild(makeMarker('arr-blue', '#0969da'));
    defs.appendChild(makeMarker('arr-green', '#1a7f37'));
    svg.appendChild(defs);
    block.appendChild(svg);

    const bRect = block.getBoundingClientRect();
    block.querySelectorAll('[data-arrow-to]').forEach(src => {
      const targetId = src.getAttribute('data-arrow-to');
      const dst = document.getElementById(targetId);
      if (!dst) return;
      const sRect = src.getBoundingClientRect();
      const dRect = dst.getBoundingClientRect();

      const fromSide = src.getAttribute('data-from-side') || 'center';
      const x1 = (fromSide === 'bottom' || fromSide === 'top' ? sRect.left + sRect.width / 2 : fromSide === 'right' ? sRect.right : sRect.left + sRect.width / 2) - bRect.left;
      const y1 = (fromSide === 'bottom' ? sRect.bottom : fromSide === 'top' ? sRect.top : sRect.top + sRect.height / 2) - bRect.top;

      const side = src.getAttribute('data-arrow-side') || 'left';
      const x2 = (side === 'left' ? dRect.left : side === 'right' ? dRect.right : dRect.left + dRect.width / 2) - bRect.left;
      const y2 = (side === 'top' ? dRect.top : side === 'bottom' ? dRect.bottom : dRect.top + dRect.height / 2) - bRect.top;

      const style = src.getAttribute('data-arrow-style') || 'dark';
      const color = style === 'red' ? '#cf222e' : style === 'blue' ? '#0969da' : style === 'green' ? '#1a7f37' : '#24292f';
      const marker = style === 'red' ? 'url(#arr-red)' : style === 'blue' ? 'url(#arr-blue)' : style === 'green' ? 'url(#arr-green)' : 'url(#arr-dark)';

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      let d;
      if (src.getAttribute('data-straight') === 'true') {
        d = \`M \${x1} \${y1} L \${x2} \${y2}\`;
      } else if (src.getAttribute('data-curve') === 'dip') {
        d = \`M \${x1} \${y1} C \${x1 + 10} \${y1 + 52}, \${x2 - 60} \${y2 + 28}, \${x2} \${y2}\`;
      } else if (side === 'top' || side === 'bottom') {
        const dy = Math.max(16, Math.abs(y2 - y1) * 0.45);
        d = \`M \${x1} \${y1} C \${x1} \${y1 + dy}, \${x2} \${y2 - dy}, \${x2} \${y2}\`;
      } else {
        const dx = Math.max(22, Math.abs(x2 - x1) * 0.45);
        d = \`M \${x1} \${y1} C \${x1 + dx} \${y1}, \${x2 - dx} \${y2}, \${x2} \${y2}\`;
      }
      path.setAttribute('d', d);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', color);
      path.setAttribute('stroke-width', '1.6');
      if (src.getAttribute('data-nohead') !== 'true') {
        path.setAttribute('marker-end', marker);
      }
      svg.appendChild(path);
    });
  });
`;

const DIAGRAMS = [
  {
    filename: 'day03_01_list_overalloc_memmove.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">nums = [<span class="num">10</span>, <span class="num">20</span>, <span class="num">30</span>]    <span class="step-pill">L1</span> <span class="cmt"># ob_size=3, allocated=4 (1 slack slot)</span></div>
        <div class="code-line">nums.append(<span class="num">40</span>)      <span class="step-pill ok">L2</span> <span class="cmt"># O(1): writes into slack slot, no realloc!</span></div>
        <div class="code-line">nums.insert(<span class="num">0</span>, <span class="num">99</span>)   <span class="step-pill warn">L3</span> <span class="cmt"># O(N): reallocates (cap=8) + memmove shifts ALL!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill">L1</span><span class="step-caption">Initial Over-Allocation (ob_size=3, allocated=4)</span></div>
          <div class="mem-row" style="align-items:center;">
            <div class="heap-obj" style="min-width:175px;">
              <div class="heap-hdr"><span>PyListObject</span><span class="refcnt">cap=4</span></div>
              <div class="struct-row"><span>ob_size: 3</span><span>ob_item <span data-arrow-to="d31-arr1">●</span></span></div>
            </div>
            <div class="arr-cells" id="d31-arr1">
              <div class="arr-cell">ptr→10</div><div class="arr-cell">ptr→20</div><div class="arr-cell">ptr→30</div><div class="arr-cell slack">slack</div>
            </div>
          </div>
        </div>

        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill ok">L2</span><span class="step-caption ok">append(40): O(1) Instant Slot Fill</span></div>
          <div class="mem-row" style="align-items:center;">
            <div class="heap-obj ok-box" style="min-width:175px;">
              <div class="heap-hdr"><span>PyListObject</span><span class="refcnt ok">cap=4</span></div>
              <div class="struct-row"><span>ob_size: 4</span><span>ob_item <span data-arrow-to="d31-arr2" data-arrow-style="green">●</span></span></div>
            </div>
            <div class="arr-cells" id="d31-arr2">
              <div class="arr-cell">ptr→10</div><div class="arr-cell">ptr→20</div><div class="arr-cell">ptr→30</div><div class="arr-cell ok">ptr→40</div>
            </div>
          </div>
        </div>

        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill warn">L3</span><span class="step-caption warn">insert(0, 99): O(N) Realloc (cap=8) + memmove Right Shift</span></div>
          <div class="mem-row" style="align-items:center;">
            <div class="heap-obj warn-box" style="min-width:175px;">
              <div class="heap-hdr"><span>PyListObject</span><span class="refcnt warn">cap=8</span></div>
              <div class="struct-row"><span>ob_size: 5</span><span>ob_item <span data-arrow-to="d31-arr3" data-arrow-style="red">●</span></span></div>
            </div>
            <div class="arr-cells" id="d31-arr3">
              <div class="arr-cell warn">ptr→99</div><div class="arr-cell">→10</div><div class="arr-cell">→20</div><div class="arr-cell">→30</div><div class="arr-cell">→40</div><div class="arr-cell slack">_</div><div class="arr-cell slack">_</div><div class="arr-cell slack">_</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day03_02_list_vs_tuple_layout.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">sample_list = [<span class="num">1</span>, <span class="num">2</span>, <span class="num">3</span>, <span class="num">4</span>]   <span class="step-pill blue">LIST</span>  <span class="cmt"># 2 allocations: header + ob_item buffer</span></div>
        <div class="code-line">sample_tuple = (<span class="num">1</span>, <span class="num">2</span>, <span class="num">3</span>, <span class="num">4</span>)  <span class="step-pill ok">TUPLE</span> <span class="cmt"># 1 contiguous struct, zero slack, free-list cached</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill blue">LIST</span><span class="step-caption blue">Indirect Buffer + Slack</span></div>
          <div class="mem-row" style="gap:24px; align-items:center;">
            <div class="heap-obj blue-box" style="min-width:140px;">
              <div class="heap-hdr"><span>PyListObject</span><span class="refcnt">56B</span></div>
              <div class="struct-row"><span>allocated: 8</span><span>ob_item <span data-arrow-to="d32-lbuf" data-arrow-style="blue">●</span></span></div>
            </div>
            <div class="arr-cells" id="d32-lbuf">
              <div class="arr-cell">1</div><div class="arr-cell">2</div><div class="arr-cell">3</div><div class="arr-cell">4</div><div class="arr-cell slack">_</div><div class="arr-cell slack">_</div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">TUPLE</span><span class="step-caption ok">Single Inline Struct (Zero Buffer)</span></div>
          <div class="heap-obj ok-box" style="min-width:260px;">
            <div class="heap-hdr"><span>PyTupleObject (Compact)</span><span class="refcnt ok">ob_size=4</span></div>
            <div class="arr-cells">
              <div class="arr-cell ok">1</div><div class="arr-cell ok">2</div><div class="arr-cell ok">3</div><div class="arr-cell ok">4</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day03_03_compact_dict_lookup.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">d = {<span class="str">"id"</span>: <span class="num">101</span>, <span class="str">"status"</span>: <span class="str">"OK"</span>, <span class="str">"retries"</span>: <span class="num">3</span>}</div>
        <div class="code-line">val = d[<span class="str">"status"</span>]  <span class="step-pill blue">1. HASH</span> <span class="step-pill">2. INDICES[3]</span> <span class="step-pill ok">3. ENTRIES[1]</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">PEP 468</span><span class="step-caption">Compact Dict: Sparse 1-Byte Indices + Dense Insertion-Ordered Entries</span></div>
          <div class="mem-row" style="gap:34px; align-items:flex-start;">
            <div class="mem-zone">
              <div class="zone-title">dk_indices (Sparse Hash Table, size=8)</div>
              <div class="arr-cells">
                <div class="arr-cell slack">-1</div>
                <div class="arr-cell">0</div>
                <div class="arr-cell slack">-1</div>
                <div class="arr-cell blue" id="d33-idx3">1 <span data-arrow-to="d33-ent1" data-arrow-style="blue" data-from-side="bottom" data-curve="dip">●</span></div>
                <div class="arr-cell slack">-1</div>
                <div class="arr-cell slack">-1</div>
                <div class="arr-cell">2</div>
                <div class="arr-cell slack">-1</div>
              </div>
              <div style="font-size:11px; color:#0969da; font-weight:600; margin-top:6px;">
                hash("status") &amp; 7 == slot [3] → offset 1
              </div>
            </div>

            <div class="heap-obj ok-box" style="min-width:340px;">
              <div class="heap-hdr"><span>dk_entries (Dense, Insertion Order)</span><span class="refcnt ok">O(1)</span></div>
              <table class="var-table" style="width:100%;">
                <tr><td class="name-cell">[0]</td><td>hash: 0x8f2a</td><td>"id" → 101</td></tr>
                <tr id="d33-ent1"><td class="hi-ok">[1]</td><td class="hi-ok">hash: 0x14b3</td><td class="hi-ok">"status" → "OK"</td></tr>
                <tr><td class="name-cell">[2]</td><td>hash: 0x992c</td><td>"retries" → 3</td></tr>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day03_04_deque_vs_list_blocks.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">jobs_list.pop(<span class="num">0</span>)   <span class="step-pill warn">O(N)</span> <span class="cmt"># Must memmove all N-1 pointers left!</span></div>
        <div class="code-line">jobs_deque.popleft()<span class="step-pill ok">O(1)</span> <span class="cmt"># Increments leftindex in 62-item block!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill ok">DEQUE</span><span class="step-caption ok">Doubly-Linked Fixed 62-Element C Blocks (O(1) Both Ends)</span></div>
          <div class="mem-row" style="gap:24px; align-items:center;">
            <div class="heap-obj ok-box" id="d34-b0" style="min-width:190px;">
              <div class="heap-hdr"><span>Block 0 (left)</span><span class="refcnt ok">leftindex++</span></div>
              <div class="arr-cells">
                <div class="arr-cell warn">pop</div><div class="arr-cell ok">t2</div><div class="arr-cell">t3</div><div class="arr-cell">...</div>
              </div>
            </div>
            <span data-arrow-to="d34-b1" data-arrow-style="green" data-from-side="right">●</span>
            <div class="heap-obj" id="d34-b1" style="min-width:170px;">
              <div class="heap-hdr"><span>Block 1 (62 slots)</span><span class="refcnt">O(1)</span></div>
              <div class="arr-cells">
                <div class="arr-cell">t63</div><div class="arr-cell">t64</div><div class="arr-cell">...</div>
              </div>
            </div>
            <span data-arrow-to="d34-b2" data-arrow-style="green" data-from-side="right">●</span>
            <div class="heap-obj ok-box" id="d34-b2" style="min-width:175px;">
              <div class="heap-hdr"><span>Block 2 (right)</span><span class="refcnt ok">rightindex++</span></div>
              <div class="arr-cells">
                <div class="arr-cell">...</div><div class="arr-cell ok">append</div><div class="arr-cell slack">_</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day03_05_listcomp_vs_gen.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">sq_list = [x * x <span class="kw">for</span> x <span class="kw">in</span> range(<span class="num">1_000_000</span>)]  <span class="step-pill warn">O(N) RAM</span> <span class="cmt"># ~8.4 MB upfront!</span></div>
        <div class="code-line">sq_gen  = (x * x <span class="kw">for</span> x <span class="kw">in</span> range(<span class="num">1_000_000</span>))  <span class="step-pill ok">O(1) RAM</span>   <span class="cmt"># ~200 bytes lazy state!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">EAGER</span><span class="step-caption warn">List Comprehension (~8.4 MB)</span></div>
          <div class="heap-obj warn-box" style="min-width:290px;">
            <div class="heap-hdr"><span>PyListObject + 1,000,000 PyLongs</span><span class="refcnt warn">8.4 MB</span></div>
            <div class="arr-cells">
              <div class="arr-cell">0</div><div class="arr-cell">1</div><div class="arr-cell">4</div><div class="arr-cell">9</div><div class="arr-cell">...</div><div class="arr-cell">10¹²</div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">LAZY</span><span class="step-caption ok">Generator Object (~200 Bytes)</span></div>
          <div class="heap-obj ok-box" style="min-width:250px;">
            <div class="heap-hdr"><span>PyGenObject (Suspended Frame)</span><span class="refcnt ok">200 B</span></div>
            <div class="struct-row"><span>gi_frame.x</span><span>2 (next yields 4)</span></div>
            <div class="struct-row"><span>gi_lasti</span><span>bytecode offset</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day03_06_heapq_array_tree.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">heap = [<span class="num">1</span>, <span class="num">3</span>, <span class="num">5</span>, <span class="num">7</span>, <span class="num">8</span>, <span class="num">9</span>]  <span class="step-pill ok">heap[0] == min</span> <span class="cmt"># Parent=(i-1)//2, Children=2i+1, 2i+2</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill ok">MIN-HEAP</span><span class="step-caption">Contiguous Array Stored as Implicit Binary Tree</span></div>
          <div class="mem-row" style="gap:44px; align-items:center;">
            <div>
              <div class="zone-title">Physical Python List (Contiguous RAM)</div>
              <div class="arr-cells">
                <div class="arr-cell ok">1<br/><span style="font-size:9px;">[0]</span></div>
                <div class="arr-cell">3<br/><span style="font-size:9px;">[1]</span></div>
                <div class="arr-cell">5<br/><span style="font-size:9px;">[2]</span></div>
                <div class="arr-cell">7<br/><span style="font-size:9px;">[3]</span></div>
                <div class="arr-cell">8<br/><span style="font-size:9px;">[4]</span></div>
                <div class="arr-cell">9<br/><span style="font-size:9px;">[5]</span></div>
              </div>
              <div style="font-size:11px; color:#57606a; margin-top:8px;">
                Index [0] is ALWAYS smallest → <b>O(1) peek</b><br/>
                Push/Pop sifts along height → <b>O(log N)</b>
              </div>
            </div>

            <div style="position:relative; width:240px; height:145px; border:1.5px dashed #cccccc; border-radius:4px; padding:10px;">
              <div class="tree-node min" id="t-0" style="position:absolute; left:105px; top:10px;" data-arrow-to="t-1" data-from-side="bottom" data-arrow-side="top" data-straight="true" data-nohead="true">1</div>
              <div style="position:absolute; left:105px; top:10px; width:30px; height:30px;" data-arrow-to="t-2" data-from-side="bottom" data-arrow-side="top" data-straight="true" data-nohead="true"></div>

              <div class="tree-node" id="t-1" style="position:absolute; left:48px; top:58px;" data-arrow-to="t-3" data-from-side="bottom" data-arrow-side="top" data-straight="true" data-nohead="true">3</div>
              <div style="position:absolute; left:48px; top:58px; width:30px; height:30px;" data-arrow-to="t-4" data-from-side="bottom" data-arrow-side="top" data-straight="true" data-nohead="true"></div>

              <div class="tree-node" id="t-2" style="position:absolute; left:162px; top:58px;" data-arrow-to="t-5" data-from-side="bottom" data-arrow-side="top" data-straight="true" data-nohead="true">5</div>

              <div class="tree-node" id="t-3" style="position:absolute; left:16px; top:106px;">7</div>
              <div class="tree-node" id="t-4" style="position:absolute; left:80px; top:106px;">8</div>
              <div class="tree-node" id="t-5" style="position:absolute; left:134px; top:106px;">9</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  }
];

renderDiagrams({
  outDir: OUT_DIR,
  diagrams: DIAGRAMS,
  baseCss: BASE_CSS,
  arrowScript: ARROW_SCRIPT,
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
