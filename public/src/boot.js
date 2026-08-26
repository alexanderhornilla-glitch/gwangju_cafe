(function () {
  const app = document.getElementById('app');
  let shown = false;

  function showLaunchHelp(title, message) {
    if (!app || shown || window.__GWANGJU_APP_READY) return;
    shown = true;
    app.innerHTML = `
      <main style="min-height:100vh;display:grid;place-items:center;padding:24px;background:#fbf6ed;color:#211b18;font-family:'DM Sans',system-ui,-apple-system,'Segoe UI',sans-serif">
        <section style="width:min(620px,100%);background:#fffefa;border:1px solid #e4d7c6;border-radius:20px;padding:28px;box-shadow:0 12px 36px rgba(50,31,23,.12)">
          <h1 style="margin:0 0 12px;font-size:1.6rem">${title}</h1>
          <p style="margin:0 0 16px;line-height:1.6;color:#4d423c">${message}</p>
          <p style="margin:0;line-height:1.6;color:#4d423c"><strong>Windows:</strong> close this tab, then double-click <code>start.bat</code> in the café folder.</p>
        </section>
      </main>`;
  }

  if (location.protocol === 'file:') {
    showLaunchHelp(
      'Open Gwangju Café',
      'Please open the café using the included start file.'
    );
    return;
  }

  window.addEventListener('error', event => {
    const target = event.target;
    if (target && (target.tagName === 'SCRIPT' || target.tagName === 'LINK')) {
      showLaunchHelp('A website file did not load', 'Please close this tab and open the café with start.bat.');
      return;
    }
    if (event.error) showLaunchHelp('The website could not start', 'Please close this tab, run start.bat again, and reload the page.');
  }, true);

  window.addEventListener('unhandledrejection', () => {
    showLaunchHelp('The website could not start', 'Please close this tab, run start.bat again, and reload the page.');
  });

  setTimeout(() => {
    if (!window.__GWANGJU_APP_READY) {
      showLaunchHelp('The website is taking too long to start', 'The café is taking longer than expected to open. Run start.bat again and reload the page.');
    }
  }, 12000);
})();
