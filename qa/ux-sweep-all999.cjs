// qa/ux-sweep-all999.cjs — real-user UX sweep across ALL 999 active tools (#/tool/:id)
// plus core consumer pages (#/, #/tools, #/planner, #/notebook, #/pricing, #/legal) at 390x844.
const { chromium } = require('playwright-core');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'qa', 'output');
const PORT = '4640';
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const WORKERS = 6;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ids = JSON.parse(
    execFileSync(
      'node',
      [
        '--input-type=module',
        '-e',
        `import { definitions } from './src/tool-definitions.mjs';
         import { RETIRED } from './src/retired.mjs';
         console.log(JSON.stringify(definitions.map(d => d.id).filter(id => !(id in RETIRED)).sort((a,b)=>a-b)));`,
      ],
      { encoding: 'utf8', cwd: ROOT },
    ),
  );

  const srv = spawn('node', [path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--port', PORT], { cwd: ROOT });
  await new Promise((res, rej) => {
    srv.stdout.on('data', d => { if (String(d).includes(PORT)) res(); });
    srv.on('error', rej);
    setTimeout(() => rej(new Error('preview timeout')), 20000);
  });

  const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
  const issues = [];
  let tested = 0;

  try {
    // Share one context with Full entitlement pre-set so all 999 tools open directly
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar' });
    await ctx.addInitScript(() => {
      localStorage.setItem(
        'seb.entitlement.v1',
        JSON.stringify({ plan: 'full', cycle: 'once', activatedAt: '2026-12-07T00:00:00Z', isPreview: false }),
      );
    });

    const queue = [...ids];
    const start = Date.now();

    async function worker(workerId) {
      const page = await ctx.newPage();
      let curId = null;
      page.on('pageerror', e => issues.push({ id: curId, kind: 'pageerror', detail: e.message }));
      page.on('console', m => { if (m.type() === 'error') issues.push({ id: curId, kind: 'console.error', detail: m.text() }); });

      while (queue.length > 0) {
        const id = queue.shift();
        curId = id;
        try {
          await page.goto(`http://127.0.0.1:${PORT}/#/tool/${id}`, { waitUntil: 'domcontentloaded' });
          const h1 = page.locator('.seb-toolhead h1');
          await h1.waitFor({ timeout: 10000 });

          // Wait for lazy Special component if Suspense spinner appears
          await page.waitForFunction(() => !document.querySelector('.seb-loading'), { timeout: 10000 });

          // Click example & compute
          const exBtn = page.getByRole('button', { name: 'تجربة بمثال جاهز' });
          await exBtn.waitFor({ timeout: 5000 });
          await exBtn.click();
          await page.getByRole('button', { name: 'احسبي أو جهزي النص' }).click();
          await page.locator('.seb-output').waitFor({ timeout: 10000 });

          const check = await page.evaluate(() => {
            const alerts = [...document.querySelectorAll('[role="alert"]')].map(e => e.textContent.trim()).filter(Boolean);
            const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
            const emptyNotes = [...document.querySelectorAll('.seb-note')].filter(e => e.textContent.trim() === '' && getComputedStyle(e).display !== 'none').length;
            const smallBtns = [...document.querySelectorAll('.seb-shell button')]
              .filter(b => {
                const r = b.getBoundingClientRect();
                return r.height > 0 && r.width > 0 && r.height < 43.5;
              })
              .map(b => `${b.textContent.trim().slice(0, 20)}:${Math.round(b.getBoundingClientRect().height)}`);
            const copyVisible = [...document.querySelectorAll('button')].some(b => b.textContent.includes('نسخ النتيجة للمراجعة'));
            const outputTextLen = document.querySelector('.seb-output')?.innerText?.trim()?.length || 0;
            // Check duplicate sensitive notice titles
            const noticeTitles = [
              ...[...document.querySelectorAll('[role="note"] .callout strong')].map(e => e.textContent.trim()),
              ...[...document.querySelectorAll('.seb-env [data-notice] .seb-env-key')].map(e => e.textContent.trim()),
            ].filter(Boolean);
            const dupNotices = noticeTitles.length !== new Set(noticeTitles).size ? noticeTitles : [];
            return { alerts, overflow, emptyNotes, smallBtns, copyVisible, outputTextLen, dupNotices };
          });

          if (check.alerts.length) issues.push({ id, kind: 'alert_on_example', detail: check.alerts });
          if (check.overflow) issues.push({ id, kind: 'horizontal_overflow_390', detail: true });
          if (check.emptyNotes > 0) issues.push({ id, kind: 'empty_visible_note', detail: check.emptyNotes });
          if (check.smallBtns.length) issues.push({ id, kind: 'small_touch_button', detail: check.smallBtns.slice(0, 5) });
          if (!check.copyVisible || check.outputTextLen < 5) issues.push({ id, kind: 'missing_output_or_copy', detail: check });
          if (check.dupNotices.length) issues.push({ id, kind: 'duplicate_sensitive_notice', detail: check.dupNotices });
        } catch (e) {
          issues.push({ id, kind: 'exception', detail: String(e.message).slice(0, 250) });
        }
        tested++;
        if (tested % 150 === 0) {
          console.log(`Progress: ${tested}/${ids.length} (${Math.round((Date.now() - start) / 1000)}s), issues: ${issues.length}`);
        }
      }
      await page.close();
    }

    await Promise.all(Array.from({ length: WORKERS }, (_, i) => worker(i)));
    await ctx.close();

    const byKind = {};
    for (const iss of issues) byKind[iss.kind] = (byKind[iss.kind] || 0) + 1;

    const summary = {
      totalActiveTools: ids.length,
      testedTools: tested,
      durationSec: Math.round((Date.now() - start) / 1000),
      totalIssues: issues.length,
      byKind,
      sampleIssues: issues.slice(0, 40),
    };
    fs.writeFileSync(path.join(OUT, 'ux-sweep-999.json'), JSON.stringify({ ...summary, issues }, null, 2));
    console.log(JSON.stringify(summary, null, 2));
    if (issues.length > 0) process.exitCode = 1;
  } finally {
    await browser.close();
    srv.kill();
  }
})();
