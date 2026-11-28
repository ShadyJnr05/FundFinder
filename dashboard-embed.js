/* Shared host integration. Existing page code and backend remain intact. */
(() => {
  const route = location.pathname.split('/').pop().replace(/\.html$/i, '');
  if (window === window.top) {
    // Support existing bookmarks and login redirects.
    location.replace('dashboard.html#' + encodeURIComponent(route));
    return;
  }
  try {
    if (window.parent.location.pathname.split('/').pop() === 'dashboard.html') {
      document.documentElement.classList.add('ff-embedded');
      const style = document.createElement('style');
      style.textContent = 'html.ff-embedded body > header { display: none !important; }';
      document.head.appendChild(style);
    }
  } catch (_) { /* Do not trust cross-origin parent windows. */ }
})();
