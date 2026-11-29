const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day02');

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
    font-size: 13.5px;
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
  .step-pill.warn {
    border-color: #cf222e;
    background: #cf222e;
    color: #ffffff;
  }
  .step-pill.ok {
    border-color: #1a7f37;
    background: #1a7f37;
    color: #ffffff;
  }
  .diagrams-panel {
    padding: 18px;
    display: flex;
    flex-wrap: wrap;
    gap: 24px 32px;
    align-items: flex-start;
    position: relative;
  }
  .step-block {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .step-header {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .step-caption {
    font-size: 12px;
    font-weight: 600;
    color: #57606a;
  }
  .step-caption.warn { color: #cf222e; }
  .step-caption.ok { color: #1a7f37; }
  .mem-row {
    display: flex;
    align-items: flex-start;
    gap: 44px;
    position: relative;
  }
  .mem-zone {
    border: 1.5px dashed #cccccc;
    border-radius: 4px;
    padding: 8px 10px 10px 10px;
    background: #ffffff;
    min-width: 110px;
  }
  .zone-title {
    font-size: 12.5px;
    font-weight: 700;
    color: #24292f;
    margin-bottom: 6px;
  }
  .var-table {
    border-collapse: collapse;
    font-family: "SF Mono", Menlo, Consolas, monospace;
    font-size: 12.5px;
  }
  .var-table td {
    border: 1px solid #d0d7de;
    padding: 3px 8px;
    background: #ffffff;
  }
  .var-table td.name-cell {
    background: #f6f8fa;
    color: #24292f;
    font-weight: 500;
  }
  .dot-cell {
    text-align: center;
    width: 24px;
    font-weight: 700;
    position: relative;
  }
  .heap-stack {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .heap-obj {
    border: 1px solid #d0d7de;
    border-radius: 4px;
    background: #ffffff;
    font-family: "SF Mono", Menlo, Consolas, monospace;
    font-size: 11.5px;
    overflow: hidden;
    min-width: 140px;
  }
  .heap-obj.warn-box {
    border-color: #cf222e;
    background: #fff8f8;
  }
  .heap-obj.ok-box {
    border-color: #1a7f37;
    background: #f6fff8;
  }
  .heap-obj.dead-box {
    border-style: dashed;
    border-color: #afb8c1;
    background: #f6f8fa;
    color: #8c959f;
  }
  .heap-hdr {
    background: #f6f8fa;
    border-bottom: 1px solid #d0d7de;
    padding: 2px 7px;
    font-size: 10.5px;
    color: #57606a;
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .refcnt { font-weight: 700; color: #0969da; }
  .refcnt.warn { color: #cf222e; }
  .refcnt.ok { color: #1a7f37; }
  .refcnt.zero { color: #8c959f; }
  .heap-body {
    padding: 4px 8px;
    color: #24292f;
    font-weight: 600;
  }
  .struct-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 3px 8px;
    border-top: 1px solid #eaeef2;
    font-size: 11px;
  }
  .struct-row:first-child { border-top: none; }
  .struct-bytes { color: #6e7781; font-weight: 500; }
  .list-cells {
    display: flex;
    border-top: 1px solid #d0d7de;
  }
  .list-cell {
    flex: 1;
    text-align: center;
    padding: 3px 6px;
    border-right: 1px solid #d0d7de;
    font-weight: 600;
  }
  .list-cell:last-child { border-right: none; }
  svg.arrow-layer {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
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
    defs.appendChild(makeMarker('arr-gray', '#9ea7b3'));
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

      const x1 = sRect.left + sRect.width / 2 - bRect.left;
      const y1 = sRect.top + sRect.height / 2 - bRect.top;
      const side = src.getAttribute('data-arrow-side') || 'left';
      const x2 = (side === 'left' ? dRect.left : side === 'right' ? dRect.right : dRect.left + dRect.width / 2) - bRect.left;
      const y2 = (side === 'top' ? dRect.top : side === 'bottom' ? dRect.bottom : dRect.top + dRect.height / 2) - bRect.top;

      const style = src.getAttribute('data-arrow-style') || 'dark';
      const color = style === 'gray' ? '#9ea7b3' : style === 'red' ? '#cf222e' : style === 'blue' ? '#0969da' : style === 'green' ? '#1a7f37' : '#24292f';
      const marker = style === 'gray' ? 'url(#arr-gray)' : style === 'red' ? 'url(#arr-red)' : style === 'blue' ? 'url(#arr-blue)' : style === 'green' ? 'url(#arr-green)' : 'url(#arr-dark)';

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const dx = Math.max(24, Math.abs(x2 - x1) * 0.45);
      const d = \`M \${x1} \${y1} C \${x1 + dx} \${y1}, \${x2 - dx} \${y2}, \${x2} \${y2}\`;
      path.setAttribute('d', d);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', color);
      path.setAttribute('stroke-width', '1.6');
      if (src.getAttribute('data-dashed') === 'true') {
        path.setAttribute('stroke-dasharray', '4,3');
      }
      path.setAttribute('marker-end', marker);
      svg.appendChild(path);
    });
  });
`;

const DIAGRAMS = [
  {
    filename: 'day02_01_pyobject_layout.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">sys.getsizeof(<span class="num">0</span>)    <span class="cmt"># 28 bytes (PyLongObject)</span>  <span class="step-pill">INT</span></div>
        <div class="code-line">sys.getsizeof(<span class="num">3.14</span>) <span class="cmt"># 24 bytes (PyFloatObject)</span> <span class="step-pill">FLOAT</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill">C</span><span class="step-caption">Raw Stack int (4B)</span></div>
          <div class="heap-obj" style="min-width:130px;">
            <div class="heap-hdr"><span>Stack Slot</span><span class="refcnt">4 bytes</span></div>
            <div class="struct-row"><span>raw int32</span><span class="struct-bytes">0x00000001</span></div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill">INT</span><span class="step-caption">PyLongObject (28 bytes)</span></div>
          <div class="heap-obj" style="min-width:225px;">
            <div class="heap-hdr"><span>PyObject Base (16B) + Payload</span><span class="refcnt">28 bytes</span></div>
            <div class="struct-row"><span>ob_refcnt</span><span class="struct-bytes">8 bytes</span></div>
            <div class="struct-row"><span>ob_type (&amp;PyLong_Type)</span><span class="struct-bytes">8 bytes</span></div>
            <div class="struct-row"><span>ob_size (digit count)</span><span class="struct-bytes">8 bytes</span></div>
            <div class="struct-row"><span>ob_digit[0] (30-bit chunk)</span><span class="struct-bytes">4 bytes</span></div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill">FLOAT</span><span class="step-caption">PyFloatObject (24 bytes)</span></div>
          <div class="heap-obj" style="min-width:215px;">
            <div class="heap-hdr"><span>PyObject Base (16B) + Payload</span><span class="refcnt">24 bytes</span></div>
            <div class="struct-row"><span>ob_refcnt</span><span class="struct-bytes">8 bytes</span></div>
            <div class="struct-row"><span>ob_type (&amp;PyFloat_Type)</span><span class="struct-bytes">8 bytes</span></div>
            <div class="struct-row"><span>ob_fval (IEEE 754 double)</span><span class="struct-bytes">8 bytes</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day02_02_mutability_vs_immutability.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">s = <span class="str">"cat"</span>; s = s + <span class="str">"s"</span>          <span class="step-pill">CASE A</span> <span class="cmt"># Immutable: allocates NEW str</span></div>
        <div class="code-line">nums = [<span class="num">1</span>, <span class="num">2</span>]; nums.append(<span class="num">3</span>) <span class="step-pill ok">CASE B</span> <span class="cmt"># Mutable: modifies IN-PLACE</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill">CASE A</span><span class="step-caption">str Re-allocation</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">s (old)</td><td class="dot-cell"><span data-arrow-to="d22-s1" data-arrow-style="gray" data-dashed="true">●</span></td></tr>
                <tr><td class="name-cell">s (new)</td><td class="dot-cell"><span data-arrow-to="d22-s2" data-arrow-style="blue">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj dead-box" id="d22-s1">
                <div class="heap-hdr"><span>str @ 0x100</span><span class="refcnt zero">ref: 0 (freed)</span></div>
                <div class="heap-body" style="color:#8c959f;">"cat"</div>
              </div>
              <div class="heap-obj ok-box" id="d22-s2">
                <div class="heap-hdr"><span>str @ 0x200</span><span class="refcnt">ref: 1</span></div>
                <div class="heap-body">"cats" (new!)</div>
              </div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">CASE B</span><span class="step-caption ok">list In-Place Mutation</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">nums</td><td class="dot-cell"><span data-arrow-to="d22-l1" data-arrow-style="green">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj ok-box" id="d22-l1">
                <div class="heap-hdr"><span>list @ 0x500 (same!)</span><span class="refcnt ok">in-place</span></div>
                <div class="list-cells"><div class="list-cell">1</div><div class="list-cell">2</div><div class="list-cell" style="color:#1a7f37;">3</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day02_03_shallow_vs_deep_copy.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">original = [[<span class="str">"A"</span>, <span class="str">"B"</span>], [<span class="str">"C"</span>, <span class="str">"D"</span>]]</div>
        <div class="code-line">shallow = copy.copy(original); shallow[<span class="num">0</span>][<span class="num">0</span>] = <span class="str">"X"</span> <span class="step-pill warn">SHALLOW</span> <span class="cmt"># Leaks!</span></div>
        <div class="code-line">deep = copy.deepcopy(original)                    <span class="step-pill ok">DEEP</span>    <span class="cmt"># Isolated!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">SHALLOW</span><span class="step-caption warn">Shares Inner Lists (Bug!)</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Outer Containers</div>
              <table class="var-table">
                <tr><td class="name-cell">original[0]</td><td class="dot-cell"><span data-arrow-to="d23-in0" data-arrow-style="red">●</span></td></tr>
                <tr><td class="name-cell">shallow[0]</td><td class="dot-cell"><span data-arrow-to="d23-in0" data-arrow-style="red">●</span></td></tr>
                <tr><td class="name-cell">original[1]</td><td class="dot-cell"><span data-arrow-to="d23-in1">●</span></td></tr>
                <tr><td class="name-cell">shallow[1]</td><td class="dot-cell"><span data-arrow-to="d23-in1">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj warn-box" id="d23-in0">
                <div class="heap-hdr"><span>list @ 0x111</span><span class="refcnt warn">shared!</span></div>
                <div class="list-cells"><div class="list-cell" style="color:#cf222e;">"X"</div><div class="list-cell">"B"</div></div>
              </div>
              <div class="heap-obj" id="d23-in1">
                <div class="heap-hdr"><span>list @ 0x222</span><span class="refcnt">shared</span></div>
                <div class="list-cells"><div class="list-cell">"C"</div><div class="list-cell">"D"</div></div>
              </div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">DEEP</span><span class="step-caption ok">Full Recursive Isolation</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">deep (0xCCC)</div>
              <table class="var-table">
                <tr><td class="name-cell">deep[0]</td><td class="dot-cell"><span data-arrow-to="d23-d0" data-arrow-style="green">●</span></td></tr>
                <tr><td class="name-cell">deep[1]</td><td class="dot-cell"><span data-arrow-to="d23-d1" data-arrow-style="green">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj ok-box" id="d23-d0">
                <div class="heap-hdr"><span>list @ 0x333</span><span class="refcnt ok">new copy</span></div>
                <div class="list-cells"><div class="list-cell">"A"</div><div class="list-cell">"B"</div></div>
              </div>
              <div class="heap-obj ok-box" id="d23-d1">
                <div class="heap-hdr"><span>list @ 0x444</span><span class="refcnt ok">new copy</span></div>
                <div class="list-cells"><div class="list-cell">"C"</div><div class="list-cell">"D"</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day02_04_tuple_mutable_element.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">mixed_tuple = (<span class="num">42</span>, [<span class="str">"alpha"</span>, <span class="str">"beta"</span>]) <span class="step-pill">L1</span></div>
        <div class="code-line"><span class="cmt"># mixed_tuple[0] = 99</span>               <span class="step-pill warn">L2</span> <span class="cmt"># TypeError: tuple slots are frozen!</span></div>
        <div class="code-line">mixed_tuple[<span class="num">1</span>].append(<span class="str">"gamma"</span>)      <span class="step-pill ok">L3</span> <span class="cmt"># Allowed: inner list mutates!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill">L1..L3</span><span class="step-caption">Tuple Pointers Frozen, Inner List Mutable</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">tuple @ 0x700 (immutable)</div>
              <table class="var-table">
                <tr><td class="name-cell">slot[0] (locked)</td><td class="dot-cell"><span data-arrow-to="d24-int">●</span></td></tr>
                <tr><td class="name-cell">slot[1] (locked)</td><td class="dot-cell"><span data-arrow-to="d24-list" data-arrow-style="green">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj" id="d24-int">
                <div class="heap-hdr"><span>PyLong @ 0x708</span><span class="refcnt">immutable</span></div>
                <div class="heap-body">42</div>
              </div>
              <div class="heap-obj ok-box" id="d24-list">
                <div class="heap-hdr"><span>list @ 0x710</span><span class="refcnt ok">mutated in-place</span></div>
                <div class="list-cells"><div class="list-cell">"alpha"</div><div class="list-cell">"beta"</div><div class="list-cell" style="color:#1a7f37;">"gamma"</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day02_05_iadd_vs_add.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">list_a = [<span class="num">1</span>, <span class="num">2</span>]; alias_a = list_a; list_a += [<span class="num">3</span>]       <span class="step-pill warn">+=</span> <span class="cmt"># Mutates in-place!</span></div>
        <div class="code-line">list_b = [<span class="num">1</span>, <span class="num">2</span>]; alias_b = list_b; list_b = list_b + [<span class="num">3</span>] <span class="step-pill ok">+</span>  <span class="cmt"># Allocates new list!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">+=</span><span class="step-caption warn">__iadd__: alias_a sees [1, 2, 3]</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">list_a</td><td class="dot-cell"><span data-arrow-to="d25-la" data-arrow-style="red">●</span></td></tr>
                <tr><td class="name-cell">alias_a</td><td class="dot-cell"><span data-arrow-to="d25-la" data-arrow-style="red">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj warn-box" id="d25-la">
                <div class="heap-hdr"><span>list @ 0x800</span><span class="refcnt warn">mutated</span></div>
                <div class="list-cells"><div class="list-cell">1</div><div class="list-cell">2</div><div class="list-cell" style="color:#cf222e;">3</div></div>
              </div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">+</span><span class="step-caption ok">__add__: alias_b stays [1, 2]</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">alias_b</td><td class="dot-cell"><span data-arrow-to="d25-lb1">●</span></td></tr>
                <tr><td class="name-cell">list_b</td><td class="dot-cell"><span data-arrow-to="d25-lb2" data-arrow-style="green">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj" id="d25-lb1">
                <div class="heap-hdr"><span>list @ 0x840</span><span class="refcnt">unchanged</span></div>
                <div class="list-cells"><div class="list-cell">1</div><div class="list-cell">2</div></div>
              </div>
              <div class="heap-obj ok-box" id="d25-lb2">
                <div class="heap-hdr"><span>list @ 0x880</span><span class="refcnt ok">new list</span></div>
                <div class="list-cells"><div class="list-cell">1</div><div class="list-cell">2</div><div class="list-cell">3</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day02_06_sys_getsizeof_shallow.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">nums = [<span class="num">1</span>, <span class="num">2</span>, <span class="num">3</span>]</div>
        <div class="code-line">sys.getsizeof(nums)  <span class="step-pill warn">88 B</span>  <span class="cmt"># Shallow: counts ONLY the pointer array!</span></div>
        <div class="code-line">total_size(nums)     <span class="step-pill ok">172 B</span> <span class="cmt"># Recursive: 88B + (3 x 28B PyLongObjects)</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">88 B</span><span class="step-caption">Shallow Container (sys.getsizeof)</span></div>
          <div class="mem-row">
            <div class="mem-zone" style="border-color: #cf222e;">
              <div class="zone-title" style="color: #cf222e;">PyListObject (88 bytes)</div>
              <table class="var-table">
                <tr><td class="name-cell">nums[0]</td><td class="dot-cell"><span data-arrow-to="d26-1">●</span></td></tr>
                <tr><td class="name-cell">nums[1]</td><td class="dot-cell"><span data-arrow-to="d26-2">●</span></td></tr>
                <tr><td class="name-cell">nums[2]</td><td class="dot-cell"><span data-arrow-to="d26-3">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj ok-box" id="d26-1"><div class="heap-hdr"><span>PyLong(1)</span><span class="refcnt ok">28 bytes</span></div></div>
              <div class="heap-obj ok-box" id="d26-2"><div class="heap-hdr"><span>PyLong(2)</span><span class="refcnt ok">28 bytes</span></div></div>
              <div class="heap-obj ok-box" id="d26-3"><div class="heap-hdr"><span>PyLong(3)</span><span class="refcnt ok">28 bytes</span></div></div>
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
