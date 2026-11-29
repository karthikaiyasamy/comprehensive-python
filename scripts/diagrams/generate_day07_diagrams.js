const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day07');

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
    filename: 'day07_01_class_instance_metaclass.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">class</span> <span class="fn">GenomicSample</span>: ...</div>
        <div class="code-line">s1 = GenomicSample(<span class="str">"SAM_01"</span>)  <span class="step-pill">1. __new__</span> <span class="step-pill ok">2. __init__</span> <span class="cmt"># Live heap hierarchy</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">HEAP HIERARCHY</span><span class="step-caption">Instance → Class (PyTypeObject) → Metaclass (type)</span></div>
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div class="heap-obj ok-box" style="min-width:190px;">
              <div class="heap-hdr"><span>s1 (Instance)</span><span class="refcnt ok">__init__</span></div>
              <div class="struct-row"><span>ob_type</span><span data-arrow-to="d71-cls" data-arrow-style="blue">●</span></div>
              <div class="struct-row"><span>__dict__</span><span>{"id": "SAM_01"}</span></div>
            </div>
            <div class="heap-obj blue-box" id="d71-cls" style="min-width:210px;">
              <div class="heap-hdr"><span>GenomicSample (Class)</span><span class="refcnt">heap</span></div>
              <div class="struct-row"><span>ob_type</span><span data-arrow-to="d71-type">●</span></div>
              <div class="struct-row"><span>__dict__</span><span>{methods, attrs}</span></div>
            </div>
            <div class="heap-obj" id="d71-type" style="min-width:160px;">
              <div class="heap-hdr"><span>type (Metaclass)</span><span class="refcnt">C</span></div>
              <div class="heap-body">PyType_Type</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day07_02_dict_vs_slots_memory.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">class</span> <span class="fn">StandardPoint</span>: x, y live in <span class="fn">self.__dict__</span>  <span class="step-pill warn">~152+ B</span> <span class="cmt"># Full hash table per object!</span></div>
        <div class="code-line"><span class="kw">class</span> <span class="fn">SlottedPoint</span>:  __slots__ = (<span class="str">"x"</span>, <span class="str">"y"</span>)          <span class="step-pill ok">~48 B</span>   <span class="cmt"># Fixed inline slots</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill warn">__dict__</span><span class="step-caption warn">Two Allocations + Hash Table</span></div>
          <div class="mem-row" style="gap:24px; align-items:center;">
            <div class="heap-obj warn-box" style="min-width:130px;">
              <div class="heap-hdr"><span>StandardPoint</span><span class="refcnt warn">48B</span></div>
              <div class="struct-row"><span>__dict__</span><span data-arrow-to="d72-dict" data-arrow-style="red">●</span></div>
            </div>
            <div class="heap-obj warn-box" id="d72-dict" style="min-width:165px;">
              <div class="heap-hdr"><span>PyDictObject</span><span class="refcnt warn">+104B</span></div>
              <div class="struct-row"><span>"x"</span><span>1.0</span></div>
              <div class="struct-row"><span>"y"</span><span>2.0</span></div>
            </div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">__slots__</span><span class="step-caption ok">Single Compact Struct</span></div>
          <div class="heap-obj ok-box" style="min-width:220px;">
            <div class="heap-hdr"><span>SlottedPoint (Inline)</span><span class="refcnt ok">48B total</span></div>
            <div class="struct-row"><span>slot[0] (x)</span><span>ptr → 1.0</span></div>
            <div class="struct-row"><span>slot[1] (y)</span><span>ptr → 2.0</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day07_03_mro_c3_diamond.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">class</span> <span class="fn">SmartSensor</span>(NetworkDevice, StorageDevice):</div>
        <div class="code-line">    <span class="kw">def</span> <span class="fn">setup</span>(self): <span class="kw">super</span>().setup()  <span class="step-pill blue">C3 MRO</span> <span class="cmt"># Cooperative chain calls Device ONCE!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">MRO CHAIN</span><span class="step-caption">SmartSensor.__mro__ Linearization Order (Cooperative super() Flow)</span></div>
          <div style="display:flex; gap:8px; align-items:center;">
            <div class="flow-node blue">1. SmartSensor</div><span>→</span>
            <div class="flow-node">2. NetworkDevice</div><span>→</span>
            <div class="flow-node">3. StorageDevice</div><span>→</span>
            <div class="flow-node ok">4. Device (once!)</div><span>→</span>
            <div class="flow-node">5. object</div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day07_04_class_attr_shadowing.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">class</span> <span class="fn">PipelineConfig</span>: active_threads = <span class="num">4</span></div>
        <div class="code-line">cfg1.active_threads = <span class="num">16</span>   <span class="step-pill warn">SHADOWS</span> <span class="cmt"># Writes to cfg1.__dict__! Class unchanged!</span></div>
        <div class="code-line">print(cfg2.active_threads) <span class="step-pill ok">STILL 4</span> <span class="cmt"># cfg2 falls back to PipelineConfig</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div class="heap-obj warn-box" style="min-width:210px;">
                <div class="heap-hdr"><span>cfg1.__dict__</span><span class="refcnt warn">shadowed!</span></div>
                <div class="struct-row"><span style="color:#cf222e;font-weight:700;">"active_threads"</span><span style="color:#cf222e;font-weight:700;">16</span></div>
              </div>
              <div class="heap-obj ok-box" style="min-width:210px;">
                <div class="heap-hdr"><span>cfg2.__dict__</span><span class="refcnt ok">empty</span></div>
                <div class="struct-row"><span>ob_type (fallback)</span><span data-arrow-to="d74-cls" data-arrow-style="green">●</span></div>
              </div>
            </div>
            <div class="heap-obj blue-box" id="d74-cls" style="min-width:240px;">
              <div class="heap-hdr"><span>PipelineConfig.__dict__</span><span class="refcnt">class attr</span></div>
              <div class="struct-row"><span>"active_threads"</span><span>4 (untouched)</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day07_05_name_mangling_private.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">class</span> <span class="fn">BasePipeline</span>:</div>
        <div class="code-line">    self.public_id = <span class="str">"P1"</span>; self._buf = []; self.__secret = <span class="str">"SEC"</span> <span class="step-pill blue">MANGLED</span></div>
        <div class="code-line"><span class="cmt"># SubPipeline.self.__secret looks for _SubPipeline__secret -> AttributeError!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">__dict__</span><span class="step-caption">Physical Keys Stored in Instance __dict__</span></div>
          <div class="heap-obj blue-box" style="min-width:520px;">
            <div class="heap-hdr"><span>SubPipeline Instance __dict__</span><span class="refcnt">runtime keys</span></div>
            <div class="struct-row"><span>"public_id"</span><span>"P1" (public)</span></div>
            <div class="struct-row"><span>"_buf"</span><span>[] (protected convention)</span></div>
            <div class="struct-row"><span style="color:#0969da;font-weight:700;">"_BasePipeline__secret"</span><span style="color:#0969da;font-weight:700;">"SEC" (mangled with defining class!)</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day07_06_descriptor_lookup_precedence.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">reading.value   <span class="step-pill blue">1. DATA DESC</span> → <span class="step-pill ok">2. __dict__</span> → <span class="step-pill">3. NON-DATA DESC</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">PRECEDENCE</span><span class="step-caption">CPython object.__getattribute__() Resolution Order</span></div>
          <div style="display:flex; gap:14px; align-items:stretch;">
            <div class="flow-node blue" style="flex:1;">1. Data Descriptor<br/><span style="font-size:10px;font-weight:400;">__get__ &amp; __set__ (@property)<br/>Overrides __dict__!</span></div>
            <div style="align-self:center; font-weight:700;">→</div>
            <div class="flow-node ok" style="flex:1;">2. Instance __dict__<br/><span style="font-size:10px;font-weight:400;">obj.__dict__['attr']<br/>Overrides methods!</span></div>
            <div style="align-self:center; font-weight:700;">→</div>
            <div class="flow-node" style="flex:1;">3. Non-Data Descriptor<br/><span style="font-size:10px;font-weight:400;">__get__ only (methods)<br/>or class attrs</span></div>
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
