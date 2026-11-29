const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day01');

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
  .op { color: #24292f; }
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
    gap: 24px 28px;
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
  .frame-name {
    font-family: "SF Mono", Menlo, Consolas, monospace;
    font-size: 12px;
    color: #24292f;
    margin-bottom: 4px;
    font-weight: 600;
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
  .var-table td.dead {
    color: #8c959f;
    background: repeating-linear-gradient(
      -45deg,
      #f6f8fa,
      #f6f8fa 4px,
      #eaeef2 4px,
      #eaeef2 8px
    );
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
    min-width: 135px;
  }
  .heap-obj.warn-box {
    border-color: #cf222e;
    background: #fff8f8;
  }
  .heap-obj.ok-box {
    border-color: #1a7f37;
    background: #f6fff8;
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
  .refcnt {
    font-weight: 700;
    color: #0969da;
  }
  .refcnt.warn { color: #cf222e; }
  .refcnt.zero { color: #8c959f; }
  .heap-body {
    padding: 4px 8px;
    color: #24292f;
    font-weight: 600;
  }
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

// Helper script injected into each page to draw bezier arrows from [data-arrow-to] elements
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
      const color = style === 'gray' ? '#9ea7b3' : style === 'red' ? '#cf222e' : style === 'blue' ? '#0969da' : '#24292f';
      const marker = style === 'gray' ? 'url(#arr-gray)' : style === 'red' ? 'url(#arr-red)' : style === 'blue' ? 'url(#arr-blue)' : 'url(#arr-dark)';

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      let d;
      if (src.getAttribute('data-curve') === 'loop-top') {
        d = \`M \${x1} \${y1} C \${x1 + 95} \${y1 - 5}, \${x2 + 65} \${y2 - 5}, \${x2 + 2} \${y2}\`;
      } else if (src.getAttribute('data-curve') === 'loop-bottom') {
        d = \`M \${x1} \${y1} C \${x1 + 95} \${y1 + 5}, \${x2 + 65} \${y2 + 5}, \${x2 + 2} \${y2}\`;
      } else {
        const dx = Math.max(24, Math.abs(x2 - x1) * 0.45);
        d = \`M \${x1} \${y1} C \${x1 + dx} \${y1}, \${x2 - dx} \${y2}, \${x2} \${y2}\`;
      }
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
    filename: 'day01_01_eval_stack.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">calculate</span>(a: <span class="fn">int</span>, b: <span class="fn">int</span>) -&gt; <span class="fn">int</span>:</div>
        <div class="code-line">    result = a + b * <span class="num">2</span>  <span class="step-pill">L1</span> <span class="step-pill">L2</span> <span class="step-pill">L3</span></div>
        <div class="code-line">    <span class="kw">return</span> result</div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill">L1</span><span class="step-caption">Push a, b, 2</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Eval Stack</div>
              <table class="var-table">
                <tr><td class="name-cell">TOS</td><td class="dot-cell"><span data-arrow-to="d1-h2">●</span></td></tr>
                <tr><td class="name-cell">[1]</td><td class="dot-cell"><span data-arrow-to="d1-hb">●</span></td></tr>
                <tr><td class="name-cell">[0]</td><td class="dot-cell"><span data-arrow-to="d1-ha">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj" id="d1-ha"><div class="heap-hdr"><span>PyLong</span><span class="refcnt">a=3</span></div><div class="heap-body">3</div></div>
              <div class="heap-obj" id="d1-hb"><div class="heap-hdr"><span>PyLong</span><span class="refcnt">b=4</span></div><div class="heap-body">4</div></div>
              <div class="heap-obj" id="d1-h2"><div class="heap-hdr"><span>PyLong</span><span class="refcnt">const</span></div><div class="heap-body">2</div></div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill">L2</span><span class="step-caption">BINARY_OP (*)</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Eval Stack</div>
              <table class="var-table">
                <tr><td class="name-cell">TOS</td><td class="dot-cell"><span data-arrow-to="d1-h8">●</span></td></tr>
                <tr><td class="name-cell">[0]</td><td class="dot-cell"><span data-arrow-to="d1-ha2">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj" id="d1-ha2"><div class="heap-hdr"><span>PyLong</span><span class="refcnt">a=3</span></div><div class="heap-body">3</div></div>
              <div class="heap-obj ok-box" id="d1-h8"><div class="heap-hdr"><span>PyLong</span><span class="refcnt">4 * 2</span></div><div class="heap-body">8</div></div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill">L3</span><span class="step-caption">ADD + STORE_FAST</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">f_locals</div>
              <table class="var-table">
                <tr><td class="name-cell">a</td><td class="dot-cell"><span data-arrow-to="d1-ha3">●</span></td></tr>
                <tr><td class="name-cell">result</td><td class="dot-cell"><span data-arrow-to="d1-h11">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj" id="d1-ha3"><div class="heap-hdr"><span>PyLong</span><span class="refcnt">ref: 1</span></div><div class="heap-body">3</div></div>
              <div class="heap-obj ok-box" id="d1-h11"><div class="heap-hdr"><span>PyLong</span><span class="refcnt">3 + 8</span></div><div class="heap-body">11</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day01_02_names_vs_boxes.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">a = <span class="num">10</span>     <span class="cmt"># Bind name 'a' to PyLong(10)</span></div>
        <div class="code-line">b = a      <span class="step-pill">L1</span>  <span class="cmt"># Alias 'b' to same object (no copy!)</span></div>
        <div class="code-line">b = <span class="num">20</span>     <span class="step-pill">L2</span>  <span class="cmt"># Rebind 'b' to new PyLong(20)</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill">C++</span><span class="step-caption">Typed Memory Boxes (int b = a)</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Stack (C++)</div>
              <table class="var-table">
                <tr><td class="name-cell">a (0x7f01)</td><td>10</td></tr>
                <tr><td class="name-cell">b (0x7f05)</td><td>10 (copied)</td></tr>
              </table>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill">L1</span><span class="step-caption">Python: b = a</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">a</td><td class="dot-cell"><span data-arrow-to="d2-h10">●</span></td></tr>
                <tr><td class="name-cell">b</td><td class="dot-cell"><span data-arrow-to="d2-h10">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj" id="d2-h10">
                <div class="heap-hdr"><span>PyLong @ 0x10a</span><span class="refcnt">refcnt: 2</span></div>
                <div class="heap-body">value: 10</div>
              </div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill">L2</span><span class="step-caption">Python: b = 20</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">a</td><td class="dot-cell"><span data-arrow-to="d2-h10b">●</span></td></tr>
                <tr><td class="name-cell">b</td><td class="dot-cell"><span data-arrow-to="d2-h20">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj" id="d2-h10b">
                <div class="heap-hdr"><span>PyLong @ 0x10a</span><span class="refcnt">refcnt: 1</span></div>
                <div class="heap-body">value: 10</div>
              </div>
              <div class="heap-obj ok-box" id="d2-h20">
                <div class="heap-hdr"><span>PyLong @ 0x12c</span><span class="refcnt">refcnt: 1</span></div>
                <div class="heap-body">value: 20</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day01_03_identity_aliasing.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">list_one = [<span class="num">1</span>, <span class="num">2</span>, <span class="num">3</span>]     <span class="step-pill">L1</span></div>
        <div class="code-line">list_two = [<span class="num">1</span>, <span class="num">2</span>, <span class="num">3</span>]     <span class="step-pill">L2</span>  <span class="cmt"># == is True, 'is' is False</span></div>
        <div class="code-line">list_three = list_one  <span class="step-pill">L3</span>  <span class="cmt"># 'is' is True (same address)</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill">L2</span><span class="step-caption">Distinct Heap Lists (== True, is False)</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">list_one</td><td class="dot-cell"><span data-arrow-to="d3-l1">●</span></td></tr>
                <tr><td class="name-cell">list_two</td><td class="dot-cell"><span data-arrow-to="d3-l2">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj" id="d3-l1">
                <div class="heap-hdr"><span>list @ 0x104a</span><span class="refcnt">ref: 1</span></div>
                <div class="list-cells"><div class="list-cell">1</div><div class="list-cell">2</div><div class="list-cell">3</div></div>
              </div>
              <div class="heap-obj" id="d3-l2">
                <div class="heap-hdr"><span>list @ 0x108c</span><span class="refcnt">ref: 1</span></div>
                <div class="list-cells"><div class="list-cell">1</div><div class="list-cell">2</div><div class="list-cell">3</div></div>
              </div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill">L3</span><span class="step-caption">Aliasing: list_three = list_one (is True)</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">list_one</td><td class="dot-cell"><span data-arrow-to="d3-l1b">●</span></td></tr>
                <tr><td class="name-cell">list_two</td><td class="dot-cell"><span data-arrow-to="d3-l2b">●</span></td></tr>
                <tr><td class="name-cell">list_three</td><td class="dot-cell"><span data-arrow-to="d3-l1b" data-arrow-style="blue">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj ok-box" id="d3-l1b">
                <div class="heap-hdr"><span>list @ 0x104a</span><span class="refcnt">ref: 2</span></div>
                <div class="list-cells"><div class="list-cell">1</div><div class="list-cell">2</div><div class="list-cell">3</div></div>
              </div>
              <div class="heap-obj" id="d3-l2b">
                <div class="heap-hdr"><span>list @ 0x108c</span><span class="refcnt">ref: 1</span></div>
                <div class="list-cells"><div class="list-cell">1</div><div class="list-cell">2</div><div class="list-cell">3</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day01_04_refcount_cycle.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">node_a = Node(<span class="str">"A"</span>); node_b = Node(<span class="str">"B"</span>)</div>
        <div class="code-line">node_a.partner = node_b; node_b.partner = node_a  <span class="step-pill">L1</span></div>
        <div class="code-line"><span class="kw">del</span> node_a; <span class="kw">del</span> node_b                              <span class="step-pill warn">L2</span></div>
        <div class="code-line">gc.collect()                                      <span class="step-pill ok">L3</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill">L1</span><span class="step-caption">Cross-Linked Cycle</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">node_a</td><td class="dot-cell"><span data-arrow-to="d4-na1">●</span></td></tr>
                <tr><td class="name-cell">node_b</td><td class="dot-cell"><span data-arrow-to="d4-nb1">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack" style="gap: 24px;">
              <div class="heap-obj" id="d4-na1">
                <div class="heap-hdr"><span>Node("A")</span><span class="refcnt">ref: 2</span></div>
                <div class="heap-body">partner: <span data-arrow-to="d4-nb1" data-arrow-side="right" data-curve="loop-top" data-arrow-style="blue">●</span></div>
              </div>
              <div class="heap-obj" id="d4-nb1">
                <div class="heap-hdr"><span>Node("B")</span><span class="refcnt">ref: 2</span></div>
                <div class="heap-body">partner: <span data-arrow-to="d4-na1" data-arrow-side="right" data-curve="loop-bottom" data-arrow-style="blue">●</span></div>
              </div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">L2</span><span class="step-caption warn">Orphaned Cycle (refcnt = 1!)</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell dead">node_a</td><td class="dot-cell dead">⦻</td></tr>
                <tr><td class="name-cell dead">node_b</td><td class="dot-cell dead">⦻</td></tr>
              </table>
            </div>
            <div class="heap-stack" style="gap: 24px;">
              <div class="heap-obj warn-box" id="d4-na2">
                <div class="heap-hdr"><span>Node("A")</span><span class="refcnt warn">ref: 1</span></div>
                <div class="heap-body">partner: <span data-arrow-to="d4-nb2" data-arrow-side="right" data-curve="loop-top" data-arrow-style="red">●</span></div>
              </div>
              <div class="heap-obj warn-box" id="d4-nb2">
                <div class="heap-hdr"><span>Node("B")</span><span class="refcnt warn">ref: 1</span></div>
                <div class="heap-body">partner: <span data-arrow-to="d4-na2" data-arrow-side="right" data-curve="loop-bottom" data-arrow-style="red">●</span></div>
              </div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">L3</span><span class="step-caption ok">GC Reclaimed</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Heap</div>
              <div style="font-size: 12px; color: #1a7f37; font-weight: 600; padding: 8px 4px;">
                Cycle detected.<br/>Both nodes freed!
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day01_05_call_stack_weakref.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">cache = weakref.WeakValueDictionary()</div>
        <div class="code-line">item1 = CacheItem(<span class="str">"config_a"</span>)</div>
        <div class="code-line">cache[<span class="str">"a"</span>] = item1  <span class="step-pill">L1</span>  <span class="cmt"># Strong refcnt=1, weakref does NOT increment</span></div>
        <div class="code-line"><span class="kw">del</span> item1           <span class="step-pill ok">L2</span>  <span class="cmt"># refcnt -> 0; CacheItem freed &amp; evicted</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill">L1</span><span class="step-caption">Strong vs Weak Pointer</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">item1 (strong)</td><td class="dot-cell"><span data-arrow-to="d5-obj1">●</span></td></tr>
                <tr><td class="name-cell">cache["a"] (weak)</td><td class="dot-cell"><span data-arrow-to="d5-obj1" data-arrow-style="gray" data-dashed="true">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj" id="d5-obj1">
                <div class="heap-hdr"><span>CacheItem</span><span class="refcnt">refcnt: 1</span></div>
                <div class="heap-body">key: "config_a"</div>
              </div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">L2</span><span class="step-caption ok">del item1 -> Evicted!</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">Frame</div>
              <table class="var-table">
                <tr><td class="name-cell dead">item1</td><td class="dot-cell dead">⦻</td></tr>
                <tr><td class="name-cell">cache</td><td>{} (empty)</td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj ok-box" style="border-style: dashed;">
                <div class="heap-hdr"><span>CacheItem</span><span class="refcnt zero">refcnt: 0</span></div>
                <div class="heap-body" style="color: #8c959f;">Deallocated</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day01_06_pitfalls_aliasing.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">matrix = [[<span class="num">0</span>] * <span class="num">3</span>] * <span class="num">3</span>                <span class="step-pill warn">BUG</span>  <span class="cmt"># 3 aliases to 1 list!</span></div>
        <div class="code-line">matrix[<span class="num">0</span>][<span class="num">0</span>] = <span class="num">99</span>                    <span class="cmt"># Mutates ALL 3 rows!</span></div>
        <div class="code-line">clean = [[<span class="num">0</span>] * <span class="num">3</span> <span class="kw">for</span> _ <span class="kw">in</span> range(<span class="num">3</span>)]  <span class="step-pill ok">FIX</span>  <span class="cmt"># 3 separate heap lists</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">BUG</span><span class="step-caption warn">Shared Row Aliasing</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">matrix (outer list)</div>
              <table class="var-table">
                <tr><td class="name-cell">matrix[0]</td><td class="dot-cell"><span data-arrow-to="d6-shared" data-arrow-style="red">●</span></td></tr>
                <tr><td class="name-cell">matrix[1]</td><td class="dot-cell"><span data-arrow-to="d6-shared" data-arrow-style="red">●</span></td></tr>
                <tr><td class="name-cell">matrix[2]</td><td class="dot-cell"><span data-arrow-to="d6-shared" data-arrow-style="red">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj warn-box" id="d6-shared">
                <div class="heap-hdr"><span>list @ 0x2010</span><span class="refcnt warn">ref: 3</span></div>
                <div class="list-cells"><div class="list-cell" style="color:#cf222e;">99</div><div class="list-cell">0</div><div class="list-cell">0</div></div>
              </div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">FIX</span><span class="step-caption ok">Comprehension (Distinct Lists)</span></div>
          <div class="mem-row">
            <div class="mem-zone">
              <div class="zone-title">clean (outer list)</div>
              <table class="var-table">
                <tr><td class="name-cell">clean[0]</td><td class="dot-cell"><span data-arrow-to="d6-r0">●</span></td></tr>
                <tr><td class="name-cell">clean[1]</td><td class="dot-cell"><span data-arrow-to="d6-r1">●</span></td></tr>
                <tr><td class="name-cell">clean[2]</td><td class="dot-cell"><span data-arrow-to="d6-r2">●</span></td></tr>
              </table>
            </div>
            <div class="heap-stack">
              <div class="heap-obj ok-box" id="d6-r0">
                <div class="heap-hdr"><span>list @ 0x3010</span><span class="refcnt">ref: 1</span></div>
                <div class="list-cells"><div class="list-cell" style="color:#1a7f37;">99</div><div class="list-cell">0</div><div class="list-cell">0</div></div>
              </div>
              <div class="heap-obj" id="d6-r1">
                <div class="heap-hdr"><span>list @ 0x3050</span><span class="refcnt">ref: 1</span></div>
                <div class="list-cells"><div class="list-cell">0</div><div class="list-cell">0</div><div class="list-cell">0</div></div>
              </div>
              <div class="heap-obj" id="d6-r2">
                <div class="heap-hdr"><span>list @ 0x3090</span><span class="refcnt">ref: 1</span></div>
                <div class="list-cells"><div class="list-cell">0</div><div class="list-cell">0</div><div class="list-cell">0</div></div>
              </div>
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
