const fs = require('fs');
const path = require('path');

function loadPuppeteer() {
  for (const candidate of [
    'puppeteer-core',
    'puppeteer',
    path.resolve(__dirname, '../../../RustBook/node_modules/puppeteer-core'),
  ]) {
    try {
      return require(candidate);
    } catch (_) {}
  }
  throw new Error(
    'Could not find puppeteer-core or puppeteer. Run `npm install` in comprehensive-python.'
  );
}

function findChromeExecutable() {
  const candidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].filter(Boolean);
  for (const exe of candidates) {
    if (fs.existsSync(exe)) return exe;
  }
  return undefined;
}

async function renderDiagrams({ outDir, diagrams, baseCss, arrowScript = '' }) {
  fs.mkdirSync(outDir, { recursive: true });
  const puppeteer = loadPuppeteer();
  const executablePath = findChromeExecutable();
  const browser = await puppeteer.launch({
    headless: 'new',
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 900, height: 1000, deviceScaleFactor: 2 });

    for (const d of diagrams) {
      const scriptTag = arrowScript ? `<script>${arrowScript}</script>` : '';
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCss}</style></head><body>${d.html}${scriptTag}</body></html>`;
      await page.setContent(html, { waitUntil: 'load' });

      const card = await page.$('.aquascope-card');
      if (!card) {
        throw new Error(`Missing .aquascope-card in ${d.filename}`);
      }

      const overflow = await page.evaluate(() => {
        const el = document.querySelector('.aquascope-card');
        return {
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
        };
      });
      if (overflow.scrollWidth > overflow.clientWidth + 2) {
        console.warn(
          `WARNING: horizontal overflow in ${d.filename}: scrollWidth=${overflow.scrollWidth} > clientWidth=${overflow.clientWidth}`
        );
      }

      const outPath = path.join(outDir, d.filename);
      await card.screenshot({ path: outPath });
      console.log('Generated', outPath);
    }
  } finally {
    await browser.close();
  }
}

module.exports = { renderDiagrams };
