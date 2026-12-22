(function () {
  try {
    var stored = localStorage.getItem('xycontext-color-scheme');
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      if (stored === 'light' || stored === 'dark') {
        meta.setAttribute('content', stored);
      } else {
        meta.setAttribute('content', 'light dark');
      }
    }
  } catch (_) {
    // Keep system default if storage is unavailable
  }
})();
