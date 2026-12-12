// Binkx Browse — launcher.
// This tiny file never changes. It starts the newest Binkx version available:
// either the one that came with the app, or an update installed from inside the browser.
const { app } = require('electron');
const fs = require('fs');
const path = require('path');

const cmp = (a, b) => {
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  return 0;
};

let entry = path.join(__dirname, 'main.js');
try {
  const builtIn = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8')).version;
  const dir = path.join(app.getPath('userData'), 'updates');
  const cur = JSON.parse(fs.readFileSync(path.join(dir, 'current.json'), 'utf8'));
  const candidate = path.join(dir, cur.dir);
  if (cmp(cur.version, builtIn) > 0 &&
      fs.existsSync(path.join(candidate, 'main.js')) &&
      fs.existsSync(path.join(candidate, 'ui', 'index.html'))) {
    entry = path.join(candidate, 'main.js');
  }
} catch { /* no update installed — use the built-in version */ }

global.binkxBuiltInDir = __dirname;
try {
  require(entry);
} catch (err) {
  // a broken update should never brick the browser: fall back to the built-in version
  console.error('Update failed to start, using built-in version:', err);
  if (entry !== path.join(__dirname, 'main.js')) require(path.join(__dirname, 'main.js'));
  else throw err;
}
