(function () {
  const root = document.documentElement;
  const btn = document.getElementById('btnToggleTheme');
  if (!btn) return;

  function getStoredTheme() {
    try {
      return localStorage.getItem('tm_theme');
    } catch {
      return null;
    }
  }

  function applyTheme(theme) {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
      btn.textContent = '☀️';
    } else {
      root.removeAttribute('data-theme');
      btn.textContent = '🌙';
    }
  }

  const stored = getStoredTheme();
  if (stored) {
    applyTheme(stored);
  } else {
    // Default: follow system preference
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(prefersLight ? 'light' : 'dark');
  }

  btn.addEventListener('click', () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    const next = isLight ? 'dark' : 'light';
    try {
      localStorage.setItem('tm_theme', next);
    } catch {}
    applyTheme(next);
  });
})();

