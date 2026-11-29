const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day05');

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
  .step-block { position: relative; display: flex; flex-direction: column; gap: 10px; }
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
  .var-table td.dead {
    color: #8c959f;
    background: repeating-linear-gradient(-45deg, #f6f8fa, #f6f8fa 4px, #eaeef2 4px, #eaeef2 8px);
  }
  .var-table td.hi-ok { background: #dafbe1; color: #1a7f37; font-weight: 700; }
  .var-table td.hi-warn { background: #ffebe9; color: #cf222e; font-weight: 700; }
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
  .arr-cell.warn { background: #ffebe9; color: #cf222e; font-weight: 700; border-color: #cf222e; z-index: 1; }
  .arr-cell.ok { background: #dafbe1; color: #1a7f37; font-weight: 700; border-color: #1a7f37; z-index: 1; }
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

      const x1 = sRect.left + sRect.width / 2 - bRect.left;
      const y1 = sRect.top + sRect.height / 2 - bRect.top;
      const side = src.getAttribute('data-arrow-side') || 'left';
      const x2 = (side === 'left' ? dRect.left : side === 'right' ? dRect.right : dRect.left + dRect.width / 2) - bRect.left;
      const y2 = (side === 'top' ? dRect.top : side === 'bottom' ? dRect.bottom : dRect.top + dRect.height / 2) - bRect.top;

      const style = src.getAttribute('data-arrow-style') || 'dark';
      const color = style === 'red' ? '#cf222e' : style === 'blue' ? '#0969da' : style === 'green' ? '#1a7f37' : '#24292f';
      const marker = style === 'red' ? 'url(#arr-red)' : style === 'blue' ? 'url(#arr-blue)' : style === 'green' ? 'url(#arr-green)' : 'url(#arr-dark)';

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const dx = Math.max(22, Math.abs(x2 - x1) * 0.45);
      const d = \`M \${x1} \${y1} C \${x1 + dx} \${y1}, \${x2 - dx} \${y2}, \${x2} \${y2}\`;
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
    filename: 'day05_01_pyfunctionobject_heap.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">compute</span>(x: <span class="fn">int</span>, scale: <span class="fn">int</span> = <span class="num">2</span>) -&gt; <span class="fn">int</span>:</div>
        <div class="code-line">    <span class="kw">return</span> x * scale   <span class="step-pill blue">HEAP OBJECT</span> <span class="cmt"># Stored as PyFunctionObject in RAM</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">PyFunctionObject</span><span class="step-caption">First-Class Heap Struct (Pointers to Code, Globals, Defaults, Closure)</span></div>
          <div class="mem-row" style="gap:34px; align-items:flex-start;">
            <div class="mem-zone">
              <div class="zone-title">Module Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">compute</td><td class="dot-cell"><span data-arrow-to="d51-fn" data-arrow-style="blue">●</span></td></tr>
              </table>
            </div>
            <div class="heap-obj blue-box" id="d51-fn" style="min-width:210px;">
              <div class="heap-hdr"><span>PyFunctionObject</span><span class="refcnt">heap</span></div>
              <div class="struct-row"><span>__name__</span><span>"compute"</span></div>
              <div class="struct-row"><span>__code__</span><span data-arrow-to="d51-code">●</span></div>
              <div class="struct-row"><span>__defaults__</span><span data-arrow-to="d51-def">●</span></div>
              <div class="struct-row"><span>__closure__</span><span>None</span></div>
            </div>
            <div class="heap-stack">
              <div class="heap-obj" id="d51-code" style="min-width:190px;">
                <div class="heap-hdr"><span>PyCodeObject</span><span class="refcnt">bytecode</span></div>
                <div class="heap-body">LOAD_FAST x, scale ...</div>
              </div>
              <div class="heap-obj" id="d51-def" style="min-width:190px;">
                <div class="heap-hdr"><span>tuple (__defaults__)</span><span class="refcnt">eval once</span></div>
                <div class="heap-body">(2,)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day05_02_call_by_object_sharing.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">test_mutations</span>(lst, scalar):</div>
        <div class="code-line">    lst.append(<span class="num">999</span>)  <span class="step-pill warn">MUTATES</span> <span class="cmt"># Shared list mutated in-place!</span></div>
        <div class="code-line">    scalar = <span class="num">42</span>      <span class="step-pill ok">REBINDS</span> <span class="cmt"># Local name rebound; caller untouched!</span></div>
        <div class="code-line">test_mutations(caller_list, caller_int)</div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill">CALL-BY-OBJECT-SHARING</span><span class="step-caption">Caller &amp; Callee Share Pointers to the Same Heap Objects</span></div>
          <div class="mem-row" style="gap:40px; align-items:center;">
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div class="mem-zone">
                <div class="zone-title">Caller Frame</div>
                <table class="var-table">
                  <tr><td class="name-cell">caller_list</td><td class="dot-cell"><span data-arrow-to="d52-lst" data-arrow-style="red">●</span></td></tr>
                  <tr><td class="name-cell">caller_int</td><td class="dot-cell"><span data-arrow-to="d52-int10">●</span></td></tr>
                </table>
              </div>
              <div class="mem-zone">
                <div class="zone-title">Callee Frame (test_mutations)</div>
                <table class="var-table">
                  <tr><td class="name-cell">lst</td><td class="dot-cell"><span data-arrow-to="d52-lst" data-arrow-style="red">●</span></td></tr>
                  <tr><td class="name-cell">scalar</td><td class="dot-cell"><span data-arrow-to="d52-int42" data-arrow-style="green">●</span></td></tr>
                </table>
              </div>
            </div>

            <div class="heap-stack">
              <div class="heap-obj warn-box" id="d52-lst" style="min-width:210px;">
                <div class="heap-hdr"><span>list @ 0x9000</span><span class="refcnt warn">mutated!</span></div>
                <div class="arr-cells"><div class="arr-cell">1</div><div class="arr-cell">2</div><div class="arr-cell warn">999</div></div>
              </div>
              <div class="heap-obj" id="d52-int10" style="min-width:210px;">
                <div class="heap-hdr"><span>PyLong (caller_int)</span><span class="refcnt">unchanged</span></div>
                <div class="heap-body">10</div>
              </div>
              <div class="heap-obj ok-box" id="d52-int42" style="min-width:210px;">
                <div class="heap-hdr"><span>PyLong (rebound scalar)</span><span class="refcnt ok">local only</span></div>
                <div class="heap-body">42</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day05_03_mutable_default_trap.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">append_event</span>(ev, registry=[]):  <span class="step-pill warn">BUG</span> <span class="cmt"># [] allocated ONCE at def time!</span></div>
        <div class="code-line"><span class="kw">def</span> <span class="fn">append_safe</span>(ev, reg=<span class="kw">None</span>):    <span class="step-pill ok">FIX</span> <span class="cmt"># Allocates fresh [] per call</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">BUG</span><span class="step-caption warn">Shared __defaults__ List Across Calls</span></div>
          <div class="mem-row" style="gap:26px; align-items:center;">
            <div class="mem-zone">
              <div class="zone-title">PyFunctionObject</div>
              <table class="var-table">
                <tr><td class="name-cell">__defaults__[0]</td><td class="dot-cell"><span data-arrow-to="d53-bad" data-arrow-style="red">●</span></td></tr>
              </table>
            </div>
            <div class="heap-obj warn-box" id="d53-bad" style="min-width:170px;">
              <div class="heap-hdr"><span>list @ 0xA00</span><span class="refcnt warn">leaked!</span></div>
              <div class="arr-cells"><div class="arr-cell warn">"LOGIN"</div><div class="arr-cell warn">"LOGOUT"</div></div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">FIX</span><span class="step-caption ok">None Sentinel + Per-Call List</span></div>
          <div class="mem-zone" style="border-color:#1a7f37;">
            <div class="zone-title">append_safe</div>
            <table class="var-table">
              <tr><td class="name-cell">__defaults__</td><td class="hi-ok">(None,)</td></tr>
              <tr><td class="name-cell">Call 1 frame</td><td>["LOGIN"] (fresh)</td></tr>
              <tr><td class="name-cell">Call 2 frame</td><td>["LOGOUT"] (fresh)</td></tr>
            </table>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day05_04_closure_cell_survival.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">make_multiplier</span>(factor: <span class="fn">int</span>):     <span class="step-pill">L1</span> <span class="cmt"># factor=2 wrapped in PyCellObject</span></div>
        <div class="code-line">    <span class="kw">def</span> <span class="fn">multiply</span>(val): <span class="kw">return</span> val * factor</div>
        <div class="code-line">    <span class="kw">return</span> multiply</div>
        <div class="code-line">doubler = make_multiplier(<span class="num">2</span>)          <span class="step-pill ok">L2</span> <span class="cmt"># Outer frame gone, Cell survives!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill">L1</span><span class="step-caption">During make_multiplier(2)</span></div>
          <div class="mem-row" style="gap:24px; align-items:center;">
            <div class="mem-zone">
              <div class="zone-title">make_multiplier Frame</div>
              <table class="var-table">
                <tr><td class="name-cell">factor</td><td class="dot-cell"><span data-arrow-to="d54-c1">●</span></td></tr>
              </table>
            </div>
            <div class="heap-obj" id="d54-c1" style="min-width:130px;">
              <div class="heap-hdr"><span>PyCell @ 0x5000</span><span class="refcnt">ref: 2</span></div>
              <div class="heap-body">ob_ref → 2</div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">L2</span><span class="step-caption ok">After Return (Frame Collapsed)</span></div>
          <div class="mem-row" style="gap:24px; align-items:center;">
            <div style="display:flex; flex-direction:column; gap:8px;">
              <div class="mem-zone">
                <div class="zone-title">make_multiplier</div>
                <table class="var-table"><tr><td class="name-cell dead">factor</td><td class="dot-cell dead">⦻</td></tr></table>
              </div>
              <div class="mem-zone" style="border-color:#1a7f37;">
                <div class="zone-title">doubler.__closure__</div>
                <table class="var-table"><tr><td class="name-cell">slot[0]</td><td class="dot-cell"><span data-arrow-to="d54-c2" data-arrow-style="green">●</span></td></tr></table>
              </div>
            </div>
            <div class="heap-obj ok-box" id="d54-c2" style="min-width:130px;">
              <div class="heap-hdr"><span>PyCell @ 0x5000</span><span class="refcnt ok">alive!</span></div>
              <div class="heap-body">ob_ref → 2</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day05_05_decorator_stacking_wrapping.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">@decorator_one    <span class="step-pill blue">OUTER</span></div>
        <div class="code-line">@decorator_two    <span class="step-pill">INNER</span></div>
        <div class="code-line"><span class="kw">def</span> <span class="fn">target</span>(): ... <span class="step-pill ok">EQUIV</span> <span class="cmt"># target = decorator_one(decorator_two(target))</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:24px; align-items:center;">
            <div style="flex:1;">
              <div class="step-header" style="margin-bottom:8px;"><span class="step-pill">1. WRAP ORDER</span><span class="step-caption">Bottom-Up at Definition</span></div>
              <div style="display:flex; align-items:center; gap:6px;">
                <div class="flow-node">target</div><span>→</span>
                <div class="flow-node">dec_two(target)</div><span>→</span>
                <div class="flow-node blue">dec_one(...)</div>
              </div>
            </div>
            <div style="flex:1;">
              <div class="step-header" style="margin-bottom:8px;"><span class="step-pill ok">2. CALL ORDER</span><span class="step-caption ok">Top-Down Execution Onion</span></div>
              <div style="display:flex; align-items:center; gap:6px;">
                <div class="flow-node blue">wrapper_1</div><span>→</span>
                <div class="flow-node">wrapper_2</div><span>→</span>
                <div class="flow-node ok">target()</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day05_06_cache_vs_cached_property.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">@functools.cache <span class="kw">def</span> <span class="fn">fibonacci</span>(n): ...             <span class="step-pill blue">FUNC CACHE</span></div>
        <div class="code-line">@functools.cached_property <span class="kw">def</span> <span class="fn">gc_content</span>(self): <span class="step-pill ok">INSTANCE __dict__</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill blue">@functools.cache</span><span class="step-caption">Shared Across All Calls</span></div>
          <div class="heap-obj blue-box" style="min-width:250px;">
            <div class="heap-hdr"><span>fibonacci (PyFunctionObject)</span><span class="refcnt">global</span></div>
            <div class="struct-row"><span>cache[(10,)]</span><span>55</span></div>
            <div class="struct-row"><span>cache[(50,)]</span><span>12586269025</span></div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">@cached_property</span><span class="step-caption ok">Per-Instance __dict__</span></div>
          <div class="heap-obj ok-box" style="min-width:260px;">
            <div class="heap-hdr"><span>read.__dict__ (GenomicRead)</span><span class="refcnt ok">per-object</span></div>
            <div class="struct-row"><span>"sequence"</span><span>"AGCTGCATGC"</span></div>
            <div class="struct-row"><span style="color:#1a7f37;font-weight:700;">"gc_content"</span><span style="color:#1a7f37;font-weight:700;">0.6 (cached!)</span></div>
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
