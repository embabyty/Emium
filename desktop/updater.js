// Binkx Browse — installs updates from a Binkx-Browse .zip, no npm needed.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const cmpVersions = (a, b) => {
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  return 0;
};

// minimal zip reader (stored + deflate), enough for Binkx update zips and Windows-made zips
function readZip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("That file isn't a zip.");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = [];
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('The zip looks damaged.');
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commLen = buf.readUInt16LE(p + 32);
    const localOff = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen).replace(/\\/g, '/');
    p += 46 + nameLen + extraLen + commLen;
    if (name.endsWith('/')) continue;
    files.push({
      name,
      read() {
        const lnl = buf.readUInt16LE(localOff + 26), lel = buf.readUInt16LE(localOff + 28);
        const start = localOff + 30 + lnl + lel;
        const raw = buf.subarray(start, start + csize);
        if (method === 0) return raw;
        if (method === 8) return zlib.inflateRawSync(raw);
        throw new Error('Unsupported zip compression in ' + name);
      }
    });
  }
  return files;
}

// find the Binkx package.json inside the zip (works whether or not the zip has a top folder)
function findPackage(files) {
  const candidates = files
    .filter((f) => /(^|\/)package\.json$/.test(f.name) && !/node_modules\//.test(f.name))
    .sort((a, b) => a.name.split('/').length - b.name.split('/').length);
  for (const c of candidates) {
    try {
      const pkg = JSON.parse(c.read().toString('utf8'));
      if (pkg.name === 'binkx-browse') return { pkg, root: c.name.slice(0, -'package.json'.length) };
    } catch {}
  }
  return null;
}

// look inside a zip without installing it
function peekUpdate(zipPath) {
  try {
    const found = findPackage(readZip(fs.readFileSync(zipPath)));
    return found ? { version: found.pkg.version } : null;
  } catch { return null; }
}

function installUpdate(zipPath, userDataDir, currentVersion) {
  const files = readZip(fs.readFileSync(zipPath));
  const found = findPackage(files);
  if (!found) throw new Error("This zip isn't a Binkx Browse update.");
  const { pkg, root } = found;
  if (cmpVersions(pkg.version, currentVersion) <= 0) {
    return { ok: false, version: pkg.version, reason: `You already have version ${currentVersion}.` };
  }

  const updatesDir = path.join(userDataDir, 'updates');
  const dirName = 'app-' + pkg.version;
  const staging = path.join(updatesDir, dirName + '-staging');
  const target = path.join(updatesDir, dirName);
  fs.rmSync(staging, { recursive: true, force: true });
  fs.mkdirSync(staging, { recursive: true });

  for (const f of files) {
    if (!f.name.startsWith(root)) continue;
    const rel = f.name.slice(root.length);
    if (!rel || /^(node_modules|dist)\//.test(rel) || /\.bat$/i.test(rel)) continue;
    const out = path.resolve(staging, rel);
    if (!out.startsWith(path.resolve(staging) + path.sep)) continue; // no sneaky ../ paths
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, f.read());
  }
  if (!fs.existsSync(path.join(staging, 'main.js')) || !fs.existsSync(path.join(staging, 'ui', 'index.html'))) {
    fs.rmSync(staging, { recursive: true, force: true });
    throw new Error('This update is missing files.');
  }
  fs.rmSync(target, { recursive: true, force: true });
  fs.renameSync(staging, target);
  fs.writeFileSync(path.join(updatesDir, 'current.json'), JSON.stringify({ dir: dirName, version: pkg.version }));
  return { ok: true, version: pkg.version };
}

// delete old update folders that aren't in use any more
function cleanOldUpdates(userDataDir) {
  try {
    const updatesDir = path.join(userDataDir, 'updates');
    const cur = JSON.parse(fs.readFileSync(path.join(updatesDir, 'current.json'), 'utf8'));
    for (const d of fs.readdirSync(updatesDir)) {
      if (d.startsWith('app-') && d !== cur.dir) fs.rmSync(path.join(updatesDir, d), { recursive: true, force: true });
    }
  } catch {}
}

function resetToBuiltIn(userDataDir) {
  fs.rmSync(path.join(userDataDir, 'updates'), { recursive: true, force: true });
}

module.exports = { readZip, peekUpdate, installUpdate, cleanOldUpdates, resetToBuiltIn, cmpVersions };
