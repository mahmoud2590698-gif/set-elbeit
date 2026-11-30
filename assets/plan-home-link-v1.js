// Small Pages-only navigation fallback for the standalone plan document.
// The rest of the app uses its shared shell; /plan is rendered outside it.
(() => {
  const marker = 'data-seb-plan-home-link';
  const onPlan = () => location.hash.split('?')[0] === '#/plan';

  function update() {
    const root = document.getElementById('root');
    if (!root) return;
    const existing = root.querySelector(`[${marker}]`);
    if (!onPlan()) {
      existing?.remove();
      return;
    }
    if (existing) return;

    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'التنقل بين صفحات التطبيق');
    nav.setAttribute(marker, '');
    nav.style.cssText = 'display:flex;justify-content:flex-start;max-width:1100px;margin:0 auto;padding:12px 16px;box-sizing:border-box';

    const link = document.createElement('a');
    link.href = '#/';
    link.className = 'seb-btn primary';
    link.textContent = 'العودة إلى الرئيسية';
    link.style.cssText = 'display:inline-flex;align-items:center;min-height:44px;padding:10px 16px;text-decoration:none';
    nav.appendChild(link);
    root.prepend(nav);
  }

  function observeRoot() {
    const root = document.getElementById('root');
    if (root) {
      new MutationObserver(update).observe(root, { childList: true, subtree: true });
      update();
    }
  }

  window.addEventListener('hashchange', update);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observeRoot, { once: true });
  } else {
    observeRoot();
  }
})();
