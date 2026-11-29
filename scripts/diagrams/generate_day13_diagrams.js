const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day13');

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
    filename: 'day13_01_batch_oom_vs_streaming.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">records = f.readlines()         <span class="step-pill warn">EXIT 137</span> <span class="cmt"># 50 GB file -> 80+ GB RAM -> SIGKILL</span></div>
        <div class="code-line"><span class="kw">yield</span> ParsedRecord(...)         <span class="step-pill ok">&lt; 25 MB</span>  <span class="cmt"># O(1) constant RAM regardless of size</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>Batch Buffering (OOM Trap)</span><span class="refcnt warn">SIGKILL 137</span></div>
              <div class="struct-row"><span>50 GB VCF → list</span><span>80+ GB RSS</span></div>
              <div class="struct-row"><span style="color:#cf222e;font-weight:700;">Linux OOM Killer</span><span style="color:#cf222e;">Skips finally!</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>Streaming Generator Pipeline</span><span class="refcnt ok">O(1) RAM</span></div>
              <div class="struct-row"><span>source → transform → filter</span><span>1 record in flight</span></div>
              <div class="struct-row"><span style="color:#1a7f37;font-weight:700;">64 KB buffered sink</span><span style="color:#1a7f37;font-weight:700;">&lt; 25 MB RSS</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day13_02_pymalloc_arena_pool_pinning.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">del</span> million_objects; gc.collect() <span class="step-pill warn">RSS PINNED!</span> <span class="cmt"># Arena held in RAM if 1 block lives!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill warn">pymalloc</span><span class="step-caption warn">256 KB Arena Cannot Be Freed to OS While Any 4 KB Pool Is Non-Empty</span></div>
          <div style="display:flex; gap:12px; align-items:stretch;">
            <div class="flow-node" style="flex:1;">Pool 0 (4 KB)<br/><span style="font-size:10px;font-weight:400;">Empty (reusable)</span></div>
            <div class="flow-node warn" style="flex:1.2;">Pool 1 (4 KB)<br/><span style="font-size:10px;font-weight:700;">1 live 32B object!</span></div>
            <div class="flow-node" style="flex:1;">Pool 2..63 (4 KB)<br/><span style="font-size:10px;font-weight:400;">Empty (reusable)</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day13_03_memoryview_zero_copy_slice.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">standard_slice = bytes(raw[<span class="num">0</span>:<span class="num">10_000_000</span>])     <span class="step-pill warn">10 MB COPY</span></div>
        <div class="code-line">zero_copy      = memoryview(raw)[<span class="num">0</span>:<span class="num">10_000_000</span>] <span class="step-pill ok">200 B VIEW</span> <span class="cmt"># 0 bytes copied!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div class="heap-obj warn-box" style="min-width:215px;">
                <div class="heap-hdr"><span>standard_slice (bytes)</span><span class="refcnt warn">10 MB copy</span></div>
                <div class="struct-row"><span>New heap allocation</span><span>10,000,033 B</span></div>
              </div>
              <div class="heap-obj ok-box" style="min-width:215px;">
                <div class="heap-hdr"><span>zero_copy (memoryview)</span><span class="refcnt ok">200 B</span></div>
                <div class="struct-row"><span>Buffer Protocol ptr</span><span data-arrow-to="d133-raw" data-arrow-style="green">●</span></div>
              </div>
            </div>
            <div class="heap-obj blue-box" id="d133-raw" style="min-width:240px;">
              <div class="heap-hdr"><span>raw_payload (bytearray)</span><span class="refcnt">50 MB</span></div>
              <div class="struct-row"><span>[0 .. 10M .. 50M]</span><span>Shared in-place!</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day13_04_sys_intern_singleton.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">chrom = sys.intern(fields[<span class="num">0</span>]) <span class="step-pill ok">1 SINGLETON</span> <span class="cmt"># 5M rows share 1 str (53B total!)</span></div>
        <div class="code-line"><span class="kw">if</span> record.chrom <span class="kw">is</span> TARGET:      <span class="step-pill blue">O(1) 'is'</span>    <span class="cmt"># Single CPU pointer comparison</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="mem-row" style="gap:34px; align-items:center;">
            <div class="mem-zone">
              <div class="zone-title">5,000,000 VariantRecords</div>
              <table class="var-table">
                <tr><td class="name-cell">row[0].chrom</td><td class="dot-cell"><span data-arrow-to="d134-str" data-arrow-style="green">●</span></td></tr>
                <tr><td class="name-cell">row[1].chrom</td><td class="dot-cell"><span data-arrow-to="d134-str" data-arrow-style="green">●</span></td></tr>
                <tr><td class="name-cell">row[N].chrom</td><td class="dot-cell"><span data-arrow-to="d134-str" data-arrow-style="green">●</span></td></tr>
              </table>
            </div>
            <div class="heap-obj ok-box" id="d134-str" style="min-width:230px;">
              <div class="heap-hdr"><span>Interned Singleton @ 0x7f01</span><span class="refcnt ok">53 B total</span></div>
              <div class="struct-row"><span>"chr1"</span><span>Saves ~265 MB RAM!</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day13_05_sigterm_graceful_eviction.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">signal.signal(signal.SIGTERM, _handle) <span class="step-pill blue">30-120s GRACE</span></div>
        <div class="code-line"><span class="kw">if</span> killer.kill_now: flush(); sys.exit(<span class="num">143</span>) <span class="step-pill ok">CLEAN EXIT 143</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:10px; align-items:center;">
            <div class="flow-node warn" style="flex:1;">1. SIGTERM (15)<br/><span style="font-size:10px;font-weight:400;">SLURM / K8s eviction</span></div>
            <span>→</span>
            <div class="flow-node blue" style="flex:1;">2. kill_now = True<br/><span style="font-size:10px;font-weight:400;">Breaks loop cleanly</span></div>
            <span>→</span>
            <div class="flow-node ok" style="flex:1;">3. Flush + Unlink .tmp<br/><span style="font-size:10px;font-weight:400;">Exits 143 before SIGKILL</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day13_06_hardened_stream_filter_arch.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">with</span> atomic_file_writer(out) <span class="kw">as</span> f: <span class="kw">for</span> r <span class="kw">in</span> stream_vcf_records(in_file): ... <span class="step-pill ok">PRODUCTION</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:8px; align-items:center;">
            <div class="flow-node" style="flex:1;">.vcf.gz<br/><span style="font-size:10px;font-weight:400;">O(1) gzip stream</span></div>
            <span>→</span>
            <div class="flow-node blue" style="flex:1.2;">VariantRecord<br/><span style="font-size:10px;font-weight:400;">slots=True + intern</span></div>
            <span>→</span>
            <div class="flow-node" style="flex:1;">SignalMonitor<br/><span style="font-size:10px;font-weight:400;">SIGTERM guard</span></div>
            <span>→</span>
            <div class="flow-node ok" style="flex:1.1;">Atomic Output<br/><span style="font-size:10px;font-weight:400;">.tmp + os.replace</span></div>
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
