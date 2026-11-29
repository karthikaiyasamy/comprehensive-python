const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day06');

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
    filename: 'day06_01_iterator_protocol_for_loop.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">for</span> num <span class="kw">in</span> FibonacciIterator(<span class="num">6</span>):  <span class="step-pill blue">GET_ITER</span> <span class="step-pill ok">FOR_ITER</span></div>
        <div class="code-line">    process(num)                   <span class="cmt"># Stops cleanly when StopIteration is raised</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">BYTECODE LOOP</span><span class="step-caption">How CPython Drives Any Iterator Object</span></div>
          <div style="display:flex; gap:14px; align-items:center;">
            <div class="flow-node blue">GET_ITER<br/><span style="font-size:10px;font-weight:400;">calls __iter__()</span></div>
            <span>→</span>
            <div class="flow-node ok">FOR_ITER<br/><span style="font-size:10px;font-weight:400;">calls __next__()</span></div>
            <span>→</span>
            <div class="flow-node">Body<br/><span style="font-size:10px;font-weight:400;">JUMP_BACKWARD</span></div>
            <span>|</span>
            <div class="flow-node warn">StopIteration<br/><span style="font-size:10px;font-weight:400;">exits loop</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day06_02_generator_frame_suspension.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">count_up</span>(): x = <span class="num">1</span>; <span class="kw">yield</span> x; x += <span class="num">1</span>; <span class="kw">yield</span> x</div>
        <div class="code-line">gen = count_up()     <span class="step-pill">L1</span> <span class="cmt"># Returns PyGenObject (0 lines run yet!)</span></div>
        <div class="code-line">a = next(gen)        <span class="step-pill blue">L2</span> <span class="cmt"># Runs to 'yield 1', freezes f_lasti &amp; f_locals</span></div>
        <div class="code-line">b = next(gen)        <span class="step-pill ok">L3</span> <span class="cmt"># Resumes exact frame after 'yield 1' -> 2</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block">
          <div class="step-header"><span class="step-pill">L1</span><span class="step-caption">Created (Idle)</span></div>
          <div class="heap-obj" style="min-width:190px;">
            <div class="heap-hdr"><span>PyGenObject @ 0x700</span><span class="refcnt">CO_GENERATOR</span></div>
            <div class="struct-row"><span>f_lasti</span><span>-1 (start)</span></div>
            <div class="struct-row"><span>f_locals</span><span>{}</span></div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill blue">L2</span><span class="step-caption blue">Suspended at yield 1</span></div>
          <div class="heap-obj blue-box" style="min-width:195px;">
            <div class="heap-hdr"><span>PyGenObject @ 0x700</span><span class="refcnt">yields 1</span></div>
            <div class="struct-row"><span>f_lasti</span><span>offset 12 (paused)</span></div>
            <div class="struct-row"><span>f_locals</span><span>{x: 1}</span></div>
          </div>
        </div>

        <div class="step-block">
          <div class="step-header"><span class="step-pill ok">L3</span><span class="step-caption ok">Resumed → yield 2</span></div>
          <div class="heap-obj ok-box" style="min-width:195px;">
            <div class="heap-hdr"><span>PyGenObject @ 0x700</span><span class="refcnt ok">yields 2</span></div>
            <div class="struct-row"><span>f_lasti</span><span>offset 24 (paused)</span></div>
            <div class="struct-row"><span>f_locals</span><span>{x: 2}</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day06_03_coroutine_send_yield.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">new_val = <span class="kw">yield</span> average   <span class="step-pill blue">1. YIELD OUT</span> <span class="step-pill ok">2. SEND IN</span></div>
        <div class="code-line">next(avg); avg.send(<span class="num">10</span>); avg.send(<span class="num">20</span>)  <span class="cmt"># Produces 10.0, then 15.0</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill ok">BI-DIRECTIONAL</span><span class="step-caption">Caller &amp; Generator Exchange Values at the Exact Same Line</span></div>
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div class="mem-zone">
              <div class="zone-title">Caller</div>
              <table class="var-table">
                <tr><td class="name-cell">next(avg)</td><td class="hi-blue">primes to yield</td></tr>
                <tr><td class="name-cell">avg.send(10)</td><td class="dot-cell"><span data-arrow-to="d63-gen" data-arrow-style="green">●</span></td></tr>
              </table>
            </div>
            <div class="heap-obj ok-box" id="d63-gen" style="min-width:290px;">
              <div class="heap-hdr"><span>running_average() Suspended Frame</span><span class="refcnt ok">yield=10.0</span></div>
              <div class="struct-row"><span>1. Receives</span><span style="color:#1a7f37;font-weight:700;">new_val = 10</span></div>
              <div class="struct-row"><span>2. Updates</span><span>total=10.0, count=1, avg=10.0</span></div>
              <div class="struct-row"><span>3. Yields back</span><span style="color:#0969da;font-weight:700;">returns 10.0 to caller</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day06_04_yield_from_delegation.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">def</span> <span class="fn">combined_pipeline</span>():</div>
        <div class="code-line">    <span class="kw">yield from</span> read_chunk_a()  <span class="step-pill blue">SUB-GEN A</span> <span class="cmt"># Transparent channel</span></div>
        <div class="code-line">    <span class="kw">yield from</span> read_chunk_b()  <span class="step-pill ok">SUB-GEN B</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">PEP 380</span><span class="step-caption">Direct Delegation via gi_yieldfrom (next() / send() / Exceptions)</span></div>
          <div style="display:flex; gap:14px; align-items:center;">
            <div class="flow-node">Caller<br/><span style="font-size:10px;font-weight:400;">next(pipe)</span></div>
            <span>⇄</span>
            <div class="flow-node blue">combined_pipeline<br/><span style="font-size:10px;font-weight:400;">gi_yieldfrom ptr</span></div>
            <span>⇄</span>
            <div class="flow-node ok">read_chunk_a() / _b()<br/><span style="font-size:10px;font-weight:400;">"A1", "A2", "B1", "B2"</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day06_05_batch_vs_pipeline_memory.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">batch = [f<span class="str">"r:{x}"</span> <span class="kw">for</span> x <span class="kw">in</span> [x*<span class="num">2</span> <span class="kw">for</span> x <span class="kw">in</span> range(N)] <span class="kw">if</span> x%<span class="num">4</span>==<span class="num">0</span>] <span class="step-pill warn">32+ MB</span></div>
        <div class="code-line">pipe  = stringify(keep_even(double(range(N))))                 <span class="step-pill ok">O(1) RAM</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:20px; align-items:stretch;">
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>BATCH (Materializes Every Stage)</span><span class="refcnt warn">~32+ MB</span></div>
              <div class="struct-row"><span>stage 1 list</span><span>~8 MB in RAM</span></div>
              <div class="struct-row"><span>stage 2 list</span><span>~4 MB in RAM</span></div>
              <div class="struct-row"><span>stage 3 list</span><span>~20+ MB in RAM</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>PIPELINE (1 Item In Flight at a Time)</span><span class="refcnt ok">~600 B</span></div>
              <div class="struct-row"><span>source → double</span><span>~200 B frame</span></div>
              <div class="struct-row"><span>keep_even</span><span>~200 B frame</span></div>
              <div class="struct-row"><span>stringify</span><span>~200 B frame</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day06_06_async_generator_event_loop.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">async for</span> reading <span class="kw">in</span> async_sensor_stream(<span class="num">10</span>):</div>
        <div class="code-line">    <span class="kw">await</span> asyncio.sleep(<span class="num">0.01</span>)  <span class="step-pill blue">SUSPEND</span> <span class="cmt"># Yields control to event loop!</span></div>
        <div class="code-line">    <span class="kw">yield</span> {<span class="str">"sensor_id"</span>: ...}   <span class="step-pill ok">YIELD</span>   <span class="cmt"># Delivers 1 item to async for</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">EVENT LOOP</span><span class="step-caption">Suspends Coroutine (Not OS Thread) Between Yields</span></div>
          <div style="display:flex; gap:12px; align-items:center;">
            <div class="flow-node">process_stream()<br/><span style="font-size:10px;font-weight:400;">async for</span></div>
            <span>→</span>
            <div class="flow-node blue">await sleep(0.01)<br/><span style="font-size:10px;font-weight:400;">frees event loop</span></div>
            <span>→</span>
            <div class="flow-node ok">yield reading<br/><span style="font-size:10px;font-weight:400;">runs loop body</span></div>
            <span>→</span>
            <div class="flow-node warn">StopAsyncIteration<br/><span style="font-size:10px;font-weight:400;">exits cleanly</span></div>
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
