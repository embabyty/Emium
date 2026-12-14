// Binkx Browse — crash reporter. If anything breaks while starting, the error shows on screen.
(function () {
  function show(msg) {
    var b = document.getElementById('bootErr');
    if (!b) {
      b = document.createElement('div');
      b.id = 'bootErr';
      b.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;background:#b3261e;color:#fff;' +
        'padding:14px 20px;border-radius:24px;font:13px/1.45 "Segoe UI",sans-serif;white-space:pre-wrap;' +
        'user-select:text;max-height:40vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.3)';
      b.textContent = 'Binkx Browse hit an error — screenshot this and send it to Claude:\n';
      (document.body || document.documentElement).appendChild(b);
    }
    b.textContent += '\n• ' + msg;
  }
  window.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'SCRIPT') return show('Could not load ' + e.target.src.split('/').pop());
    if (e.message) show(e.message + '  (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')');
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    show('Promise: ' + (r && (r.message || r) || 'unknown'));
  });
  window.addEventListener('load', function () {
    setTimeout(function () {
      var mod = /Mac/i.test(navigator.platform) ? '⌘' : 'Ctrl';
      if (!window.__binkxStarted) show('The browser UI never finished starting. Press ' + mod + '+Shift+J and screenshot the Console tab.');
    }, 3000);
  });
})();
