// Copyright (c) 2026 Phoenix Harvey
// SPDX-License-Identifier: MIT
//
// Local preview harness: runs the real Code.gs against in-memory mocks of the
// Apps Script services, so the pages can be tested in a browser without deploying.
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const PORT = process.env.PORT || 8787;

const props = {};
const ctx = {
  console, JSON, Date,
  PropertiesService: { getScriptProperties: () => ({
    getProperty: k => (k in props ? props[k] : null),
    setProperty: (k, v) => { props[k] = v; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  CacheService: { getScriptCache: () => ({ get: () => null, put() {} }) },
  Utilities: { base64Encode: b => Buffer.from(b).toString('base64') },
  // fake headshot folder: two SVG "photos" so the photo path can be exercised
  DriveApp: { getFolderById: () => ({ getFiles: () => {
    const mk = (n, c) => ({ getName: () => n, getThumbnail: () => ({ getContentType: () => 'image/svg+xml',
      getBytes: () => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260"><rect width="200" height="260" fill="${c}"/><circle cx="100" cy="95" r="52" fill="#e8b98f"/><rect x="40" y="160" width="120" height="100" rx="40" fill="#34495e"/></svg>`) }) });
    const arr = [mk('Facilitator 1.png', '#8ecae6'), mk('Facilitator 3', '#ffb703')]; let i = 0;
    return { hasNext: () => i < arr.length, next: () => arr[i++] }; } }) },
  Session: { getActiveUser: () => ({ getEmail: () => global.WHO || '' }) },
  ScriptApp: { getService: () => ({ getUrl: () => `http://localhost:${PORT}/` }) },
};
const shim = `<script>window.google={script:{get run(){
  const h={};const mk=(ok,bad)=>new Proxy({}, {get:(_,fn)=>(...args)=>
    fetch('/rpc',{method:'POST',body:JSON.stringify({fn,args})}).then(r=>r.json())
      .then(j=>j.error?bad&&bad(new Error(j.error)):ok&&ok(j.result))});
  const o={withSuccessHandler:ok=>({withFailureHandler:bad=>mk(ok,bad)})};return o;}}};</script>`;

const read = n => fs.readFileSync(path.join(ROOT, n + '.html'), 'utf8');
function render(name, vars) {
  return read(name).replace(/<\?(!?)=([\s\S]*?)\?>/g, (_, raw, expr) => {
    const v = new Function(...Object.keys(vars), 'include', 'return (' + expr + ')')(
      ...Object.values(vars), n => read(n));
    return raw ? String(v) : String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  });
}
ctx.HtmlService = {
  XFrameOptionsMode: { ALLOWALL: 1 },
  createHtmlOutput: s => ({ html: s }),
  createHtmlOutputFromFile: n => ({ getContent: () => read(n) }),
  createTemplateFromFile: n => { const t = { evaluate() { return { html: render(n, Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v !== 'function'))),
    setTitle(s) { ctx.pageTitle = s; return this; }, addMetaTag() { return this; }, setXFrameOptionsMode() { return this; } }; } }; return t; },
};
// getContent on evaluate output
const origEval = null;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'Code.gs'), 'utf8'), ctx);

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'POST' && u.pathname === '/rpc') {
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      const { fn, args } = JSON.parse(b);
      let out;
      try { out = { result: ctx[fn](...args) }; } catch (e) { out = { error: String(e) }; }
      res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(out));
    });
    return;
  }
  const p = Object.fromEntries(u.searchParams);
  if ('as' in p) global.WHO = p.as;   // preview only: pretend to be this signed-in user
  const out = ctx.doGet({ parameter: p });
  const html = (out.html || '').replace('<head>', '<head><title>' + (ctx.pageTitle || '') + '</title>' + shim);
  res.setHeader('content-type', 'text/html; charset=utf-8'); res.end(html);
}).listen(PORT, () => console.log('preview on http://localhost:' + PORT));
