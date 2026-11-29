const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day10');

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
`;

const DIAGRAMS = [
  {
    filename: 'day10_01_cpython_3layer_io.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">with</span> open(<span class="str">"reads.tsv"</span>, <span class="str">"r"</span>, encoding=<span class="str">"utf-8"</span>) <span class="kw">as</span> f: line = f.readline() <span class="step-pill blue">3-LAYER _io</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div class="step-header"><span class="step-pill blue">USER → KERNEL</span><span class="step-caption">8 KiB RAM Buffer Minimizes Expensive OS Context Switches</span></div>
          <div style="display:flex; gap:10px; align-items:center;">
            <div class="flow-node ok" style="flex:1;">3. TextIOWrapper<br/><span style="font-size:10px;font-weight:400;">UTF-8 bytes → str</span></div>
            <span>→</span>
            <div class="flow-node blue" style="flex:1;">2. BufferedReader<br/><span style="font-size:10px;font-weight:400;">8 KiB RAM chunk</span></div>
            <span>→</span>
            <div class="flow-node" style="flex:1;">1. FileIO (FD)<br/><span style="font-size:10px;font-weight:400;">raw unbuffered</span></div>
            <span>→</span>
            <div class="flow-node warn" style="flex:1;">OS Kernel<br/><span style="font-size:10px;font-weight:400;">read(fd, 8192)</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day10_02_context_manager_exit_flow.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">with</span> ManagedResource(<span class="str">"SOCKET"</span>) <span class="kw">as</span> r:  <span class="step-pill blue">1. __enter__</span></div>
        <div class="code-line">    work(r)                           <span class="step-pill ok">NORMAL</span> <span class="kw">or</span> <span class="step-pill warn">EXCEPTION</span> → <span class="step-pill">2. __exit__ GUARANTEED</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>Normal Block Exit</span><span class="refcnt ok">Clean</span></div>
              <div class="struct-row"><span>1. __enter__()</span><span>returns r</span></div>
              <div class="struct-row"><span>2. __exit__(None, None, None)</span><span>releases FD</span></div>
            </div>
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>Exception Inside Block</span><span class="refcnt warn">Safe Cleanup</span></div>
              <div class="struct-row"><span>1. __exit__(typ, val, tb)</span><span>runs FIRST!</span></div>
              <div class="struct-row"><span>2. Return False / True</span><span>propagate / suppress</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day10_03_mmap_zero_copy_virtual_mem.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">with</span> mmap.mmap(f.fileno(), <span class="num">0</span>, access=mmap.ACCESS_READ) <span class="kw">as</span> mm:</div>
        <div class="code-line">    payload = mm[pos : pos + <span class="num">24</span>]  <span class="step-pill ok">ZERO-COPY</span> <span class="cmt"># Maps OS page cache into virtual RAM!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>Standard read()</span><span class="refcnt warn">Extra Copies</span></div>
              <div class="struct-row"><span>Disk → Kernel Page Cache</span><span>syscall</span></div>
              <div class="struct-row"><span>Kernel → User Buffer → Python</span><span style="color:#cf222e;">RAM copy!</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>mmap.mmap() Virtual Mapping</span><span class="refcnt ok">Zero-Copy</span></div>
              <div class="struct-row"><span>Virtual Address Space</span><span>points to OS Page Cache</span></div>
              <div class="struct-row"><span>mm[100:200]</span><span style="color:#1a7f37;font-weight:700;">O(1) page fault on demand!</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day10_04_readlines_oom_vs_streaming.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">lines = f.readlines()        <span class="step-pill warn">O(N) RAM</span> <span class="cmt"># Loads 50 GB file into list -> OOM Kill!</span></div>
        <div class="code-line"><span class="kw">for</span> line <span class="kw">in</span> f: process(line) <span class="step-pill ok">O(1) RAM</span> <span class="cmt"># Streams 1 line at a time via 8 KiB buffer</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>f.readlines()</span><span class="refcnt warn">OOM Risk</span></div>
              <div class="struct-row"><span>Allocates full list</span><span>[line_0, ..., line_N]</span></div>
              <div class="struct-row"><span>50 GB file</span><span style="color:#cf222e;font-weight:700;">&gt; 50 GB RAM (Crash!)</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>for line in f:</span><span class="refcnt ok">~8 KiB RAM</span></div>
              <div class="struct-row"><span>Internal C buffer</span><span>8,192 bytes reused</span></div>
              <div class="struct-row"><span>50 GB file</span><span style="color:#1a7f37;font-weight:700;">Constant O(1) memory!</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day10_05_atomic_file_write_rename.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">json.dump(data, tmp_f); tmp_f.flush(); os.fsync(fd) <span class="step-pill blue">1. TEMP + FSYNC</span></div>
        <div class="code-line">os.replace(temp_path, target_path)                    <span class="step-pill ok">2. ATOMIC SWAP</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:14px; align-items:center;">
            <div class="flow-node blue" style="flex:1;">1. Write .tmp<br/><span style="font-size:10px;font-weight:400;">Crash here? target.json safe!</span></div>
            <span>→</span>
            <div class="flow-node" style="flex:1;">2. flush + fsync<br/><span style="font-size:10px;font-weight:400;">Commit bytes to disk</span></div>
            <span>→</span>
            <div class="flow-node ok" style="flex:1;">3. os.replace()<br/><span style="font-size:10px;font-weight:400;">Single atomic syscall</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day10_06_gzip_streaming_chunks.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">with</span> gzip.open(<span class="str">"reads.fastq.gz"</span>, <span class="str">"rt"</span>, encoding=<span class="str">"utf-8"</span>) <span class="kw">as</span> f:</div>
        <div class="code-line">    <span class="kw">for</span> line <span class="kw">in</span> f: process(line)  <span class="step-pill ok">O(1) DECOMPRESS</span> <span class="cmt"># Only 1 chunk in RAM!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:12px; align-items:center;">
            <div class="flow-node" style="flex:1;">.fastq.gz (Disk)<br/><span style="font-size:10px;font-weight:400;">Compressed bytes</span></div>
            <span>→</span>
            <div class="flow-node blue" style="flex:1;">gzip.open("rt")<br/><span style="font-size:10px;font-weight:400;">1 chunk in RAM</span></div>
            <span>→</span>
            <div class="flow-node ok" style="flex:1;">for line in f:<br/><span style="font-size:10px;font-weight:400;">Yields 1 decoded str</span></div>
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
  arrowScript: '',
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
