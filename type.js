{
  const root = document.documentElement;
  const key = 'portfolio-serif';
  const query = new URLSearchParams(location.search);
  const local = ['127.0.0.1', 'localhost'].includes(location.hostname);
  try {
    if (localStorage.getItem('portfolio-theme') === 'light') {
      root.dataset.theme = 'light';
      document.querySelector('meta[name=theme-color]')?.setAttribute('content','#f8f7f2');
    }
  } catch {}
  try {
    if (local || query.has('fonts')) sessionStorage.setItem('type-preview', 'on');
    if (sessionStorage.getItem('type-preview')) {
      root.dataset.preview = key;
      root.dataset.font = localStorage.getItem(key) || 'garamond';
    }
  } catch {
    if (local || query.has('fonts')) root.dataset.preview = key;
  }
}
