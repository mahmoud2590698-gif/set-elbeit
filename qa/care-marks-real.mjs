// Independent laundry accuracy check on real care-label photos.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'qa/fixtures/care-labels');
const cases = [
  { file: 'laundry-symbols-japanese.jpg', expect: ['WX', 'BX'] },
  { file: 'cryptic-clothing-label.jpg', expect: ['W30', 'I110', 'P', 'DX'] },
  { file: 'label-with-care-symbols.jpg', expect: ['WH', 'BX', 'DX'] },
  { file: 'care-label-on-shirt.jpg', expect: ['W30', 'P'] },
  { file: 'pflegesymbole-etikett.jpg', expect: ['WH', 'BX', 'DX', 'I110', 'P'] },
];
const source = fs.readFileSync(path.join(root, 'src/shell/plus/careMarks.mjs'), 'utf8');
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true });
const page = await browser.newPage();
let hit = 0, total = 0;
const rows = [];
try {
  for (const item of cases) {
    const bytes = fs.readFileSync(path.join(dir, item.file));
    const found = await page.evaluate(async ({ source, b64 }) => {
      const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
      const { marksFromBlob } = await import(url);
      const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      return marksFromBlob(new Blob([raw], { type: 'image/jpeg' }));
    }, { source, b64: bytes.toString('base64') });
    const expected = new Set(item.expect);
    const detected = new Set(found);
    const matched = item.expect.filter(code => detected.has(code));
    hit += matched.length;
    total += item.expect.length;
    rows.push({ file: item.file, expect: item.expect, found, matched });
    console.log(item.file, 'expected', item.expect.join(','), 'found', found.join(',') || '(none)');
  }
} finally {
  await browser.close();
}
const accuracy = total ? Math.round(1000 * hit / total) / 10 : 0;
console.log(JSON.stringify({ labels: cases.length, expectedSymbols: total, matched: hit, accuracyPercent: accuracy, rows }));
