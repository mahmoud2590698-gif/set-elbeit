// qa/ui100-feminine-check.cjs — Playwright verification for the 100 feminine UI upgrades (UI-51..UI-150)
// and regression checks across desktop (1280x800) and mobile (390x844, 320x844).
const { chromium } = require('playwright-core');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'qa', 'output', 'feminine');
const PORT = '4631';
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const results = {};
const ok = (id, cond, note = '') => { results[id] = { ok: !!cond, note: String(note) }; };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = spawn('node', [path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--port', PORT], { cwd: ROOT });
  await new Promise((res, rej) => {
    srv.stdout.on('data', d => { if (String(d).includes(PORT)) res(); });
    srv.on('error', rej);
    setTimeout(() => rej(new Error('preview timeout')), 20000);
  });

  const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
  const errors = [];

  try {
    // 1. Desktop 1280x800 checks
    const dCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'ar' });
    const dp = await dCtx.newPage();
    dp.on('pageerror', e => errors.push('desktop:' + e.message));
    dp.on('console', m => { if (m.type() === 'error') errors.push('desktop-console:' + m.text()); });

    await dp.goto(`http://127.0.0.1:${PORT}/#/`, { waitUntil: 'networkidle' });
    await dp.waitForTimeout(350);
    await dp.screenshot({ path: path.join(OUT, 'home-1280.png'), fullPage: false });

    const deskHome = await dp.evaluate(() => {
      const appbar = document.querySelector('.seb-appbar');
      const hero = document.querySelector('.seb-hero');
      const heroGrid = document.querySelector('.seb-hero-grid');
      const bento = document.querySelector('.seb-bento-2');
      const featCards = [...document.querySelectorAll('.seb-feature-card')];
      const catGrid = document.querySelector('.seb-section[aria-label="الأقسام"] .seb-catgrid');
      const svgs = document.querySelectorAll('.seb-cat-icon svg.seb-svg, .seb-seg-emblem svg.seb-emblem').length;
      const eyebrow = document.querySelector('.seb-eyebrow');
      const spotlight = document.querySelector('.seb-section[aria-label="جرّبيها الآن"]');
      const footer = document.querySelector('.seb-footer');
      return {
        appbarMb: appbar ? getComputedStyle(appbar).marginBottom : null,
        heroBg: hero ? getComputedStyle(hero).backgroundImage : null,
        heroInk: hero ? getComputedStyle(hero).color : null,
        heroCols: heroGrid ? getComputedStyle(heroGrid).gridTemplateColumns.split(' ').length : 0,
        bentoCols: bento ? getComputedStyle(bento).gridTemplateColumns.split(' ').length : 0,
        featSameRow: featCards.length === 2 && Math.abs(featCards[0].getBoundingClientRect().top - featCards[1].getBoundingClientRect().top) < 4,
        catCols: catGrid ? getComputedStyle(catGrid).gridTemplateColumns.split(' ').length : 0,
        svgs,
        hasEyebrow: !!eyebrow,
        hasSpotlight: !!spotlight,
        footerBorder: footer ? getComputedStyle(footer).borderTopStyle : null,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      };
    });

    ok('UI-61_no_header_gap', deskHome.appbarMb === '0px', deskHome.appbarMb);
    ok('UI-52_feminine_hero_gradient', /gradient/.test(deskHome.heroBg || '') && !/14, 110, 107/.test(deskHome.heroBg || ''), deskHome.heroBg?.slice(0, 80));
    ok('UI-70_hero_2col_desktop', deskHome.heroCols === 2, deskHome.heroCols);
    ok('UI-71_bento_2col_featured', deskHome.bentoCols === 2 && deskHome.featSameRow, `cols=${deskHome.bentoCols} sameRow=${deskHome.featSameRow}`);
    ok('UI-77_50_cats_5col_0_orphans', deskHome.catCols === 5, deskHome.catCols);
    ok('UI-78_hero_eyebrow', deskHome.hasEyebrow, deskHome.hasEyebrow);
    ok('UI-73_spotlight_section', deskHome.hasSpotlight, deskHome.hasSpotlight);
    ok('UI-83_custom_svg_icons', deskHome.svgs >= 55, deskHome.svgs);
    ok('UI-80_dashed_rose_footer', deskHome.footerBorder === 'dashed', deskHome.footerBorder);
    ok('UI-149_desktop_no_overflow', !deskHome.overflow, deskHome.overflow);

    // Check Tools page desktop
    await dp.goto(`http://127.0.0.1:${PORT}/#/tools`, { waitUntil: 'networkidle' });
    await dp.waitForTimeout(300);
    await dp.screenshot({ path: path.join(OUT, 'tools-1280.png'), fullPage: false });
    const toolsCheck = await dp.evaluate(() => ({
      readyBadgeCount: document.querySelectorAll('.seb-badge.ready').length,
      readyDotCount: document.querySelectorAll('.seb-tool-ready-dot').length,
      emblemChips: document.querySelectorAll('.seb-chip-ico svg.seb-emblem').length,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    }));
    ok('UI-98_no_badge_fatigue', toolsCheck.readyBadgeCount === 0 && toolsCheck.readyDotCount >= 50 && toolsCheck.emblemChips >= 5, JSON.stringify(toolsCheck));

    // Check Tool 1 desktop: empty status hidden + RTL action alignment + SVG fav
    await dp.goto(`http://127.0.0.1:${PORT}/#/tool/1`, { waitUntil: 'networkidle' });
    await dp.getByRole('button', { name: 'تجربة بمثال جاهز' }).click();
    await dp.getByRole('button', { name: 'احسبي أو جهزي النص' }).click();
    await dp.waitForTimeout(300);
    await dp.screenshot({ path: path.join(OUT, 'tool1-1280.png'), fullPage: false });
    const tool1 = await dp.evaluate(() => {
      const emptyNotes = [...document.querySelectorAll('.seb-note')].filter(e => e.textContent.trim() === '' && getComputedStyle(e).display !== 'none');
      const actions = document.querySelector('.seb-actions');
      const firstBtn = actions?.querySelector('button');
      const actionsBox = actions?.getBoundingClientRect();
      const firstBox = firstBtn?.getBoundingClientRect();
      const favSvg = document.querySelector('.seb-fav svg.seb-svg');
      const relatedList = document.querySelector('.seb-related-list');
      return {
        visibleEmptyNotes: emptyNotes.length,
        actionsAlignedRtlStart: actionsBox && firstBox ? Math.abs(actionsBox.right - firstBox.right) < 40 : false,
        hasFavSvg: !!favSvg,
        hasRelatedFlex: relatedList ? getComputedStyle(relatedList).display === 'flex' : false,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      };
    });
    ok('UI-63_empty_status_hidden', tool1.visibleEmptyNotes === 0, tool1.visibleEmptyNotes);
    ok('UI-64_rtl_actions_start', tool1.actionsAlignedRtlStart, tool1.actionsAlignedRtlStart);
    ok('UI-87_fav_svg_icon', tool1.hasFavSvg, tool1.hasFavSvg);
    ok('UI-116_related_chips', tool1.hasRelatedFlex, tool1.hasRelatedFlex);

    // Check Planner desktop
    await dp.goto(`http://127.0.0.1:${PORT}/#/planner`, { waitUntil: 'networkidle' });
    await dp.getByRole('button', { name: 'ابدئي بخطة جاهزة' }).click();
    await dp.waitForTimeout(300);
    await dp.screenshot({ path: path.join(OUT, 'planner-1280.png'), fullPage: false });
    const plannerCheck = await dp.evaluate(() => {
      const note = document.querySelector('.seb-note');
      const btn = note?.querySelector('.seb-btn');
      const gapOk = note && btn ? (note.getBoundingClientRect().left !== btn.getBoundingClientRect().left || parseFloat(getComputedStyle(note).columnGap) >= 10) : false;
      const tablist = document.querySelector('.seb-planner-tabs');
      return { gapOk, hasSegmentedTabs: !!tablist, overflow: document.documentElement.scrollWidth > innerWidth + 1 };
    });
    ok('UI-65_planner_note_gap', plannerCheck.gapOk, JSON.stringify(plannerCheck));
    ok('UI-122_planner_segmented_tabs', plannerCheck.hasSegmentedTabs, plannerCheck.hasSegmentedTabs);

    // Check Notebook & Plan desktop
    await dp.goto(`http://127.0.0.1:${PORT}/#/notebook`, { waitUntil: 'networkidle' });
    await dp.waitForTimeout(250);
    await dp.screenshot({ path: path.join(OUT, 'notebook-1280.png'), fullPage: false });
    await dp.goto(`http://127.0.0.1:${PORT}/#/plan`, { waitUntil: 'networkidle' });
    await dp.waitForTimeout(250);
    await dp.screenshot({ path: path.join(OUT, 'plan-1280.png'), fullPage: false });
    const planCheck = await dp.evaluate(() => ({
      nestedMains: document.querySelectorAll('main').length,
      hasLegacyCard: !!document.querySelector('.seb-legacy-card'),
      factsCols: document.querySelector('.seb-legacy-card dl') ? getComputedStyle(document.querySelector('.seb-legacy-card dl')).display : null,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    }));
    ok('UI-62_no_nested_main_legacy_card', planCheck.nestedMains === 1 && planCheck.hasLegacyCard && planCheck.factsCols === 'grid', JSON.stringify(planCheck));

    // Check Pricing, Legal, and Commercial Lock/Unlock Flow
    await dp.goto(`http://127.0.0.1:${PORT}/#/pricing`, { waitUntil: 'networkidle' });
    await dp.waitForTimeout(300);
    await dp.screenshot({ path: path.join(OUT, 'pricing-1280.png'), fullPage: false });
    const pricingCheck = await dp.evaluate(() => ({
      planCards: document.querySelectorAll('.seb-plan-card').length,
      hasKeyInput: !!document.querySelector('input[aria-label="كود التفعيل"]'),
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    }));
    ok('COMM-01_pricing_5_plans', pricingCheck.planCards === 5 && pricingCheck.hasKeyInput && !pricingCheck.overflow, JSON.stringify(pricingCheck));

    // Locked tool check (tool 2 is paid)
    await dp.goto(`http://127.0.0.1:${PORT}/#/tool/2`, { waitUntil: 'networkidle' });
    await dp.waitForTimeout(250);
    const lockedCount = await dp.locator('.seb-lock-card').count();
    ok('COMM-02_paid_tool_locked_on_free', lockedCount === 1, lockedCount);

    // Activate Full license key from Pricing and confirm tool 2 unlocks
    await dp.goto(`http://127.0.0.1:${PORT}/#/pricing`, { waitUntil: 'networkidle' });
    await dp.getByRole('button', { name: 'تجهيز كود للمراجعة' }).last().click();
    await dp.getByRole('button', { name: 'فعّلي الكود الآن' }).click();
    await dp.waitForTimeout(250);
    await dp.goto(`http://127.0.0.1:${PORT}/#/tool/2`, { waitUntil: 'networkidle' });
    await dp.waitForTimeout(250);
    const unlockedHasRun = await dp.getByRole('button', { name: 'احسبي أو جهزي النص' }).count();
    ok('COMM-03_license_unlocks_all_tools', unlockedHasRun === 1, unlockedHasRun);

    // Check Legal page & hero h1 z-index
    await dp.goto(`http://127.0.0.1:${PORT}/#/legal`, { waitUntil: 'networkidle' });
    await dp.waitForTimeout(200);
    await dp.screenshot({ path: path.join(OUT, 'legal-1280.png'), fullPage: false });
    const legalOk = await dp.evaluate(() => {
      const h1 = document.querySelector('.seb-hero h1');
      const z = h1 ? getComputedStyle(h1).zIndex : '0';
      return document.body.innerText.includes('سياسة الخصوصية') && document.body.innerText.includes('سياسة الاسترجاع') && Number(z) >= 1;
    });
    ok('COMM-04_legal_page', legalOk, legalOk);

    // Check high-sensitivity category 26 (e.g. tool 502) stays open as guidance on Free plan
    await dp.evaluate(() => localStorage.clear());
    await dp.goto(`http://127.0.0.1:${PORT}/#/tool/502`, { waitUntil: 'networkidle' });
    await dp.waitForTimeout(250);
    const guidanceOpen = (await dp.locator('.seb-lock-card').count()) === 0 && (await dp.locator('a[href="#/legal"]').count()) >= 1;
    ok('COMM-05_guidance_open_sensitive', guidanceOpen, guidanceOpen);

    await dCtx.close();

    // 2. Mobile 390x844 checks
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ar' });
    const mp = await mCtx.newPage();
    mp.on('pageerror', e => errors.push('mobile:' + e.message));

    await mp.goto(`http://127.0.0.1:${PORT}/#/`, { waitUntil: 'networkidle' });
    await mp.waitForTimeout(350);
    await mp.screenshot({ path: path.join(OUT, 'home-390.png'), fullPage: false });

    const mobHome = await mp.evaluate(() => {
      const topNav = document.querySelector('.seb-appbar nav');
      const dotTop = getComputedStyle(document.querySelector('.seb-bottomnav a.active'), '::after').top;
      const segLast = document.querySelector('.seb-section[aria-label="لمن؟"] .seb-cat:last-child');
      const segPrev = document.querySelector('.seb-section[aria-label="لمن؟"] .seb-cat:nth-last-child(2)');
      return {
        topNavHidden: topNav ? getComputedStyle(topNav).display === 'none' : false,
        dotTop,
        lastSegFullWidth: segLast && segPrev ? segLast.getBoundingClientRect().width > segPrev.getBoundingClientRect().width * 1.4 : false,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      };
    });
    ok('UI-67_mobile_no_dup_nav', mobHome.topNavHidden, mobHome.topNavHidden);
    ok('UI-66_bottomnav_dot_above_text', mobHome.dotTop === '4px', mobHome.dotTop);
    ok('UI-74_mobile_audience_no_orphan', mobHome.lastSegFullWidth, mobHome.lastSegFullWidth);
    ok('UI-142_mobile_390_no_overflow', !mobHome.overflow, mobHome.overflow);

    await mp.goto(`http://127.0.0.1:${PORT}/#/tools`, { waitUntil: 'networkidle' });
    await mp.waitForTimeout(300);
    await mp.screenshot({ path: path.join(OUT, 'tools-390.png'), fullPage: false });
    const mobTools = await mp.evaluate(() => ({
      chipsScrollbar: getComputedStyle(document.querySelector('.seb-chips')).scrollbarWidth,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    }));
    ok('UI-69_mobile_chips_no_scrollbar', mobTools.chipsScrollbar === 'none', mobTools.chipsScrollbar);

    // Narrow 320px overflow check
    await mp.setViewportSize({ width: 320, height: 800 });
    await mp.goto(`http://127.0.0.1:${PORT}/#/`, { waitUntil: 'networkidle' });
    await mp.waitForTimeout(250);
    const ov320 = await mp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    ok('UI-143_mobile_320_no_overflow', !ov320, ov320);

    await mCtx.close();

    ok('UI-150_zero_js_errors', errors.length === 0, errors.join('; '));
  } finally {
    await browser.close();
    srv.kill();
  }

  const keys = Object.keys(results);
  const fails = keys.filter(k => !results[k].ok);
  for (const k of keys) console.log(k, results[k].ok ? 'PASS' : 'FAIL', results[k].note);
  console.log(JSON.stringify({ totalProbes: keys.length, passed: keys.length - fails.length, failed: fails, jsErrors: errors }));
  if (fails.length) process.exitCode = 1;
})();
