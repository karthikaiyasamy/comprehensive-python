const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day08');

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
  .arr-cell.ok { background: #dafbe1; color: #1a7f37; font-weight: 700; border-color: #1a7f37; z-index: 1; }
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
    filename: 'day08_01_dict_vs_slots_1m.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">@dataclass</span>               <span class="step-pill warn">~152 MB / 1M</span> <span class="cmt"># Separate PyDictObject per instance</span></div>
        <div class="code-line"><span class="kw">@dataclass</span>(slots=<span class="kw">True</span>)   <span class="step-pill ok">~48 MB / 1M</span>  <span class="cmt"># Flat C struct slots (68% less RAM)</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">__dict__</span><span class="step-caption warn">152 B / instance</span></div>
          <div class="mem-row" style="gap:24px; align-items:center;">
            <div class="heap-obj warn-box" style="min-width:130px;">
              <div class="heap-hdr"><span>Instance</span><span class="refcnt warn">24B</span></div>
              <div class="struct-row"><span>__dict__</span><span data-arrow-to="d81-d" data-arrow-style="red">●</span></div>
            </div>
            <div class="heap-obj warn-box" id="d81-d" style="min-width:155px;">
              <div class="heap-hdr"><span>PyDictObject</span><span class="refcnt warn">+128B</span></div>
              <div class="struct-row"><span>"chrom"</span><span>0xAAA</span></div>
              <div class="struct-row"><span>"pos"</span><span>0xBBB</span></div>
              <div class="struct-row"><span>"depth"</span><span>0xCCC</span></div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">slots=True</span><span class="step-caption ok">48 B / instance</span></div>
          <div class="heap-obj ok-box" style="min-width:225px;">
            <div class="heap-hdr"><span>Flat Struct (No __dict__)</span><span class="refcnt ok">48B</span></div>
            <div class="struct-row"><span>slot[0] (chrom)</span><span>ptr → 0xAAA</span></div>
            <div class="struct-row"><span>slot[1] (pos)</span><span>ptr → 0xBBB</span></div>
            <div class="struct-row"><span>slot[2] (depth)</span><span>ptr → 0xCCC</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day08_02_default_factory_isolation.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">flags: <span class="fn">list</span>[<span class="fn">str</span>] = field(default_factory=<span class="fn">list</span>) <span class="step-pill ok">ISOLATED</span></div>
        <div class="code-line">s1 = Sample(<span class="str">"S1"</span>); s1.flags.append(<span class="str">"QC_PASS"</span>); s2 = Sample(<span class="str">"S2"</span>)</div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div class="heap-obj ok-box" style="min-width:190px;">
                <div class="heap-hdr"><span>s1 (Sample)</span><span class="refcnt ok">isolated</span></div>
                <div class="struct-row"><span>flags</span><span data-arrow-to="d82-f1" data-arrow-style="green">●</span></div>
              </div>
              <div class="heap-obj ok-box" style="min-width:190px;">
                <div class="heap-hdr"><span>s2 (Sample)</span><span class="refcnt ok">isolated</span></div>
                <div class="struct-row"><span>flags</span><span data-arrow-to="d82-f2" data-arrow-style="green">●</span></div>
              </div>
            </div>
            <div class="heap-stack">
              <div class="heap-obj ok-box" id="d82-f1" style="min-width:180px;">
                <div class="heap-hdr"><span>list @ 0x1100</span><span class="refcnt ok">s1 only</span></div>
                <div class="arr-cells"><div class="arr-cell ok">"QC_PASS"</div></div>
              </div>
              <div class="heap-obj ok-box" id="d82-f2" style="min-width:180px;">
                <div class="heap-hdr"><span>list @ 0x1200</span><span class="refcnt ok">s2 only</span></div>
                <div class="arr-cells"><div class="arr-cell">[] (empty)</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day08_03_slots_inheritance_trap.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">class</span> <span class="fn">Parent</span>: __slots__ = (<span class="str">"x"</span>,)</div>
        <div class="code-line"><span class="kw">class</span> <span class="fn">BadChild</span>(Parent):  <span class="kw">pass</span>               <span class="step-pill warn">CREATES __dict__!</span></div>
        <div class="code-line"><span class="kw">class</span> <span class="fn">GoodChild</span>(Parent): __slots__ = (<span class="str">"y"</span>,) <span class="step-pill ok">PURE SLOTS</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">BadChild</span><span class="step-caption warn">Silently Adds __dict__</span></div>
          <div class="heap-obj warn-box" style="min-width:230px;">
            <div class="heap-hdr"><span>BadChild Instance</span><span class="refcnt warn">bloated</span></div>
            <div class="struct-row"><span>slot[0] (x)</span><span>inherited</span></div>
            <div class="struct-row"><span style="color:#cf222e;font-weight:700;">__dict__</span><span style="color:#cf222e;font-weight:700;">allocated! (+128B)</span></div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">GoodChild</span><span class="step-caption ok">Zero __dict__ Overhead</span></div>
          <div class="heap-obj ok-box" style="min-width:230px;">
            <div class="heap-hdr"><span>GoodChild Instance</span><span class="refcnt ok">compact</span></div>
            <div class="struct-row"><span>slot[0] (x)</span><span>inherited</span></div>
            <div class="struct-row"><span>slot[1] (y)</span><span>inline slot</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day08_04_frozen_shallow_immutability.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">@dataclass</span>(frozen=<span class="kw">True</span>) <span class="kw">class</span> <span class="fn">Container</span>: items: <span class="fn">list</span>[<span class="fn">int</span>]</div>
        <div class="code-line">c = Container([<span class="num">1</span>, <span class="num">2</span>, <span class="num">3</span>])</div>
        <div class="code-line"><span class="cmt"># c.items = [4, 5]</span>   <span class="step-pill warn">FROZEN ERROR</span> <span class="cmt"># Slot pointer cannot be rebound!</span></div>
        <div class="code-line">c.items.append(<span class="num">4</span>)    <span class="step-pill ok">MUTATES!</span>     <span class="cmt"># Target list mutates in-place!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div class="heap-obj warn-box" style="min-width:210px;">
              <div class="heap-hdr"><span>c (frozen=True)</span><span class="refcnt warn">pointer locked</span></div>
              <div class="struct-row"><span>items (read-only ptr)</span><span data-arrow-to="d84-list" data-arrow-style="green">●</span></div>
            </div>
            <div class="heap-obj ok-box" id="d84-list" style="min-width:220px;">
              <div class="heap-hdr"><span>list @ 0x300 (mutable!)</span><span class="refcnt ok">in-place</span></div>
              <div class="arr-cells"><div class="arr-cell">1</div><div class="arr-cell">2</div><div class="arr-cell">3</div><div class="arr-cell ok">4</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day08_05_dataclass_inheritance_kw_only.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">@dataclass</span> <span class="kw">class</span> <span class="fn">BadParent</span>: name: <span class="fn">str</span> = <span class="str">"default"</span></div>
        <div class="code-line"><span class="kw">@dataclass</span> <span class="kw">class</span> <span class="fn">BadChild</span>(BadParent): value: <span class="fn">int</span>                 <span class="step-pill warn">TypeError!</span></div>
        <div class="code-line"><span class="kw">@dataclass</span>(kw_only=<span class="kw">True</span>) <span class="kw">class</span> <span class="fn">FixedChild</span>(BadParent): value: <span class="fn">int</span> <span class="step-pill ok">FIXED</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">BROKEN</span><span class="step-caption warn">Generated __init__ Signature</span></div>
          <div class="heap-obj warn-box" style="min-width:300px;">
            <div class="heap-hdr"><span>BadChild.__init__</span><span class="refcnt warn">TypeError</span></div>
            <div class="struct-row"><span>(self, name="default", value)</span><span style="color:#cf222e;">invalid!</span></div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">kw_only=True</span><span class="step-caption ok">Child Fields After *</span></div>
          <div class="heap-obj ok-box" style="min-width:320px;">
            <div class="heap-hdr"><span>FixedChild.__init__</span><span class="refcnt ok">valid!</span></div>
            <div class="struct-row"><span>(self, name="default", *, value)</span><span style="color:#1a7f37;">OK</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day08_06_dataclasses_replace_immutable.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">config = PipelineConfig(sample_id=<span class="str">"S_001"</span>, threads=<span class="num">4</span>, timeout_ms=<span class="num">5000</span>)</div>
        <div class="code-line">high_perf = replace(config, threads=<span class="num">16</span>, timeout_ms=<span class="num">10000</span>) <span class="step-pill ok">NEW COPY</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div class="heap-obj blue-box" style="min-width:225px;">
              <div class="heap-hdr"><span>config (frozen)</span><span class="refcnt">untouched</span></div>
              <div class="struct-row"><span>sample_id</span><span>"S_001"</span></div>
              <div class="struct-row"><span>threads</span><span>4</span></div>
              <div class="struct-row"><span>timeout_ms</span><span>5000</span></div>
            </div>
            <div style="display:flex; flex-direction:column; align-items:center; gap:4px;">
              <span style="font-size:11px; font-weight:700; color:#1a7f37;">replace()</span>
              <span data-arrow-to="d86-new" data-arrow-style="green" style="color:#1a7f37;">●</span>
            </div>
            <div class="heap-obj ok-box" id="d86-new" style="min-width:235px;">
              <div class="heap-hdr"><span>high_perf (new instance)</span><span class="refcnt ok">cloned+updated</span></div>
              <div class="struct-row"><span>sample_id</span><span>"S_001" (copied)</span></div>
              <div class="struct-row"><span style="color:#1a7f37;font-weight:700;">threads</span><span style="color:#1a7f37;font-weight:700;">16 (override)</span></div>
              <div class="struct-row"><span style="color:#1a7f37;font-weight:700;">timeout_ms</span><span style="color:#1a7f37;font-weight:700;">10000 (override)</span></div>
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
