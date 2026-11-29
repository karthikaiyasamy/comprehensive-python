const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day04');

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
  .var-table td { border: 1px solid #d0d7de; padding: 3px 8px; background: #ffffff; }
  .var-table td.name-cell { background: #f6f8fa; font-weight: 500; }
  .var-table td.hi-ok { background: #dafbe1; color: #1a7f37; font-weight: 700; }
  .var-table td.hi-warn { background: #ffebe9; color: #cf222e; font-weight: 700; }
  .var-table td.hi-blue { background: #ddf4ff; color: #0969da; font-weight: 700; }
  .dot-cell { text-align: center; width: 24px; font-weight: 700; }
  .heap-stack { display: flex; flex-direction: column; gap: 10px; }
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
  .heap-body { padding: 5px 8px; font-weight: 600; }
  .scope-box {
    border: 1.5px solid #d0d7de;
    border-radius: 6px;
    padding: 8px 10px;
    background: #ffffff;
  }
  .flow-node {
    border: 1.5px solid #d0d7de;
    border-radius: 5px;
    padding: 6px 10px;
    font-family: "SF Mono", Menlo, Consolas, monospace;
    font-size: 11.5px;
    font-weight: 600;
    background: #ffffff;
    text-align: center;
  }
  .flow-node.ok { border-color: #1a7f37; background: #dafbe1; color: #1a7f37; }
  .flow-node.warn { border-color: #cf222e; background: #ffebe9; color: #cf222e; }
  .flow-node.blue { border-color: #0969da; background: #ddf4ff; color: #0969da; }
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
      const x1 = (fromSide === 'right' ? sRect.right : fromSide === 'bottom' ? sRect.left + sRect.width / 2 : sRect.left + sRect.width / 2) - bRect.left;
      const y1 = (fromSide === 'bottom' ? sRect.bottom : sRect.top + sRect.height / 2) - bRect.top;

      const side = src.getAttribute('data-arrow-side') || 'left';
      const x2 = (side === 'left' ? dRect.left : side === 'right' ? dRect.right : dRect.left + dRect.width / 2) - bRect.left;
      const y2 = (side === 'top' ? dRect.top : side === 'bottom' ? dRect.bottom : dRect.top + dRect.height / 2) - bRect.top;

      const style = src.getAttribute('data-arrow-style') || 'dark';
      const color = style === 'red' ? '#cf222e' : style === 'blue' ? '#0969da' : style === 'green' ? '#1a7f37' : '#24292f';
      const marker = style === 'red' ? 'url(#arr-red)' : style === 'blue' ? 'url(#arr-blue)' : style === 'green' ? 'url(#arr-green)' : 'url(#arr-dark)';

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const dx = Math.max(22, Math.abs(x2 - x1) * 0.45);
      const d = (side === 'top')
        ? \`M \${x1} \${y1} L \${x2} \${y2}\`
        : \`M \${x1} \${y1} C \${x1 + dx} \${y1}, \${x2 - dx} \${y2}, \${x2} \${y2}\`;
      path.setAttribute('d', d);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', color);
      path.setAttribute('stroke-width', '1.6');
      path.setAttribute('marker-end', marker);
      svg.appendChild(path);
    });
  });
`;

const DIAGRAMS = [
  {
    filename: 'day04_01_legb_scope_chain.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">g_val = <span class="num">100</span>              <span class="cmt"># Global (G)</span></div>
        <div class="code-line"><span class="kw">def</span> <span class="fn">outer</span>():</div>
        <div class="code-line">    e_val = <span class="num">50</span>           <span class="cmt"># Enclosing (E)</span></div>
        <div class="code-line">    <span class="kw">def</span> <span class="fn">inner</span>():</div>
        <div class="code-line">        <span class="kw">if</span> <span class="kw">True</span>: l_val = <span class="num">1</span>  <span class="cmt"># 'if' has NO block scope -> lives in inner() Local (L)!</span></div>
        <div class="code-line">        <span class="kw">return</span> len([l_val, e_val, g_val])  <span class="step-pill blue">L → E → G → B</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">LEGB</span><span class="step-caption">CPython Namespace Search Order (Stops at First Hit)</span></div>
          <div style="display:flex; gap:14px; align-items:stretch;">
            <div class="scope-box" style="flex:1; border-color:#1a7f37; background:#f6fff8;">
              <div class="zone-title" style="color:#1a7f37;">1. Local (L)</div>
              <div style="font-family:monospace; font-size:11.5px;">inner() frame:<br/><b>l_val</b> = 1</div>
            </div>
            <div style="align-self:center; font-weight:700;">→</div>
            <div class="scope-box" style="flex:1; border-color:#0969da; background:#f0f7ff;">
              <div class="zone-title" style="color:#0969da;">2. Enclosing (E)</div>
              <div style="font-family:monospace; font-size:11.5px;">outer() frame:<br/><b>e_val</b> = 50</div>
            </div>
            <div style="align-self:center; font-weight:700;">→</div>
            <div class="scope-box" style="flex:1; border-color:#8250df; background:#fbf8ff;">
              <div class="zone-title" style="color:#8250df;">3. Global (G)</div>
              <div style="font-family:monospace; font-size:11.5px;">module dict:<br/><b>g_val</b> = 100</div>
            </div>
            <div style="align-self:center; font-weight:700;">→</div>
            <div class="scope-box" style="flex:1;">
              <div class="zone-title">4. Built-in (B)</div>
              <div style="font-family:monospace; font-size:11.5px;">builtins:<br/><b>len</b>, int, ...</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day04_02_unboundlocal_nonlocal_cell.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">counter = <span class="num">0</span></div>
        <div class="code-line"><span class="kw">def</span> <span class="fn">bad</span>(): counter += <span class="num">1</span>   <span class="step-pill warn">ERROR</span> <span class="cmt"># Compile-time marks 'counter' local -> UnboundLocalError!</span></div>
        <div class="code-line"><span class="kw">def</span> <span class="fn">make_acc</span>(): total = <span class="num">10</span>; <span class="kw">def</span> <span class="fn">acc</span>(d): <span class="kw">nonlocal</span> total; total += d <span class="step-pill ok">CELL</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">ERROR</span><span class="step-caption warn">bad(): Local Slot Uninitialized</span></div>
          <div class="mem-zone" style="border-color:#cf222e;">
            <div class="zone-title">bad() f_locals</div>
            <table class="var-table">
              <tr><td class="name-cell">counter</td><td class="hi-warn">&lt;NULL&gt; (LOAD_FAST!)</td></tr>
            </table>
            <div style="font-size:11px; color:#cf222e; font-weight:600; margin-top:6px;">
              Reads local slot before assignment!
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">CELL</span><span class="step-caption ok">nonlocal: Shared PyCellObject</span></div>
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div class="mem-zone">
              <div class="zone-title">Frames</div>
              <table class="var-table">
                <tr><td class="name-cell">make_acc.total</td><td class="dot-cell"><span data-arrow-to="d42-cell" data-arrow-style="green">●</span></td></tr>
                <tr><td class="name-cell">acc.total</td><td class="dot-cell"><span data-arrow-to="d42-cell" data-arrow-style="green">●</span></td></tr>
              </table>
            </div>
            <div class="heap-obj ok-box" id="d42-cell" style="min-width:170px;">
              <div class="heap-hdr"><span>PyCellObject @ 0x900</span><span class="refcnt ok">shared</span></div>
              <div class="heap-body">ob_ref → PyLong(15)</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day04_03_comprehension_bytecode.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">for</span> x <span class="kw">in</span> range(<span class="num">100</span>): res.append(x*<span class="num">2</span>) <span class="step-pill warn">LOOP</span> <span class="cmt"># Resolves getattr(res, 'append') 100x!</span></div>
        <div class="code-line">[x*<span class="num">2</span> <span class="kw">for</span> x <span class="kw">in</span> range(<span class="num">100</span>)]           <span class="step-pill ok">COMP</span> <span class="cmt"># Uses direct C opcode LIST_APPEND!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="flex:1;">
          <div class="step-header"><span class="step-pill warn">LOOP</span><span class="step-caption warn">Method Lookup Every Iteration</span></div>
          <div class="heap-obj warn-box">
            <div class="heap-hdr"><span>CPython Bytecode (Per Item)</span><span class="refcnt warn">Slow</span></div>
            <div class="heap-body" style="font-size:11px; line-height:1.6;">
              1. LOAD_FAST res<br/>
              2. LOAD_ATTR "append" <span style="color:#cf222e;">(dict lookup!)</span><br/>
              3. CALL 1<br/>
              4. POP_TOP
            </div>
          </div>
        </div>

        <div class="step-block" style="flex:1;">
          <div class="step-header"><span class="step-pill ok">COMP</span><span class="step-caption ok">Direct C-Level LIST_APPEND</span></div>
          <div class="heap-obj ok-box">
            <div class="heap-hdr"><span>CPython Bytecode (Per Item)</span><span class="refcnt ok">Fast</span></div>
            <div class="heap-body" style="font-size:11px; line-height:1.6;">
              1. Evaluate x * 2<br/>
              2. <span style="color:#1a7f37;">LIST_APPEND</span> <span style="color:#1a7f37;">(direct PyList_Append!)</span><br/>
              <span style="color:#6e7781;">Zero attribute lookups</span>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day04_04_late_binding_closure_bug.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">bad_cbs   = [<span class="kw">lambda</span>: i <span class="kw">for</span> i <span class="kw">in</span> range(<span class="num">3</span>)]       <span class="step-pill warn">BUG</span> <span class="cmt"># All 3 share 1 cell -> [2, 2, 2]!</span></div>
        <div class="code-line">fixed_cbs = [<span class="kw">lambda</span> v=i: v <span class="kw">for</span> i <span class="kw">in</span> range(<span class="num">3</span>)]   <span class="step-pill ok">FIX</span> <span class="cmt"># __defaults__ freezes [0, 1, 2]!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">BUG</span><span class="step-caption warn">Late Binding: Shared Loop Cell</span></div>
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div class="mem-zone">
              <div class="zone-title">bad_cbs (__closure__)</div>
              <table class="var-table">
                <tr><td class="name-cell">cb[0]</td><td class="dot-cell"><span data-arrow-to="d44-cell" data-arrow-style="red">●</span></td></tr>
                <tr><td class="name-cell">cb[1]</td><td class="dot-cell"><span data-arrow-to="d44-cell" data-arrow-style="red">●</span></td></tr>
                <tr><td class="name-cell">cb[2]</td><td class="dot-cell"><span data-arrow-to="d44-cell" data-arrow-style="red">●</span></td></tr>
              </table>
            </div>
            <div class="heap-obj warn-box" id="d44-cell" style="min-width:155px;">
              <div class="heap-hdr"><span>PyCell(i)</span><span class="refcnt warn">end of loop</span></div>
              <div class="heap-body" style="color:#cf222e;">i == 2 (all read 2!)</div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">FIX</span><span class="step-caption ok">Early Binding via __defaults__</span></div>
          <div class="mem-zone" style="border-color:#1a7f37;">
            <div class="zone-title">fixed_cbs (__defaults__)</div>
            <table class="var-table">
              <tr><td class="name-cell">cb[0].__defaults__</td><td class="hi-ok">(0,)</td></tr>
              <tr><td class="name-cell">cb[1].__defaults__</td><td class="hi-ok">(1,)</td></tr>
              <tr><td class="name-cell">cb[2].__defaults__</td><td class="hi-ok">(2,)</td></tr>
            </table>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day04_05_try_except_else_finally.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">try</span>: raw = f.read()        <span class="step-pill blue">ZERO-COST (3.11+)</span></div>
        <div class="code-line"><span class="kw">except</span> FileNotFoundError:  <span class="step-pill warn">ERROR PATH</span></div>
        <div class="code-line"><span class="kw">else</span>: parse_json(raw)      <span class="step-pill ok">SUCCESS ONLY</span> <span class="cmt"># Not caught by except!</span></div>
        <div class="code-line"><span class="kw">finally</span>: audit_log()       <span class="step-pill">ALWAYS RUNS</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:20px; align-items:center;">
            <div style="flex:1; display:flex; flex-direction:column; gap:8px;">
              <div class="step-header"><span class="step-pill ok">NO EXCEPTION</span><span class="step-caption ok">Success Path</span></div>
              <div style="display:flex; align-items:center; gap:8px;">
                <div class="flow-node blue">try</div><span>→</span>
                <div class="flow-node ok">else</div><span>→</span>
                <div class="flow-node">finally</div>
              </div>
            </div>

            <div style="flex:1; display:flex; flex-direction:column; gap:8px;">
              <div class="step-header"><span class="step-pill warn">EXCEPTION RAISED</span><span class="step-caption warn">Static Table Jump</span></div>
              <div style="display:flex; align-items:center; gap:8px;">
                <div class="flow-node warn">try (raises)</div><span>→</span>
                <div class="flow-node warn">except</div><span>→</span>
                <div class="flow-node">finally</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day04_06_dispatch_table_vs_elif.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">if</span> cmd == <span class="str">"start"</span>: ... <span class="kw">elif</span> cmd == <span class="str">"stop"</span>: ...  <span class="step-pill warn">O(N)</span> <span class="cmt"># Sequential scan</span></div>
        <div class="code-line">HANDLERS.get(cmd)()                           <span class="step-pill ok">O(1)</span> <span class="cmt"># Direct hash jump!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">O(N)</span><span class="step-caption warn">if/elif Chain</span></div>
          <div class="mem-zone">
            <div style="font-family:monospace; font-size:11.5px; line-height:1.6;">
              cmd == "start"?  ❌<br/>
              cmd == "stop"?   ❌<br/>
              cmd == "status"? ❌<br/>
              cmd == "reset"?  ✅ (4 checks)
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">O(1)</span><span class="step-caption ok">Dict Dispatch Table</span></div>
          <div class="mem-row" style="gap:28px; align-items:center;">
            <div class="mem-zone" style="border-color:#1a7f37;">
              <div class="zone-title">HANDLERS dict</div>
              <table class="var-table">
                <tr><td class="name-cell">"start"</td><td class="dot-cell">●</td></tr>
                <tr><td class="hi-ok">"reset"</td><td class="dot-cell"><span data-arrow-to="d46-fn" data-arrow-style="green">●</span></td></tr>
              </table>
            </div>
            <div class="heap-obj ok-box" id="d46-fn" style="min-width:160px;">
              <div class="heap-hdr"><span>PyFunctionObject</span><span class="refcnt ok">1 hash</span></div>
              <div class="heap-body">fn_reset()</div>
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
