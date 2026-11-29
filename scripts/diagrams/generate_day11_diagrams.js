const path = require('path');
const { renderDiagrams } = require('./diagram_lib');

const OUT_DIR = path.resolve(__dirname, '../../images/day11');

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
    filename: 'day11_01_three_concurrency_models.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">ThreadPoolExecutor   <span class="step-pill">I/O-BOUND</span> <span class="cmt"># 1 Process, Shared Heap, 1 GIL (~8 MB/thread)</span></div>
        <div class="code-line">ProcessPoolExecutor  <span class="step-pill ok">CPU-BOUND</span> <span class="cmt"># N Processes, N Heaps, N GILs (True Parallelism)</span></div>
        <div class="code-line">asyncio.TaskGroup    <span class="step-pill blue">HIGH-CONC</span> <span class="cmt"># 1 Thread, Event Loop (~2 KiB/task)</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:14px; align-items:stretch;">
            <div class="heap-obj" style="flex:1;">
              <div class="heap-hdr"><span>1. threading</span><span class="refcnt">1 GIL</span></div>
              <div class="struct-row"><span>Heap</span><span>Shared</span></div>
              <div class="struct-row"><span>Bytecode</span><span>Serialized</span></div>
              <div class="struct-row"><span>I/O Wait</span><span>Releases GIL</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>2. multiprocessing</span><span class="refcnt ok">N GILs</span></div>
              <div class="struct-row"><span>Heap</span><span>Isolated (N)</span></div>
              <div class="struct-row"><span>Bytecode</span><span>True Parallel</span></div>
              <div class="struct-row"><span>Data</span><span>IPC / SharedMem</span></div>
            </div>
            <div class="heap-obj blue-box" style="flex:1;">
              <div class="heap-hdr"><span>3. asyncio</span><span class="refcnt">1 Thread</span></div>
              <div class="struct-row"><span>Heap</span><span>Shared (Safe)</span></div>
              <div class="struct-row"><span>Switch</span><span>At 'await'</span></div>
              <div class="struct-row"><span>Scale</span><span>10,000+ tasks</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day11_02_gil_refcnt_release.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="cmt"># GIL protects ob_refcnt from race conditions without atomic locks on every PyObject</span></div>
        <div class="code-line">time.sleep(<span class="num">0.1</span>) / socket.recv() / np.dot(A, B) <span class="step-pill ok">RELEASES GIL</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:12px; align-items:center;">
            <div class="flow-node warn" style="flex:1;">Thread 1 (Python)<br/><span style="font-size:10px;font-weight:400;">Holds GIL (5ms slice)</span></div>
            <span>→</span>
            <div class="flow-node ok" style="flex:1;">OS I/O or NumPy C<br/><span style="font-size:10px;font-weight:400;">Drops GIL automatically!</span></div>
            <span>→</span>
            <div class="flow-node blue" style="flex:1;">Thread 2 Runs<br/><span style="font-size:10px;font-weight:400;">Acquires GIL concurrently</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day11_03_threading_race_vs_lock.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">self.value += <span class="num">1</span>                  <span class="step-pill warn">RACE</span> <span class="cmt"># LOAD -> ADD -> (GIL switch!) -> STORE</span></div>
        <div class="code-line"><span class="kw">with</span> self._lock: self.value += <span class="num">1</span> <span class="step-pill ok">SAFE</span> <span class="cmt"># Mutual exclusion across threads</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>Without Lock (Lost Update)</span><span class="refcnt warn">Bug</span></div>
              <div class="struct-row"><span>T1: loads 0 → adds 1</span><span>(paused!)</span></div>
              <div class="struct-row"><span>T2: loads 0 → stores 1</span><span>value = 1</span></div>
              <div class="struct-row"><span style="color:#cf222e;">T1: resumes → stores 1</span><span style="color:#cf222e;font-weight:700;">Expected 2, got 1!</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>With threading.Lock</span><span class="refcnt ok">Atomic</span></div>
              <div class="struct-row"><span>T1 acquires _lock</span><span>0 → 1, releases</span></div>
              <div class="struct-row"><span>T2 acquires _lock</span><span>1 → 2, releases</span></div>
              <div class="struct-row"><span style="color:#1a7f37;">Final value</span><span style="color:#1a7f37;font-weight:700;">Always 2!</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day11_04_asyncio_taskgroup_event_loop.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line"><span class="kw">await</span> asyncio.sleep(<span class="num">0.1</span>) <span class="step-pill ok">NON-BLOCKING</span> <span class="cmt"># 4 tasks finish in ~0.1s concurrently</span></div>
        <div class="code-line">time.sleep(<span class="num">0.1</span>)          <span class="step-pill warn">FREEZES LOOP</span> <span class="cmt"># 4 tasks stall sequentially -> 0.4s!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>await asyncio.sleep(0.1)</span><span class="refcnt ok">~0.1s total</span></div>
              <div class="struct-row"><span>Task A..D hit await</span><span>all yield to loop</span></div>
              <div class="struct-row"><span>Event Loop (kqueue/epoll)</span><span style="color:#1a7f37;font-weight:700;">wakes all 4 together</span></div>
            </div>
            <div class="heap-obj warn-box" style="flex:1;">
              <div class="heap-hdr"><span>Blocking time.sleep(0.1)</span><span class="refcnt warn">0.4s stall</span></div>
              <div class="struct-row"><span>Task A blocks OS thread</span><span>loop frozen!</span></div>
              <div class="struct-row"><span>Fix for sync code</span><span>asyncio.to_thread()</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day11_05_shared_memory_zero_copy.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">shm = shared_memory.SharedMemory(create=<span class="kw">True</span>, size=<span class="num">16</span>) <span class="step-pill ok">ZERO-COPY IPC</span></div>
        <div class="code-line">struct.pack_into(<span class="str">"4i"</span>, shm.buf, <span class="num">0</span>, <span class="num">10</span>, <span class="num">20</span>, <span class="num">30</span>, <span class="num">40</span>)     <span class="cmt"># No pickle serialization!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:14px; align-items:center;">
            <div class="flow-node blue" style="flex:1;">Process A (Core 1)<br/><span style="font-size:10px;font-weight:400;">0x7FFF_A000</span></div>
            <span>⇄</span>
            <div class="flow-node ok" style="flex:1.4;">OS Physical RAM Block<br/><span style="font-size:10px;font-weight:400;">[10, 20, 30, 40] (Same Bytes!)</span></div>
            <span>⇄</span>
            <div class="flow-node blue" style="flex:1;">Process B (Core 2)<br/><span style="font-size:10px;font-weight:400;">0x7FFF_B000</span></div>
          </div>
        </div>
      </div>
    </div>`
  },
  {
    filename: 'day11_06_pep703_free_threaded_gil.png',
    html: `
    <div class="aquascope-card">
      <div class="code-panel">
        <div class="code-line">python3 app.py              <span class="step-pill">GIL ON</span>  <span class="cmt"># 1 global mutex protects ob_refcnt</span></div>
        <div class="code-line">python3.13t -X gil=<span class="num">0</span> app.py <span class="step-pill ok">PEP 703</span> <span class="cmt"># Free-threaded: atomic refcnt + N cores!</span></div>
      </div>
      <div class="diagrams-panel">
        <div class="step-block" style="width:100%;">
          <div style="display:flex; gap:18px; align-items:stretch;">
            <div class="heap-obj" style="flex:1;">
              <div class="heap-hdr"><span>Standard CPython (GIL On)</span><span class="refcnt">Default</span></div>
              <div class="struct-row"><span>CPU-bound threads</span><span>Serialized (1 core)</span></div>
              <div class="struct-row"><span>ob_refcnt updates</span><span>Fast non-atomic</span></div>
            </div>
            <div class="heap-obj ok-box" style="flex:1;">
              <div class="heap-hdr"><span>Free-Threaded (python3.13t)</span><span class="refcnt ok">PEP 703</span></div>
              <div class="struct-row"><span>CPU-bound threads</span><span style="color:#1a7f37;font-weight:700;">True parallel (N cores)</span></div>
              <div class="struct-row"><span>ob_refcnt updates</span><span>Biased/atomic (~5-10% cost)</span></div>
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
  arrowScript: '',
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
