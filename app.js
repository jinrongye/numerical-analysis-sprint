(function () {
  const STORAGE_DONE = 'na_sprint_done_v1';
  const STORAGE_THEME = 'na_sprint_theme_v1';

  const body = document.body;
  const menuBtn = document.getElementById('menuBtn');
  const backdrop = document.getElementById('sidebarBackdrop');
  const focusBtn = document.getElementById('focusBtn');
  const expandAllBtn = document.getElementById('expandAllBtn');
  const themeBtn = document.getElementById('themeBtn');
  const revealBlanksBtn = document.getElementById('revealBlanksBtn');
  const progressText = document.getElementById('progressText');
  const progressFill = document.getElementById('progressFill');

  // --- Theme init ---
  const savedTheme = localStorage.getItem(STORAGE_THEME);
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (themeBtn) themeBtn.querySelector('.icon').textContent = '☀️';
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem(STORAGE_THEME, 'light');
        themeBtn.querySelector('.icon').textContent = '🌙';
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem(STORAGE_THEME, 'dark');
        themeBtn.querySelector('.icon').textContent = '☀️';
      }
    });
  }

  // --- Drawer menu ---
  function closeDrawer() {
    body.classList.remove('drawer-open');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', () => body.classList.toggle('drawer-open'));
  }
  if (backdrop) {
    backdrop.addEventListener('click', closeDrawer);
  }
  document.querySelectorAll('.nav-link').forEach((a) => {
    a.addEventListener('click', () => {
      if (window.innerWidth <= 1024) closeDrawer();
    });
  });

  // --- Focus highlights mode ---
  if (focusBtn) {
    focusBtn.addEventListener('click', () => {
      const on = body.classList.toggle('focus-mode');
      focusBtn.classList.toggle('active', on);
    });
  }

  // --- Expand / Collapse all solutions ---
  let allExpanded = false;
  if (expandAllBtn) {
    expandAllBtn.addEventListener('click', () => {
      allExpanded = !allExpanded;
      document.querySelectorAll('details.sol').forEach((d) => {
        d.open = allExpanded;
      });
      expandAllBtn.classList.toggle('active', allExpanded);
      const lbl = expandAllBtn.querySelector('.tb-label');
      if (lbl) lbl.textContent = allExpanded ? '收起解析' : '展开解析';
    });
  }

  // --- Fill-in-the-blank interactive flashcards ---
  document.querySelectorAll('.blank-item').forEach((item) => {
    item.addEventListener('click', () => {
      item.classList.toggle('revealed');
    });
  });

  let blanksShown = false;
  if (revealBlanksBtn) {
    revealBlanksBtn.addEventListener('click', () => {
      blanksShown = !blanksShown;
      document.querySelectorAll('.blank-item').forEach((item) => {
        item.classList.toggle('revealed', blanksShown);
      });
      revealBlanksBtn.textContent = blanksShown ? '🙈 隐藏全部答案' : '👁 显示全部答案';
    });
  }

  // --- Progress tracking via localStorage ---
  let doneMap = {};
  try {
    doneMap = JSON.parse(localStorage.getItem(STORAGE_DONE) || '{}') || {};
  } catch (e) {
    doneMap = {};
  }

  const checkboxes = Array.from(document.querySelectorAll('.done-toggle input[data-mod]'));
  function updateProgress() {
    let doneCount = 0;
    checkboxes.forEach((cb) => {
      const id = cb.getAttribute('data-mod');
      const checked = !!doneMap[id];
      cb.checked = checked;
      cb.closest('.done-toggle').classList.toggle('checked', checked);
      const navItem = document.querySelector(`.nav-link[data-mod="${id}"]`);
      if (navItem) navItem.classList.toggle('done', checked);
      if (checked) doneCount++;
    });
    const total = checkboxes.length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    if (progressText) progressText.textContent = `${doneCount} / ${total} 模块`;
    if (progressFill) progressFill.style.width = `${pct}%`;
  }

  checkboxes.forEach((cb) => {
    cb.addEventListener('change', () => {
      const id = cb.getAttribute('data-mod');
      doneMap[id] = cb.checked;
      localStorage.setItem(STORAGE_DONE, JSON.stringify(doneMap));
      updateProgress();
    });
  });
  updateProgress();

  // --- Scrollspy for sidebar active link ---
  const sections = Array.from(document.querySelectorAll('section.module[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) {
          const id = visible[0].target.id;
          navLinks.forEach((l) => {
            l.classList.toggle('active', l.getAttribute('href') === `#${id}`);
          });
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.01 }
    );
    sections.forEach((s) => observer.observe(s));
  }

  // --- Render KaTeX automatically ---
  function initKaTeX() {
    if (typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
        ],
        throwOnError: false,
        strict: 'ignore',
      });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initKaTeX);
  } else {
    initKaTeX();
  }
  window.addEventListener('load', initKaTeX);
})();
