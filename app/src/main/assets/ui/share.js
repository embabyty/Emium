/* =========================================================
   Binkx Link — send tabs, text and files (up to 10 GB) between your Binkx devices.
   Works anywhere: messages go through the free ntfy.sh relay, end-to-end encrypted
   with a key only devices signed into the same Google account can work out.
   Shared by Binkx for Windows and Binkx for Android.
   ========================================================= */
'use strict';
window.BinkxShare = (() => {
  const RELAY = 'https://ntfy.sh/';
  const enc = new TextEncoder(), dec = new TextDecoder();
  let topic = null, key = null, es = null, me = null, opts = null, helloTimer = null, retry = 0;
  const devices = new Map(); // deviceId -> { id, name, platform, seen }
  let removed = {}; try { removed = JSON.parse(localStorage.getItem('binkx:link-removed') || '{}'); } catch (e) {}
  const seenIds = new Set(JSON.parse(localStorage.getItem('binkx:share-seen') || '[]'));
  const startedAt = Math.floor(Date.now() / 1000);

  const b64 = (buf) => { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const sha = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));
  const hex = (u8) => [...u8].map((x) => x.toString(16).padStart(2, '0')).join('');

  async function encrypt(bytes) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
    return out;
  }
  async function decrypt(bytes) {
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12)));
  }
  const zip = async (u8, mode) => {
    if (!window.CompressionStream) return u8;
    const st = new Blob([u8]).stream().pipeThrough(mode === 'c' ? new CompressionStream('deflate-raw') : new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(st).arrayBuffer());
  };
  const sealJson = async (obj) => {
    const raw = enc.encode(JSON.stringify(obj));
    const z = await zip(raw, 'c');
    return (z !== raw ? 'z' : '') + b64(await encrypt(z));
  };
  const openJson = async (s) => {
    if (s[0] === 'z') return JSON.parse(dec.decode(await zip(await decrypt(unb64(s.slice(1))), 'd')));
    return JSON.parse(dec.decode(await decrypt(unb64(s))));
  };

  function remember(id) {
    seenIds.add(id);
    const arr = [...seenIds].slice(-300);
    localStorage.setItem('binkx:share-seen', JSON.stringify(arr));
  }

  async function publish(obj) {
    const body = await sealJson({ ...obj, from: me.id, fromName: me.name, platform: me.platform, at: Date.now() });
    const r = await fetch(RELAY + topic, { method: 'POST', body });
    if (!r.ok) throw new Error('Relay said ' + r.status);
  }

  async function onEvent(ev) {
    let msg;
    try { msg = JSON.parse(ev.data); } catch { return; }
    if (msg.event !== 'message' || !msg.message || seenIds.has(msg.id)) return;
    let data;
    try { data = await openJson(msg.message); } catch { return; } // not ours / tampered
    if (!data || data.from === me.id) return;
    if (removed[data.from] && msg.time * 1000 <= removed[data.from]) return; // removed device — only comes back if it's used again
    devices.set(data.from, { id: data.from, name: data.fromName, platform: data.platform, seen: msg.time * 1000 });
    opts.onDevices && opts.onDevices(list());
    if (data.type === 'hello') return;
    if (data.to && data.to !== 'all' && data.to !== me.id) return;
    if (msg.time < startedAt - 600) { remember(msg.id); return; } // don't replay old stuff on start-up
    remember(msg.id);
    if (data.type === 'rtc') { onRtc(data).catch((e) => opts.onError && opts.onError('Transfer failed: ' + e.message)); return; }
    if (data.type === 'file') {
      if (!msg.attachment || !msg.attachment.url) return;
      try {
        const res = await fetch(msg.attachment.url);
        const bytes = await decrypt(new Uint8Array(await res.arrayBuffer()));
        opts.onFile && opts.onFile({ ...data, bytes });
      } catch (e) { opts.onError && opts.onError('Couldn’t receive ' + (data.name || 'a file')); }
      return;
    }
    opts.onMessage && opts.onMessage(data);
  }

  /* ---------- big files: straight from device to device (WebRTC, encrypted by DTLS), up to 10 GB ----------
     The relay only carries the tiny "handshake" messages; the file itself never touches a server. */
  const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
  const CHUNK = 64 * 1024;
  const peers = new Map(); // tid -> { pc, file, to }
  const waitIce = (pc) => new Promise((res) => {
    if (pc.iceGatheringState === 'complete') return res();
    const t = setTimeout(res, 4000);
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } });
  });
  const report = (o) => opts.onTransfer && opts.onTransfer(o);
  // trim the connection info to what's needed (IPv4 UDP routes only) so it always fits in one relay message
  const slim = (sdp) => sdp.split('\r\n').filter((l) => {
    if (!l.startsWith('a=candidate:')) return l !== '';
    const f = l.split(' ');
    return (f[2] || '').toLowerCase() === 'udp' && !(f[4] || '').includes(':'); // UDP + IPv4 (or same-network .local) only
  }).join('\r\n') + '\r\n';
  async function sendBig(file, to) {
    const tid = crypto.getRandomValues(new Uint32Array(2)).join('');
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const ch = pc.createDataChannel('binkx-file', { ordered: true });
    ch.binaryType = 'arraybuffer';
    peers.set(tid, { pc, file, to });
    const info = { tid, dir: 'out', name: file.name || 'file', size: file.size, done: 0, state: 'waiting', peer: (devices.get(to) || {}).name || 'your device' };
    report(info);
    ch.onopen = async () => {
      info.state = 'sending'; report(info);
      ch.bufferedAmountLowThreshold = 4 * CHUNK;
      for (let off = 0; off < file.size; off += CHUNK) {
        if (ch.readyState !== 'open') { info.state = 'failed'; report(info); return; }
        if (ch.bufferedAmount > 16 * CHUNK) await new Promise((r) => { ch.onbufferedamountlow = r; });
        ch.send(await file.slice(off, off + CHUNK).arrayBuffer());
        info.done = Math.min(file.size, off + CHUNK);
        if ((off / CHUNK) % 32 === 0) report(info);
      }
      ch.send('done');
      info.done = file.size; info.state = 'done'; report(info);
      setTimeout(() => { pc.close(); peers.delete(tid); }, 4000);
    };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { info.state = 'failed'; report(info); } };
    await pc.setLocalDescription(await pc.createOffer());
    await waitIce(pc);
    await publish({ type: 'rtc', sub: 'offer', tid, to, sdp: slim(pc.localDescription.sdp), name: info.name, size: file.size, mime: file.type || 'application/octet-stream' });
    setTimeout(() => { if (info.state === 'waiting') { info.state = 'failed'; info.error = 'Your other device didn’t answer — is Binkx open on it?'; report(info); pc.close(); } }, 60000);
  }
  async function onRtc(d) {
    if (d.sub === 'answer') {
      const p = peers.get(d.tid);
      if (p) await p.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp });
      return;
    }
    if (d.sub !== 'offer' || !opts.createSink) return;
    const info = { tid: d.tid, dir: 'in', name: d.name, size: d.size, done: 0, state: 'receiving', peer: d.fromName };
    const sink = await opts.createSink({ name: d.name, size: d.size, mime: d.mime });
    const pc = new RTCPeerConnection({ iceServers: ICE });
    let queue = Promise.resolve(), n = 0;
    pc.ondatachannel = (e) => {
      const ch = e.channel; ch.binaryType = 'arraybuffer';
      report(info);
      ch.onmessage = (m) => {
        if (typeof m.data === 'string') {
          queue = queue.then(() => sink.close()).then((where) => { info.state = 'done'; info.done = info.size; info.where = where; report(info); pc.close(); });
          return;
        }
        const chunk = new Uint8Array(m.data);
        queue = queue.then(() => sink.write(chunk));
        info.done += chunk.length;
        if (++n % 32 === 0) report(info);
      };
    };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && info.state !== 'done') { info.state = 'failed'; report(info); sink.abort && sink.abort(); } };
    await pc.setRemoteDescription({ type: 'offer', sdp: d.sdp });
    await pc.setLocalDescription(await pc.createAnswer());
    await waitIce(pc);
    await publish({ type: 'rtc', sub: 'answer', tid: d.tid, to: d.from, sdp: slim(pc.localDescription.sdp) });
  }

  function connect() {
    if (es) es.close();
    es = new EventSource(RELAY + topic + '/sse?since=12h');
    es.onmessage = onEvent;
    es.onopen = () => { retry = 0; opts.onStatus && opts.onStatus('online'); };
    es.onerror = () => {
      opts.onStatus && opts.onStatus('offline');
      es.close();
      setTimeout(connect, Math.min(30000, 2000 * 2 ** retry++));
    };
  }

  function list() {
    return [...devices.values()].sort((a, b) => b.seen - a.seen);
  }

  return {
    /** start sharing for a signed-in account. account.sub = stable Google account id */
    async start(account, device, callbacks) {
      this.stop();
      opts = callbacks || {};
      me = device;
      const t = await sha('binkx-share-v1|' + account.sub);
      topic = 'binkx_' + hex(t).slice(0, 40);
      key = await crypto.subtle.importKey('raw', await sha('binkx-key-v1|' + account.sub + '|' + account.email), 'AES-GCM', false, ['encrypt', 'decrypt']);
      connect();
      const hello = () => publish({ type: 'hello' }).catch(() => {});
      hello();
      helloTimer = setInterval(hello, 20 * 60 * 1000);
    },
    stop() {
      if (es) es.close();
      es = null; topic = null; key = null;
      clearInterval(helloTimer);
      devices.clear();
    },
    get ready() { return !!topic; },
    devices: list,
    /** forget an old device; it only reappears if it's opened and signed in again */
    forget(id) {
      removed[id] = Date.now(); devices.delete(id);
      try { localStorage.setItem('binkx:link-removed', JSON.stringify(removed)); } catch (e) {}
      opts.onDevices && opts.onDevices(list());
    },
    sendTab(url, title, to = 'all') { return publish({ type: 'tab', url, title, to }); },
    sendText(text, to = 'all') { return publish({ type: 'text', text: String(text).slice(0, 2500), to }); },
    /** file: Blob/File, up to 10 GB. Small files go through the relay; big ones go straight device-to-device. */
    MAX_FILE: 10 * 1024 ** 3,
    async sendFile(file, to = 'all') {
      if (file.size > 10 * 1024 ** 3) throw new Error('Files up to 10 GB can be sent');
      if (file.size > 12 * 1024 * 1024) {
        if (to === 'all') { const l = list(); if (l.length !== 1) throw new Error('Pick which device to send big files to'); to = l[0].id; }
        return sendBig(file, to);
      }
      const bytes = await encrypt(new Uint8Array(await file.arrayBuffer()));
      const meta = await sealJson({ type: 'file', name: file.name || 'file', mime: file.type || 'application/octet-stream', size: file.size, to, from: me.id, fromName: me.name, platform: me.platform, at: Date.now() });
      const r = await fetch(RELAY + topic, { method: 'PUT', body: bytes, headers: { Filename: 'binkx.bin', Message: meta } });
      if (!r.ok) throw new Error('Relay said ' + r.status);
    }
  };
})();

/* Google ID token → profile (no secrets in here; the token came straight from Google) */
window.parseIdToken = (jwt) => {
  try {
    const p = JSON.parse(decodeURIComponent(escape(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
    return { sub: p.sub, email: p.email, name: p.name || p.email, picture: p.picture || '' };
  } catch { return null; }
};
