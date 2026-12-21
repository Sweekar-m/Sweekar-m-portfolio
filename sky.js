// Apply a returning visitor's choice before the first paint.
try {
  if (localStorage.getItem('sweekar-sky') === 'night') {
    document.documentElement.dataset.sky = 'night';
  }
} catch { /* Private browsing may disable storage. */ }
