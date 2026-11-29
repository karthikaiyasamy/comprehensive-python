# Aquascope-Style Memory & Execution Diagram Pipeline

Reusable specification for generating 2x Retina, Aquascope-style memory and execution diagrams (PNG + matching ASCII traces) for technical learning books (`comprehensive-python`, `comprehensive_rust`, `comprehensive_java`, etc.).

---

## 1. Visual Design Standard

Every diagram is rendered as a self-contained **780px-wide card** at **2x Retina scale (`deviceScaleFactor: 2`)** using the Brown University Rust Book Aquascope aesthetic:

1. **Outer Card**: `border: 2px dashed #cccccc; border-radius: 6px; background: #ffffff;`
2. **Top Code Panel (`#f6f8fa`)**:
   - Monospace (`SF Mono`, `JetBrains Mono`, `Menlo`, `Consolas`, `13px`, `line-height: 1.65`).
   - Syntax-highlighted tokens (`.kw` `#8250df`, `.fn` `#0550ae`, `.num` `#cf222e`, `.str` `#116329`, `.cmt` `#6e7781`).
   - Inline step pills aligned right on key lines:
     - Neutral step: `<span class="step-pill">L1</span>`
     - Success / Fix: `<span class="step-pill ok">FIX</span>`
     - Warning / Bug / UB / Borrow Error: `<span class="step-pill warn">BUG</span>`
     - Info / Concept: `<span class="step-pill blue">O(1)</span>`
3. **Bottom Diagrams Panel (`#ffffff`)**:
   - Step-by-step progression (`L1`, `L2`, `L3` or `BUG` vs `FIX`) laid out left-to-right or top-to-bottom.
   - **Stack / Frame / Eval Zones**: `border: 1.5px dashed #cccccc; border-radius: 4px;` containing variable tables (`name | ●`).
   - **Dead / Moved / Dropped Variables**: Diagonal hatch background (`.dead`) with `⦻` instead of `●`.
   - **Heap Objects / Structs / Arrays**: Solid `1px solid #d0d7de` cards with a `#f6f8fa` header bar showing type/address on the left and `refcnt` / size / status badge on the right.
   - **Dynamic SVG Bezier Arrows**: Computed after DOM layout via `getBoundingClientRect()` from source `●` dots to target heap boxes so every pointer arrow lands cleanly without manual coordinate guessing.

---

## 2. Language-Specific Memory Adaptations

Use the same card, CSS, and arrow engine across languages, adapting the zone labels to each runtime:

- **Python**: `Frame (f_locals)` -> `Heap (PyObject / PyListObject / PyCellObject)` with `refcnt` badges, `Eval Stack`, `dk_indices` / `dk_entries`.
- **Rust**: `Stack` (`main`, `helper`) -> `Heap` (`String`, `Box<T>`, `Vec<T>`), moved/dropped slots hatched with `⦻`, borrow arrows (`&T` blue, `&mut T` green), permission tables (`R`, `W`, `O` with `+`, `-`, `/` strikes), and red `undefined behavior` / borrow-checker error callouts.
- **Java (JVM)**: `JVM Thread Stack` (Frames, Local Variable Array, Operand Stack) -> `JVM Heap` (Object Header + Mark Word + Klass Pointer + Fields), `String Pool` / `Metaspace`, and `GC Root` reachability.

---

## 3. Rendering Engine (Node.js + `puppeteer-core`)

### Prerequisites
- System Google Chrome at `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
- `puppeteer-core` installed (e.g. `npm install puppeteer-core`)
- Note: When running inside an agent sandbox, headless Chrome requires `BypassSandbox: true`.

### Core HTML/CSS + SVG Arrow Script Template

```javascript
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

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
  svg.arrow-layer {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    pointer-events: none;
    overflow: visible;
  }
`;
```

Reference implementations in this repo:
- `comprehensive-python/generate_day01_diagrams.js`
- `comprehensive-python/generate_day02_diagrams.js`
- `comprehensive-python/generate_day03_diagrams.js`
- `comprehensive-python/generate_day04_diagrams.js`

---

## 4. Quality & Markdown Integration Rules

1. **Dual Format**: Every key memory/execution concept gets both:
   - A 2x Retina PNG (`./images/<chapter>/<chapter>_<nn>_<slug>.png`)
   - A concise ASCII diagram right below it so the Markdown remains readable in plain text and terminals.
2. **Visual Verification**: Always inspect generated PNGs with `read_file` to confirm:
   - No arrow lines cross over text labels (use `data-curve="dip"` or outer-edge loops when needed).
   - No `display: flex; gap: ...` on `.code-line` (causes unwanted spacing inside code expressions).
   - No clipped boxes or truncated text.
3. **Path Verification**: Run a quick script after editing each chapter to verify every `![...](...)` image link exists on disk with non-zero size.

---

## 5. Prompt to Reuse in Another Project / Session

Copy and paste this when starting a new session on `comprehensive_rust` or `comprehensive_java`:

> Follow the diagram pipeline and visual style defined in `@[/Users/karthik/dev/seymour/seymour-sandbox/comprehensive-python/AQUASCOPE_DIAGRAM_PIPELINE.md]`. Go through Chapter X of this project, generate 2x Retina Aquascope-style PNG diagrams explaining the memory/execution model deeply, visually verify them, and embed both the PNGs and matching ASCII diagrams into the chapter Markdown.
