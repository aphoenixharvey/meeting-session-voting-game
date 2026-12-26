/**
 * Local preview: runs Code.gs in Node with small stand-ins for Apps Script.
 * Copyright (c) 2026 Phoenix Harvey
 * SPDX-License-Identifier: MIT
 *
 *   PORT=8791 node preview/server.js
 *   http://localhost:8791/?page=vote&r=team-a
 *   http://localhost:8791/?page=admin&as=admin1@example.com
 *
 * State lives in memory, so stopping the server resets the game.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PORT = Number(process.env.PORT) || 8791;
const ROOT = path.join(__dirname, '..');
const BASE = `http://localhost:${PORT}/`;
const props = {};
let user = '';

const read = (name) => fs.readFileSync(path.join(ROOT, name + '.html'), 'utf8');

function output(html) {
  return {
    title: '', metas: [],
    getContent() { return html; },
    setTitle(t) { this.title = t; return this; },
    addMetaTag(n, c) { this.metas.push([n, c]); return this; }
  };
}

function load() {
  const ctx = vm.createContext({
    console,
    Session: { getActiveUser: () => ({ getEmail: () => user }) },
    ScriptApp: { getService: () => ({ getUrl: () => BASE }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (k) => (k in props ? props[k] : null),
      setProperty: (k, v) => { props[k] = v; }
    }) },
    HtmlService: {
      createHtmlOutputFromFile: (n) => output(read(n)),
      createTemplateFromFile: (n) => ({
        evaluate() {
          const vars = Object.assign({}, this);
          delete vars.evaluate;
          return output(read(n).replace(/<\?!=([\s\S]*?)\?>/g, (_, code) => {
            ctx.__v = vars;
            return vm.runInContext(`with (__v) { (${code}) }`, ctx);
          }));
        }
      })
    }
  });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'Code.gs'), 'utf8'), ctx, { filename: 'Code.gs' });
  return ctx;
}

// Browser stand-in for google.script.run
const shim = (as) => `<script>
window.google={script:{get run(){
  const make=(ok,bad)=>new Proxy({},{get(_,name){
    if(name==='withSuccessHandler')return f=>make(f,bad);
    if(name==='withFailureHandler')return f=>make(ok,f);
    return (...args)=>{fetch('/rpc',{method:'POST',body:JSON.stringify({fn:name,args,as:${JSON.stringify(as).replace(/</g, '\\u003c')}})})
      .then(async r=>{const j=await r.json();if(!r.ok)throw new Error(j.error);return j.value})
      .then(v=>ok&&ok(v),e=>bad&&bad(e));};
  }});
  return make();
}}};
</script>`;

http.createServer((req, res) => {
  const url = new URL(req.url, BASE);
  if (req.method === 'POST' && url.pathname === '/rpc') {
    let body = '';
    req.on('data', (d) => { body += d; });
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json');
      try {
        const { fn, args, as } = JSON.parse(body);
        const ctx = load();
        if (/_$/.test(fn) || !/^\w+$/.test(fn) || !vm.runInContext(`typeof ${fn} === 'function'`, ctx)) throw new Error('Not callable: ' + fn);
        user = as || '';
        res.end(JSON.stringify({ value: ctx[fn](...args) }));
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: String(err.message || err) }));
      }
    });
    return;
  }
  if (url.pathname === '/favicon.ico') { res.statusCode = 204; res.end(); return; }
  if (url.pathname !== '/') { res.statusCode = 404; res.end(); return; }

  // ?as= picks who you are signed in as; a cookie keeps it while you click between tabs.
  const cookie = /(?:^|; )as=([^;]*)/.exec(req.headers.cookie || '');
  user = url.searchParams.has('as') ? url.searchParams.get('as') : (cookie ? decodeURIComponent(cookie[1]) : 'guest@example.com');
  try {
    const out = load().doGet({ parameter: Object.fromEntries(url.searchParams) });
    const metas = out.metas.map(([n, c]) => `<meta name="${n}" content="${c}">`).join('');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Set-Cookie', `as=${encodeURIComponent(user)}; Path=/; SameSite=Lax`);
    res.end(out.getContent().replace('<head>', () => `<head><title>${out.title}</title>${metas}${shim(user)}`));
  } catch (err) {
    res.statusCode = 500;
    res.end(String(err.stack || err));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Preview on ${BASE}?page=vote&r=team-a`));
