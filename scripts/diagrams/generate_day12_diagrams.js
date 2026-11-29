const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day12');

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
  .mem-row { display: flex; align-items: flex-start; gap: 36px; position: relative; }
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
      const x2 = dRect.left - bRect.left;
      const y2 = dRect.top + dRect.height / 2 - bRect.top;

      const style = src.getAttribute('data-arrow-style') || 'dark';
      const color = style === 'red' ? '#cf222e' : style === 'green' ? '#1a7f37' : '#24292f';
      const marker = style === 'red' ? 'url(#arr-red)' : style === 'green' ? 'url(#arr-green)' : 'url(#arr-dark)';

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
    filename: 'day12_01_pytest_ast_rewriting.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">assert</span> calculate_vaf(<span class="num">15</span>, <span class="num">60</span>) == <span class="num">0.25</span> <span class="step-pill blue">AST REWRITE</span> <span class="cmt"># Rich operand diff on fail</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:12px; align-items:center;">
            <div class="flow-node" style="flex:1;">1. Import Hook<br/><span style="font-size:10px;font-weight:400;">Pytest intercepts test_*.py</span></div>
            <span>→</span>
            <div class="flow-node blue" style="flex:1;">2. AST Rewrite<br/><span style="font-size:10px;font-weight:400;">Saves LHS &amp; RHS values</span></div>
            <span>→</span>
            <div class="flow-node ok" style="flex:1;">3. Failure Diff<br/><span style="font-size:10px;font-weight:400;">assert 0.24 == 0.25</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day12_02_fixture_yield_lifecycle.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">@pytest.fixture</span> <span class="kw">def</span> <span class="fn">sample_vcf</span>(tmp_path):</div>
        <div class="code-line">    vcf.write_text(...); <span class="kw">yield</span> vcf; print(<span class="str">"teardown"</span>) <span class="step-pill ok">INJECT + CLEANUP</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:12px; align-items:center;">
            <div class="flow-node blue" style="flex:1;">1. Setup<br/><span style="font-size:10px;font-weight:400;">Creates temp VCF</span></div>
            <span>→</span>
            <div class="flow-node ok" style="flex:1;">2. yield vcf_path<br/><span style="font-size:10px;font-weight:400;">Injected into test_*</span></div>
            <span>→</span>
            <div class="flow-node" style="flex:1;">3. Teardown<br/><span style="font-size:10px;font-weight:400;">Runs even on test fail!</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day12_03_mock_patch_lookup_rule.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="cmt"># my_service.py ran: from requests import get</span></div>
        <div class="code-line"><span class="kw">@patch</span>(<span class="str">"requests.get"</span>)   <span class="step-pill warn">MISS!</span> <span class="cmt"># my_service.get still points to real function!</span></div>
        <div class="code-line"><span class="kw">@patch</span>(<span class="str">"my_service.get"</span>) <span class="step-pill ok">HIT!</span>  <span class="cmt"># Patch where the name is LOOKED UP!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div class="heap-obj warn-box" style="min-width:210px;">
                <div class="heap-hdr"><span>@patch("requests.get")</span><span class="refcnt warn">Wrong target</span></div>
                <div class="struct-row"><span>my_service.get</span><span data-arrow-to="d123-real" data-arrow-style="red">●</span></div>
              </div>
              <div class="heap-obj ok-box" style="min-width:210px;">
                <div class="heap-hdr"><span>@patch("my_service.get")</span><span class="refcnt ok">Right target</span></div>
                <div class="struct-row"><span>my_service.get</span><span data-arrow-to="d123-mock" data-arrow-style="green">●</span></div>
              </div>
            </div>
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div class="heap-obj warn-box" id="d123-real" style="min-width:190px;">
                <div class="heap-hdr"><span>Real requests.get</span><span class="refcnt warn">Hits network!</span></div>
              </div>
              <div class="heap-obj ok-box" id="d123-mock" style="min-width:190px;">
                <div class="heap-hdr"><span>MagicMock</span><span class="refcnt ok">Isolated unit test</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day12_04_cprofile_tottime_vs_cumtime.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">heavy_computation</span>(): <span class="kw">for</span> i <span class="kw">in</span> range(<span class="num">100_000</span>): total += sum(range(<span class="num">20</span>)) <span class="step-pill blue">cProfile</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj blue-box" style="flex:1;">
              <div class="heap-hdr"><span>tottime (Self Time)</span><span class="refcnt">Excludes callees</span></div>
              <div class="struct-row"><span>heavy_computation()</span><span>loop overhead only</span></div>
              <div class="struct-row"><span>built-in sum()</span><span>time inside sum()</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>cumtime (Cumulative Time)</span><span class="refcnt ok">Includes callees</span></div>
              <div class="struct-row"><span>heavy_computation()</span><span style="color:#1a7f37;font-weight:700;">loop + all sum() calls</span></div>
              <div class="struct-row"><span>sort_stats("cumulative")</span><span>finds top-level bottleneck</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day12_05_hypothesis_shrinking.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">@given</span>(st.integers(), st.integers()) <span class="kw">def</span> <span class="fn">test_prop</span>(a, b): ... <span class="step-pill ok">SHRINKING</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:12px; align-items:center;">
            <div class="flow-node warn" style="flex:1;">1. Random Failure<br/><span style="font-size:10px;font-weight:400;">a=847291042, b=-991234</span></div>
            <span>→</span>
            <div class="flow-node blue" style="flex:1;">2. Shrinking<br/><span style="font-size:10px;font-weight:400;">Binary search smaller inputs</span></div>
            <span>→</span>
            <div class="flow-node ok" style="flex:1;">3. Minimal Case<br/><span style="font-size:10px;font-weight:400;">a=1, b=-1 (saved in DB)</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day12_06_line_vs_branch_coverage.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">classify</span>(x): <span class="kw">if</span> x &gt; <span class="num">0</span>: <span class="kw">return</span> <span class="str">"pos"</span>; <span class="kw">return</span> <span class="str">"non-pos"</span></div>
        <div class="code-line"><span class="kw">assert</span> classify(<span class="num">5</span>) == <span class="str">"pos"</span>  <span class="step-pill ok">100% LINE</span> <span class="step-pill warn">50% BRANCH</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>True Branch (x &gt; 0)</span><span class="refcnt ok">Covered</span></div>
              <div class="struct-row"><span>classify(5)</span><span style="color:#1a7f37;font-weight:700;">Executed ✅</span></div>
            </div>
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>False Branch (x &lt;= 0)</span><span class="refcnt warn">Missed!</span></div>
              <div class="struct-row"><span>classify(-1) never run</span><span style="color:#cf222e;font-weight:700;">Untested ❌</span></div>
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
