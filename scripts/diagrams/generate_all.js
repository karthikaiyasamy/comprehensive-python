const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const scripts = fs
  .readdirSync(dir)
  .filter((f) => /^generate_day\d+_diagrams\.js$/.test(f))
  .sort();

for (const script of scripts) {
  console.log(`\n=== Running ${script} ===`);
  execFileSync(process.execPath, [path.join(dir, script)], { stdio: 'inherit' });
}

console.log(`\nDone: executed ${scripts.length} diagram generator scripts.`);
