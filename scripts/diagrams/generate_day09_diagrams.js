const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day09');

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
    filename: 'day09_01_gradual_typing_erasure.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">add</span>(a: <span class="fn">int</span>, b: <span class="fn">int</span>) -&gt; <span class="fn">int</span>: <span class="kw">return</span> a + b</div>
        <div class="code-line">add(<span class="str">"x"</span>, <span class="str">"y"</span>)  <span class="step-pill ok">MYPY: BLOCKED</span> <span class="step-pill warn">CPYTHON: RETURNS "xy"!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:20px; align-items:stretch;">
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>Static Analyzer (Mypy / Pyright)</span><span class="refcnt ok">Pre-Run</span></div>
              <div class="struct-row"><span>Reads AST hints</span><span>a: int, b: int</span></div>
              <div class="struct-row"><span style="color:#1a7f37;font-weight:700;">add("x", "y")</span><span style="color:#1a7f37;font-weight:700;">Caught before run!</span></div>
            </div>
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>CPython VM (Runtime)</span><span class="refcnt warn">Type Erasure</span></div>
              <div class="struct-row"><span>__annotations__</span><span>stored as metadata</span></div>
              <div class="struct-row"><span style="color:#cf222e;font-weight:700;">Bytecode</span><span style="color:#cf222e;font-weight:700;">Ignores hints → "xy"</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day09_02_any_vs_object_narrowing.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">unsafe</span>(v: Any):    v.strip()  <span class="step-pill warn">NO TYPE CHECK</span> <span class="cmt"># Crashes at runtime if v=42!</span></div>
        <div class="code-line"><span class="kw">def</span> <span class="fn">safe</span>(v: <span class="fn">object</span>): <span class="kw">if</span> isinstance(v, <span class="fn">str</span>): v.strip() <span class="step-pill ok">NARROWED</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>v: Any (Escape Hatch)</span><span class="refcnt warn">0 safety</span></div>
              <div class="struct-row"><span>Mypy check</span><span style="color:#cf222e;">Disabled!</span></div>
              <div class="struct-row"><span>v = 42 → v.strip()</span><span>AttributeError!</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>v: object (Safe Top Type)</span><span class="refcnt ok">100% safe</span></div>
              <div class="struct-row"><span>Before isinstance</span><span>v.strip() blocked</span></div>
              <div class="struct-row"><span>Inside isinstance</span><span style="color:#1a7f37;font-weight:700;">Narrowed to str!</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day09_03_newtype_zero_overhead.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">PatientId = NewType(<span class="str">"PatientId"</span>, <span class="fn">str</span>); SampleId = NewType(<span class="str">"SampleId"</span>, <span class="fn">str</span>)</div>
        <div class="code-line">p = PatientId(<span class="str">"P9"</span>); s = SampleId(<span class="str">"S1"</span>) <span class="step-pill ok">0 EXTRA BYTES</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div class="heap-obj blue-box" style="flex:1;">
              <div class="heap-hdr"><span>Static View (Mypy)</span><span class="refcnt">Distinct Types</span></div>
              <div class="struct-row"><span>p</span><span>PatientId (not SampleId)</span></div>
              <div class="struct-row"><span style="color:#cf222e;">register(s, p)</span><span style="color:#cf222e;font-weight:700;">Compile Error!</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>Runtime Heap (CPython)</span><span class="refcnt ok">Zero Overhead</span></div>
              <div class="struct-row"><span>PatientId("P9")</span><span>plain str "P9"</span></div>
              <div class="struct-row"><span>type(p) is str</span><span style="color:#1a7f37;font-weight:700;">True (no wrapper!)</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day09_04_exception_chaining_cause.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">raise</span> IngestionError(<span class="str">"Load failed"</span>) <span class="kw">from</span> err   <span class="step-pill ok">PRESERVES __cause__</span></div>
        <div class="code-line"><span class="kw">raise</span> PermissionError(<span class="str">"Denied"</span>) <span class="kw">from</span> <span class="kw">None</span>     <span class="step-pill blue">SUPPRESSES TRACE</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">from err</span><span class="step-caption ok">Causal Chain Intact</span></div>
          <div class="mem-row" style="gap:24px; align-items:center;">
            <div class="heap-obj ok-box" style="min-width:165px;">
              <div class="heap-hdr"><span>IngestionError</span><span class="refcnt ok">domain</span></div>
              <div class="struct-row"><span>__cause__</span><span data-arrow-to="d94-orig" data-arrow-style="green">●</span></div>
            </div>
            <div class="heap-obj" id="d94-orig" style="min-width:155px;">
              <div class="heap-hdr"><span>FileNotFoundError</span><span class="refcnt">root</span></div>
              <div class="struct-row"><span>"missing.tsv"</span><span>preserved</span></div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill blue">from None</span><span class="step-caption">Sanitized Boundary</span></div>
          <div class="heap-obj blue-box" style="min-width:215px;">
            <div class="heap-hdr"><span>PermissionError</span><span class="refcnt">clean</span></div>
            <div class="struct-row"><span>__cause__</span><span>None</span></div>
            <div class="struct-row"><span>__suppress_context__</span><span>True</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day09_05_paramspec_signature_threading.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">P = ParamSpec(<span class="str">"P"</span>); R = TypeVar(<span class="str">"R"</span>)</div>
        <div class="code-line"><span class="kw">def</span> <span class="fn">audit</span>(fn: Callable[P, R]) -&gt; Callable[P, R]:  <span class="step-pill ok">THREADS SIGNATURE</span></div>
        <div class="code-line">    <span class="kw">def</span> <span class="fn">wrapper</span>(*args: P.args, **kwargs: P.kwargs) -&gt; R: ...</div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>Without ParamSpec</span><span class="refcnt warn">Erased</span></div>
              <div class="struct-row"><span>Decorated type</span><span>(*Any, **Any) → R</span></div>
              <div class="struct-row"><span>Bad kwarg typo</span><span style="color:#cf222e;">Missed by Mypy!</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>With ParamSpec[P, R]</span><span class="refcnt ok">Preserved</span></div>
              <div class="struct-row"><span>Decorated type</span><span>(sample_id: str, depth=30, *, qc_pass=True)</span></div>
              <div class="struct-row"><span>Bad kwarg typo</span><span style="color:#1a7f37;font-weight:700;">Caught by Mypy!</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day09_06_typeguard_collection_narrowing.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">is_list_of_str</span>(val: <span class="fn">list</span>) -&gt; TypeGuard[<span class="fn">list</span>[<span class="fn">str</span>]]:</div>
        <div class="code-line">    <span class="kw">return</span> all(isinstance(x, <span class="fn">str</span>) <span class="kw">for</span> x <span class="kw">in</span> val) <span class="step-pill ok">NARROWS ELEMENTS</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:12px; align-items:center;">
            <div class="flow-node">data: list[Any]<br/><span style="font-size:10px;font-weight:400;">Unchecked items</span></div>
            <span>→</span>
            <div class="flow-node blue">is_list_of_str(data)<br/><span style="font-size:10px;font-weight:400;">Runtime element check</span></div>
            <span>→</span>
            <div class="flow-node ok">True → list[str]<br/><span style="font-size:10px;font-weight:400;">data[0].upper() safe!</span></div>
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
