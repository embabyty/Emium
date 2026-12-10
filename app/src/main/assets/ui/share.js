/* =========================================================
   Binkx Share — send tabs, text and files between your Binkx devices.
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
  const sealJson = async (obj) => b64(await encrypt(enc.encode(JSON.stringify(obj))));
  const openJson = async (s) => JSON.parse(dec.decode(await decrypt(unb64(s))));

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
    devices.set(data.from, { id: data.from, name: data.fromName, platform: data.platform, seen: msg.time * 1000 });
    opts.onDevices && opts.onDevices(list());
    if (data.type === 'hello') return;
    if (data.to && data.to !== 'all' && data.to !== me.id) return;
    if (msg.time < startedAt - 600) { remember(msg.id); return; } // don't replay old stuff on start-up
    remember(msg.id);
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
    sendTab(url, title, to = 'all') { return publish({ type: 'tab', url, title, to }); },
    sendText(text, to = 'all') { return publish({ type: 'text', text: String(text).slice(0, 2500), to }); },
    /** file: Blob/File. Max ~14 MB (relay limit) */
    async sendFile(file, to = 'all') {
      if (file.size > 14 * 1024 * 1024) throw new Error('Files up to 14 MB can be sent');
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
