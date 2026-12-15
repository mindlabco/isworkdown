/*!
 * Is Work Down? status embed - https://isworkdown.com/embed/
 * Free. No tracking. Paste on any page that allows scripts:
 *
 *   <div class="isworkdown" data-apps="teams,outlook,files" data-theme="light" data-layout="list" data-title="Microsoft 365 status"></div>
 *   <script src="https://isworkdown.com/embed.js" async></script>
 *
 * Options (all optional):
 *   data-apps    app ids, comma separated (see https://isworkdown.com/apps.json). Default: all work apps.
 *   data-group   work, power, copilot or dev (used when data-apps is empty)
 *   data-theme   light (default), dark or auto
 *   data-layout  list (default), grid or badge
 *   data-title   heading text
 *   data-detail  "0" hides the "what to do" line on problems
 * Refreshes every 5 minutes. Styles live in a shadow root, so they never clash with your page.
 */
(function () {
  var me = document.currentScript;
  var BASE = (me && me.src ? new URL('.', me.src).href : 'https://isworkdown.com/');
  var RANK = { ok: 0, warn: 1, bad: 2 }, WORD = { ok: 'Working', warn: 'Having problems', bad: 'Down' }, SYM = { ok: '\u2713', warn: '!', bad: '\u2715' };
  var CSS = ':host{all:initial;display:block}*{box-sizing:border-box}' +
    '.w{--bg:#fff;--row:#f6f6f8;--ink:#17191f;--soft:#5d6372;--line:#e7e8ed;font:400 15px/1.4 "Segoe UI",system-ui,-apple-system,sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:14px;display:grid;gap:10px}' +
    '.w.dark{--bg:#1b1e26;--row:#14161c;--ink:#eceef2;--soft:#a8afbe;--line:#2a2e3a}' +
    '@media (prefers-color-scheme:dark){.w.auto{--bg:#1b1e26;--row:#14161c;--ink:#eceef2;--soft:#a8afbe;--line:#2a2e3a}}' +
    '.hd{display:flex;align-items:center;gap:10px}.hd i{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:800 15px sans-serif;font-style:normal;background:#a8afbe}' +
    '.hd b{display:block;font-size:16px}.hd span{font-size:13px;color:var(--soft)}' +
    '.list{display:grid;gap:6px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px}' +
    '.r{display:flex;align-items:center;gap:10px;background:var(--row);border-radius:10px;padding:8px 10px;color:inherit;text-decoration:none}' +
    '.d{flex:none;width:12px;height:12px;border-radius:50%}.n{font-weight:600}.s{margin-left:auto;font-size:13px;color:var(--soft);text-align:right}' +
    '.warn .s,.bad .s{color:var(--ink);font-weight:600}.x{display:block;font-size:12.5px;font-weight:400;color:var(--soft);margin-top:2px}' +
    '.ok .d,.hd.ok i{background:#3cc47d;color:#0b2a18}.warn .d,.hd.warn i{background:#ff8a3d;color:#1b1208}.bad .d,.hd.bad i{background:#e5484d;color:#fff}' +
    '.ft{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:var(--soft)}.ft a{color:inherit}' +
    '.badge .rows,.badge .ft{display:none}a:focus-visible{outline:3px solid #ff8a3d;outline-offset:2px}';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ago(t) { var m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.floor(m / 60) + ' h ago'; }
  var appsP = fetch(BASE + 'apps.json').then(function (r) { return r.json(); });
  function mount(el) {
    if (el.__iwd) return; el.__iwd = true;
    var root = el.attachShadow ? el.attachShadow({ mode: 'open' }) : el;
    var o = { apps: el.getAttribute('data-apps') || '', group: el.getAttribute('data-group') || 'work', theme: el.getAttribute('data-theme') || 'light', layout: el.getAttribute('data-layout') || 'list', title: el.getAttribute('data-title') || 'Microsoft 365 status', detail: el.getAttribute('data-detail') !== '0' };
    root.innerHTML = '<style>' + CSS + '</style><div class="w ' + esc(o.theme) + ' ' + (o.layout === 'badge' ? 'badge' : '') + '" aria-live="polite"><div class="hd"><i aria-hidden="true">\u2026</i><div><b>Checking status\u2026</b><span>Is Work Down?</span></div></div><div class="rows ' + (o.layout === 'grid' ? 'grid' : 'list') + '"></div><div class="ft"><span class="u"></span><a href="https://isworkdown.com/status/" target="_blank" rel="noopener">Details at isworkdown.com</a></div></div>';
    var q = function (s) { return root.querySelector(s); };
    function load() {
      Promise.all([appsP, fetch(BASE + 'status.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); })]).then(function (res) {
        var A = res[0].apps, s = res[1].services || {};
        var ids = o.apps.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
        var list = ids.length ? ids.map(function (id) { return A.filter(function (a) { return a.id === id; })[0]; }).filter(Boolean) : A.filter(function (a) { return a.group === o.group; });
        var st = function (a) { return s[a.id] && RANK[s[a.id].status] != null ? s[a.id].status : 'ok'; };
        var sorted = list.slice().sort(function (x, y) { return RANK[st(y)] - RANK[st(x)] || list.indexOf(x) - list.indexOf(y); });
        var bad = list.filter(function (a) { return st(a) === 'bad'; }), warn = list.filter(function (a) { return st(a) === 'warn'; });
        var lvl = bad.length ? 'bad' : warn.length ? 'warn' : 'ok', n = bad.length + warn.length;
        q('.hd').className = 'hd ' + lvl; q('.hd i').textContent = SYM[lvl];
        q('.hd b').textContent = lvl === 'ok' ? o.title + ': nothing is down' : n + (n === 1 ? ' app has' : ' apps have') + ' problems';
        q('.hd span').textContent = lvl === 'ok' ? 'All ' + list.length + ' apps are working' : bad.concat(warn).map(function (a) { return a.name; }).slice(0, 3).join(', ') + (n > 3 ? '\u2026' : '');
        q('.rows').innerHTML = sorted.map(function (a) {
          var k = st(a);
          return '<a class="r ' + k + '" href="https://isworkdown.com/status/" target="_blank" rel="noopener"><span class="d" aria-hidden="true"></span><span class="n">' + esc(a.name) + (k !== 'ok' && o.detail && o.layout !== 'grid' ? '<span class="x">' + esc(a[k][1]) + '</span>' : '') + '</span><span class="s">' + WORD[k] + '</span></a>';
        }).join('');
        q('.u').textContent = 'Checked ' + ago(res[1].checked);
      }).catch(function () { q('.hd b').textContent = 'Status is unavailable right now'; q('.hd span').textContent = 'Open isworkdown.com for the latest'; });
    }
    load(); setInterval(load, 5 * 60000);
  }
  function scan() { Array.prototype.forEach.call(document.querySelectorAll('.isworkdown,[data-isworkdown]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  window.IsWorkDown = { mount: mount, scan: scan };
})();
