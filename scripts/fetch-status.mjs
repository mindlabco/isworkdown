// Builds status.json from Microsoft's official sources.
// M365: Microsoft Graph service health (app registration with ServiceHealth.Read.All, application permission).
// Azure: the public Azure status RSS feed (lists only active incidents).
import { writeFile, readFile, mkdir } from 'node:fs/promises';

const { TENANT_ID, CLIENT_ID, CLIENT_SECRET } = process.env;
const SITE = process.argv[2] || 'site';
const OUT = SITE + '/status.json';

// Which Microsoft service names feed each app on the page.
const MAP = {
  teams:   ['Microsoft Teams'],
  outlook: ['Exchange Online', 'Outlook.com'],
  files:   ['SharePoint Online', 'OneDrive for Business', 'Microsoft OneDrive'],
  office:  ['Microsoft 365 apps', 'Office for the web', 'Microsoft 365 for the web', 'Microsoft 365 suite'],
  copilot: ['Microsoft Copilot (Microsoft 365)', 'Microsoft 365 Copilot', 'Microsoft 365 Copilot Chat'],
  signin:  ['Microsoft Entra', 'Microsoft Entra ID', 'Azure Active Directory', 'Identity Service'],
  powerbi: ['Power BI', 'Microsoft Fabric'],
  'pp-apps':      ['Power Apps', 'Power Apps in Microsoft 365'],
  'pp-automate':  ['Power Automate', 'Microsoft Power Automate', 'Microsoft Power Automate in Microsoft 365'],
  'pp-dataverse': ['Microsoft Dataverse', 'Dataverse'],
  'pp-pages':     ['Power Pages', 'Microsoft Power Pages'],
  'pp-admin':     ['Power Platform', 'Power Platform admin center', 'Microsoft Power Platform'],
  intune:  ['Microsoft Intune'],
};
const lc = s => String(s || '').toLowerCase();

// Signs in without any stored secret: GitHub proves who it is (OIDC), Entra trusts this repo
// through a federated credential on the app registration.
async function githubToken() {
  const { ACTIONS_ID_TOKEN_REQUEST_URL: u, ACTIONS_ID_TOKEN_REQUEST_TOKEN: k } = process.env;
  if (!u || !k) throw new Error('No GitHub OIDC token. The workflow needs "id-token: write".');
  const r = await fetch(u + '&audience=api://AzureADTokenExchange', { headers: { Authorization: 'Bearer ' + k } });
  if (!r.ok) throw new Error('GitHub OIDC token failed: ' + r.status);
  return (await r.json()).value;
}

async function token() {
  const body = { client_id: CLIENT_ID, scope: 'https://graph.microsoft.com/.default', grant_type: 'client_credentials' };
  if (CLIENT_SECRET) body.client_secret = CLIENT_SECRET;
  else Object.assign(body, { client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer', client_assertion: await githubToken() });
  const r = await fetch(`https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`, { method: 'POST', body: new URLSearchParams(body) });
  if (!r.ok) throw new Error('Sign-in to Graph failed: ' + r.status + ' ' + await r.text());
  return (await r.json()).access_token;
}

async function graph(t, url) {
  const items = [];
  while (url) {
    const r = await fetch(url, { headers: { Authorization: 'Bearer ' + t } });
    if (!r.ok) throw new Error('Graph ' + r.status + ' ' + await r.text());
    const j = await r.json();
    items.push(...(j.value || []));
    url = j['@odata.nextLink'];
  }
  return items;
}

const clean = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[ \t]+/g, ' ').trim();

async function azure() {
  try {
    const r = await fetch('https://azure.status.microsoft/en-us/status/feed/');
    if (!r.ok) throw new Error(r.status);
    const xml = await r.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
      const get = tag => clean((m[1].match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`)) || [])[1]);
      return { title: get('title'), detail: get('description').slice(0, 1200), date: get('pubDate') };
    });
    if (!items.length) return { status: 'ok' };
    const big = items.length > 2 || items.some(i => /outage|unable to access|widespread|multiple regions/i.test(i.title + ' ' + i.detail));
    return {
      status: big ? 'bad' : 'warn',
      since: items.map(i => new Date(i.date)).filter(d => !isNaN(d)).sort((a, b) => a - b)[0]?.toISOString(),
      title: items.map(i => i.title).join(' · '),
      detail: items[0].detail,
    };
  } catch (e) {
    console.warn('Azure feed check failed:', e.message);
    return { status: 'ok', note: 'azure-feed-unavailable' };
  }
}

// Azure: incidents Microsoft has written up on its public history page (open or fixed). Read as text, so a page redesign doesn't break it.
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December';
let azHistCache = null;
function parseAzureText(text) {
  const lines = text.split('\n');
  const out = new Map();
  lines.forEach((line, n) => {
    const m = line.match(/Tracking ID[:\s]*([A-Z0-9]{3,5}-[A-Z0-9]{2,5})/);
    if (!m || out.has(m[1])) return;
    const id = m[1];
    let title = line.replace(/\(?\s*Tracking ID[:\s]*[A-Z0-9-]+\s*\)?/, '').trim();
    if (!title) title = (lines[n - 1] || '').trim();
    const dateLine = lines.slice(Math.max(0, n - 3), n).reverse().find(l => /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(l.trim()));
    const year = dateLine ? dateLine.trim().slice(-4) : String(new Date().getUTCFullYear());
    const mitigated = /^(Mitigated|Resolved)\b/i.test(title) || /Post Incident Review/i.test(title);
    title = title.replace(/^(Mitigated|Resolved|Active|Investigating)\s*[-–—:]\s*/i, '')
      .replace(/^(Preliminary |Final )?Post Incident Review \(PIR\)\s*[–—-]\s*/i, '').replace(/\s*[–—-]\s*$/, '').replace(/^Azure\s+/i, '').trim();
    const body = lines.slice(n + 1, n + 12).join(' ');
    const D = `(\\d{1,2} (?:${MONTHS})(?: \\d{4})?)`;
    const bw = body.match(new RegExp(`Between (?:approximately )?(\\d{1,2}:\\d{2})(?: UTC)?(?: on ${D})?(?: and (?:approximately )?(\\d{1,2}:\\d{2})(?: UTC)?(?: on ${D})?)?`));
    const at = (hm, d) => { if (!hm || !d) return null; const dd = /\d{4}$/.test(d) ? d : `${d} ${year}`; const x = new Date(`${dd} ${hm} UTC`); return isNaN(x) ? null : x; };
    let since = null, fixed = null;
    if (bw) { since = at(bw[1], bw[2] || bw[4]); fixed = at(bw[3], bw[4] || bw[2]); }
    if (!since && dateLine) { const [mo, da, yr] = dateLine.trim().split('/'); since = new Date(Date.UTC(+yr, mo - 1, +da, 12)); }
    if (!since || !title) return;
    const big = /outage|multiple regions|unable to access|widespread/i.test(title + ' ' + body.slice(0, 600));
    out.set(id, { id: 'azure-' + id, apps: ['azure'], title, state: mitigated || fixed ? 'fixed' : 'open',
      since: since.toISOString(), fixed: fixed ? fixed.toISOString() : null, level: big ? 'bad' : 'warn' });
  });
  return [...out.values()];
}
async function azureHistory() {
  if (azHistCache) return azHistCache;
  try {
    const r = await fetch('https://azure.status.microsoft/en-us/status/history/');
    if (!r.ok) throw new Error(r.status);
    const html = await r.text();
    const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<\/(h[1-6]|p|div|li|tr|section|article|span|option)>|<br\s*\/?>/gi, '\n')
      .split('\n').map(clean).filter(Boolean).join('\n');
    azHistCache = parseAzureText(text);
  } catch (e) { console.warn('Azure history check failed:', e.message); azHistCache = []; }
  return azHistCache;
}

if (!TENANT_ID || !CLIENT_ID) {
  console.log('TENANT_ID / CLIENT_ID not set yet. Publishing sample data.');
  await writeFile(OUT, await readFile('status.json'));
  await writeFile(SITE + '/history.json', await readFile('history.json'));
  process.exit(0);
}
const t = await token();
const overview = await graph(t, 'https://graph.microsoft.com/v1.0/admin/serviceAnnouncement/healthOverviews');
let issues;
try {
  issues = await graph(t, "https://graph.microsoft.com/v1.0/admin/serviceAnnouncement/issues?$filter=isResolved eq false");
} catch {
  issues = (await graph(t, 'https://graph.microsoft.com/v1.0/admin/serviceAnnouncement/issues')).filter(i => !i.isResolved);
}

console.log('Microsoft says:', overview.map(o => `${o.service}=${o.status}`).join(' | '));
console.log('Open incidents:', issues.filter(i => i.classification === 'incident').map(i => `${i.service}: ${i.id} ${i.status} ${i.title}`).join(' || ') || 'none');
const known = new Set(Object.values(MAP).flat().map(lc));
const unmatched = overview.map(o => o.service).filter(s => !known.has(lc(s)));
if (unmatched.length) console.log('Service names not on the page (fine to ignore):', unmatched.join(', '));

const services = {};
for (const [id, names] of Object.entries(MAP)) {
  const set = new Set(names.map(lc));
  // Calm rule: Microsoft marks a service "degraded" even for minor advisories.
  // Yellow only when there is an open incident (real user impact); red only for a service interruption.
  const live = issues.filter(i => set.has(lc(i.service)) && i.classification === 'incident')
    .sort((a, b) => new Date(b.lastModifiedDateTime) - new Date(a.lastModifiedDateTime));
  const interrupted = live.some(i => i.status === 'serviceInterruption') ||
    overview.some(o => set.has(lc(o.service)) && o.status === 'serviceInterruption' && live.length);
  const status = interrupted ? 'bad' : live.length ? 'warn' : 'ok';
  const top = live[0];
  services[id] = status === 'ok' ? { status } : {
    status,
    since: top?.startDateTime,
    updated: top?.lastModifiedDateTime,
    title: top ? `${top.id} - ${top.title}` : '',
    detail: clean(top?.impactDescription).slice(0, 1200),
    more: live.length > 1 ? live.length - 1 : 0,
  };
}
services.azure = await azure();

// ---- Copilot everywhere ----
// "own": Microsoft service names that are Copilot itself. "scan": services whose open incidents count when they mention the pattern.
const COPILOT = {
  'cp-teams':    { scan: ['Microsoft Teams'] },
  'cp-outlook':  { scan: ['Exchange Online', 'Outlook.com'] },
  'cp-office':   { scan: ['Microsoft 365 apps', 'Office for the web', 'Microsoft 365 for the web', 'Microsoft 365 suite'] },
  'cp-files':    { scan: ['SharePoint Online', 'OneDrive for Business', 'Microsoft OneDrive'] },
  'cp-studio':   { own: ['Microsoft Copilot Studio', 'Copilot Studio'], scan: ['Microsoft Copilot (Power Platform)', 'Power Apps', 'Power Platform', 'Power Automate', 'Microsoft Power Automate', 'Microsoft Dataverse'], re: /copilot studio|agent/i },
  'cp-power':    { own: ['Microsoft Copilot (Power Platform)'], scan: ['Power Apps', 'Power Apps in Microsoft 365', 'Power Platform', 'Power Automate', 'Microsoft Power Automate', 'Microsoft Dataverse', 'Power BI'] },
  'cp-security': { own: ['Microsoft Security Copilot', 'Security Copilot', 'Microsoft Copilot for Security'], scan: ['Microsoft Defender XDR', 'Microsoft Purview', 'Microsoft Entra', 'Microsoft Intune'] },
  'cp-dynamics': { scan: ['Dynamics 365 Apps', 'Dynamics 365 Business Central'] },
};
for (const [id, c] of Object.entries(COPILOT)) {
  const own = new Set((c.own || []).map(lc)), scan = new Set((c.scan || []).map(lc)), re = c.re || /copilot/i;
  const hit = issues.filter(i => i.classification === 'incident' && (own.has(lc(i.service)) ||
    (scan.has(lc(i.service)) && re.test(i.title + ' ' + clean(i.impactDescription)))))
    .sort((a, b) => new Date(b.lastModifiedDateTime) - new Date(a.lastModifiedDateTime));
  const status = hit.some(i => i.status === 'serviceInterruption') ? 'bad' : hit.length ? 'warn' : 'ok';
  const top = hit[0];
  services[id] = status === 'ok' ? { status } : { status, since: top.startDateTime, updated: top.lastModifiedDateTime,
    title: `${top.id} - ${top.title}`, detail: clean(top.impactDescription).slice(0, 1200), more: hit.length - 1 };
}
// ---- GitHub (Copilot + developer products), from GitHub's public status page ----
const spStatus = st => st === 'major_outage' ? 'bad' : (st && st !== 'operational') ? 'warn' : 'ok';
function fromStatuspage(sum, re) {
  const comps = (sum.components || []).filter(x => re.test(x.name));
  const inc = (sum.incidents || []).filter(x => (x.components || []).some(y => re.test(y.name)));
  let status = comps.reduce((w, c) => rank[spStatus(c.status)] > rank[w] ? spStatus(c.status) : w, 'ok');
  if (status === 'ok' && inc.length) status = 'warn';
  const bad = comps.find(c => c.status !== 'operational');
  return status === 'ok' ? { status } : { status, since: inc[0]?.created_at, updated: inc[0]?.updated_at,
    title: inc[0]?.name || `${bad?.name || 'A service'} is ${String(bad?.status || 'having problems').replace(/_/g, ' ')}`,
    detail: clean(inc[0]?.incident_updates?.[0]?.body || '').slice(0, 1200) };
}
const rank = { ok: 0, warn: 1, bad: 2 };
const GH = { 'cp-github': /copilot/i, 'dev-git': /^(git operations|pull requests|issues|api requests|webhooks)$/i, 'dev-actions': /^actions$/i,
  'dev-codespaces': /^codespaces$/i, 'dev-pages': /^pages$/i, 'dev-packages': /^packages$/i };
try {
  const g = await (await fetch('https://www.githubstatus.com/api/v2/summary.json')).json();
  for (const [id, re] of Object.entries(GH)) services[id] = fromStatuspage(g, re);
} catch (e) { console.warn('GitHub status check failed:', e.message); for (const id of Object.keys(GH)) services[id] = { status: 'ok' }; }
// npm, from its public status page
try {
  const n = await (await fetch('https://status.npmjs.org/api/v2/summary.json')).json();
  services['dev-npm'] = fromStatuspage(n, /.*/);
} catch (e) { console.warn('npm status check failed:', e.message); services['dev-npm'] = { status: 'ok' }; }
// ---- Azure DevOps, from its public health API ----
const ADO = { 'dev-ado-boards': 'Boards', 'dev-ado-repos': 'Repos', 'dev-ado-pipelines': 'Pipelines', 'dev-ado-artifacts': 'Artifacts' };
try {
  const d = await (await fetch('https://status.dev.azure.com/_apis/status/health?api-version=7.1-preview.1')).json();
  for (const [id, svc] of Object.entries(ADO)) {
    const sv = (d.services || []).find(x => lc(x.id) === lc(svc));
    const geos = (sv?.geographies || []).filter(g => /unhealthy|degraded/i.test(g.health));
    const status = geos.some(g => /unhealthy/i.test(g.health)) ? 'bad' : geos.length ? 'warn' : 'ok';
    services[id] = status === 'ok' ? { status } : { status,
      title: `Azure DevOps ${svc} is ${geos.some(g => /unhealthy/i.test(g.health)) ? 'unhealthy' : 'degraded'} in ${geos.map(g => g.name).join(', ')}`,
      detail: 'From status.dev.azure.com. Open it for the latest update.' };
  }
} catch (e) { console.warn('Azure DevOps status check failed:', e.message); for (const id of Object.keys(ADO)) services[id] = { status: 'ok' }; }



const now = new Date();
// ---- Known issues this week: real incidents (open or fixed) in the last 7 days, for the note under the lights ----
let recent = [];
const weekAgo = new Date(Date.now() - 7 * 864e5);
try {
  recent = await graph(t, `https://graph.microsoft.com/v1.0/admin/serviceAnnouncement/issues?$filter=startDateTime ge ${weekAgo.toISOString()}`);
} catch {
  try { recent = (await graph(t, 'https://graph.microsoft.com/v1.0/admin/serviceAnnouncement/issues')).filter(i => new Date(i.startDateTime) >= weekAgo); } catch { recent = []; }
}
const svcToApps = {};
for (const [id, names] of Object.entries(MAP)) for (const n of names) (svcToApps[lc(n)] ||= []).push(id);
const knownIssues = recent
  .filter(i => i.classification === 'incident' && svcToApps[lc(i.service)])
  .map(i => ({ id: i.id, apps: svcToApps[lc(i.service)], title: clean(i.title), state: i.isResolved ? 'fixed' : 'open',
    since: i.startDateTime, fixed: i.isResolved ? (i.endDateTime || i.lastModifiedDateTime) : null,
    level: /unable to access|outage|multiple (services|regions|connection)|cannot (sign|access)|widespread/i.test(i.title || '') ? 'bad' : 'warn' }))
  ;
const azPast = (await azureHistory()).filter(i => new Date(i.fixed || i.since) >= weekAgo || new Date(i.since) >= weekAgo);
console.log('Azure history (last 7 days):', azPast.map(i => i.id + ' ' + i.since).join(', ') || 'none');
if (services.azure && services.azure.status !== 'ok') knownIssues.push({ id: 'azure-live', apps: ['azure'], title: services.azure.title || 'Problem reported', state: 'open', since: services.azure.since || now.toISOString(), fixed: null, level: services.azure.status });
knownIssues.push(...azPast);
knownIssues.sort((a, b) => (a.state === b.state ? new Date(b.since) - new Date(a.since) : a.state === 'open' ? -1 : 1));
knownIssues.splice(12);
const out = { sample: false, checked: now.toISOString(), services, knownIssues };
await writeFile(OUT, JSON.stringify(out, null, 2));
console.log('Wrote', OUT, Object.entries(services).map(([k, v]) => `${k}:${v.status}`).join(' '));

// ---- History (last 30 days, worst status per app per day) and change events. Saved in data/ and committed. ----
const NAMES = { 'cp-teams': 'Copilot in Teams', 'cp-outlook': 'Copilot in Outlook', 'cp-office': 'Copilot in Word, Excel and PowerPoint', 'cp-files': 'Copilot in SharePoint and OneDrive', 'cp-studio': 'Copilot Studio', 'cp-power': 'Copilot in Power Platform', 'cp-security': 'Security Copilot', 'cp-dynamics': 'Copilot in Dynamics 365', 'cp-github': 'GitHub Copilot', 'dev-git': 'GitHub repos and pull requests', 'dev-actions': 'GitHub Actions', 'dev-codespaces': 'GitHub Codespaces', 'dev-pages': 'GitHub Pages', 'dev-packages': 'GitHub Packages', 'dev-npm': 'npm', 'dev-ado-boards': 'Azure Boards', 'dev-ado-repos': 'Azure Repos', 'dev-ado-pipelines': 'Azure Pipelines', 'dev-ado-artifacts': 'Azure Artifacts', teams: 'Teams', outlook: 'Outlook and email', files: 'SharePoint and OneDrive', office: 'Word, Excel and PowerPoint', copilot: 'Microsoft 365 Copilot', signin: 'Signing in', 'pp-apps': 'Power Apps', 'pp-automate': 'Power Automate', 'pp-dataverse': 'Dataverse', 'pp-pages': 'Power Pages', 'pp-admin': 'Power Platform admin', powerbi: 'Power BI', intune: 'Devices', azure: 'Azure' };
const WORD = { ok: 'is working again', warn: 'is having problems', bad: 'is down' };
const readJson = async (f, d) => { try { return JSON.parse(await readFile(f, 'utf8')); } catch { return d; } };
await mkdir('data', { recursive: true });
const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(now); // YYYY-MM-DD
const hist = await readJson('data/history.json', { days: {} });
const today = hist.days[day] || {};
for (const [k, v] of Object.entries(services)) if (!today[k] || rank[v.status] > rank[today[k]]) today[k] = v.status;
hist.days[day] = today;
const tday = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(d);
for (const i of (await azureHistory())) {
  const a = new Date(i.since), b = new Date(i.fixed || i.since);
  if (Date.now() - a > 31 * 864e5) continue;
  for (let d = new Date(a); d <= b || tday(d) === tday(b); d = new Date(d.getTime() + 864e5)) {
    const k = tday(d); hist.days[k] ||= {};
    if (!hist.days[k].azure || rank[i.level] > rank[hist.days[k].azure]) hist.days[k].azure = i.level;
    if (tday(d) === tday(b)) break;
  }
}
hist.days = Object.fromEntries(Object.entries(hist.days).sort().slice(-30));
const last = await readJson('data/last.json', {});
const events = await readJson('data/events.json', []);
for (const [k, v] of Object.entries(services)) {
  const before = last[k] || 'ok';
  if (before !== v.status) events.unshift({ t: now.toISOString(), app: k, name: NAMES[k], from: before, to: v.status, title: v.title || '' });
}
const firstSeen = await readJson('data/firstseen.json', {});
for (const [k, v] of Object.entries(services)) {
  if (v.status === 'ok') { delete firstSeen[k]; continue; }
  firstSeen[k] ||= v.since || now.toISOString();
  v.since ||= firstSeen[k];
}
await writeFile('data/firstseen.json', JSON.stringify(firstSeen, null, 1));
await writeFile(OUT, JSON.stringify(out, null, 2));
const lastNow = Object.fromEntries(Object.entries(services).map(([k, v]) => [k, v.status]));
await writeFile('data/history.json', JSON.stringify(hist, null, 1));
await writeFile('data/last.json', JSON.stringify(lastNow, null, 1));
await writeFile('data/events.json', JSON.stringify(events.slice(0, 60), null, 1));
await writeFile(SITE + '/history.json', JSON.stringify(hist));

// ---- RSS feed of status changes ----
const x = t => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const items = events.slice(0, 30).map(e => `<item><title>${x(e.name + ' ' + WORD[e.to])}</title><link>https://isworkdown.com/status/</link><guid isPermaLink="false">${x(e.app + '-' + e.t)}</guid><pubDate>${new Date(e.t).toUTCString()}</pubDate><description>${x(e.to === 'ok' ? 'Microsoft has closed the incident. It should work normally now.' : (e.title || 'Microsoft has an open incident for this app.') + ' See plain-English advice at https://isworkdown.com/status/')}</description></item>`).join('\n');
await writeFile(SITE + '/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Is Work Down? Microsoft 365 and Azure status changes</title><link>https://isworkdown.com/</link><description>A new item each time a Microsoft 365 app or Azure starts having problems, goes down, or works again. Checked every 10 minutes.</description><language>en</language><lastBuildDate>${now.toUTCString()}</lastBuildDate>
${items}
</channel></rss>
`);
// ---- Uptime over 30 days: share of 10-minute checks with no problem, per app ----
const checks = await readJson('data/checks.json', { days: {} });
const cd = checks.days[day] || {};
for (const [k, v] of Object.entries(services)) { const c = cd[k] || [0, 0]; c[0]++; if (v.status !== 'ok') c[1]++; cd[k] = c; }
checks.days[day] = cd;
checks.days = Object.fromEntries(Object.entries(checks.days).sort().slice(-30));
await writeFile('data/checks.json', JSON.stringify(checks));
const uptime = {};
for (const k of Object.keys(services)) {
  let tot = 0, bad = 0;
  for (const d of Object.values(checks.days)) if (d[k]) { tot += d[k][0]; bad += d[k][1]; }
  uptime[k] = tot ? Math.round((1 - bad / tot) * 1000) / 10 : null;
}
await writeFile(SITE + '/uptime.json', JSON.stringify({ since: Object.keys(checks.days)[0], uptime }));
// ---- One feed per app ----
await mkdir(SITE + '/feeds', { recursive: true });
for (const k of Object.keys(services)) {
  const mine = events.filter(e => e.app === k).slice(0, 20).map(e => `<item><title>${x(e.name + ' ' + WORD[e.to])}</title><link>https://isworkdown.com/status/</link><guid isPermaLink="false">${x(e.app + '-' + e.t)}</guid><pubDate>${new Date(e.t).toUTCString()}</pubDate><description>${x(e.to === 'ok' ? 'Microsoft has closed the incident. It should work normally now.' : (e.title || 'There is an open incident for this app.'))}</description></item>`).join('\n');
  await writeFile(`${SITE}/feeds/${k}.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Is Work Down? ${x(NAMES[k] || k)} status changes</title><link>https://isworkdown.com/status/</link><description>A new item when ${x(NAMES[k] || k)} starts having problems or works again.</description><language>en</language><lastBuildDate>${now.toUTCString()}</lastBuildDate>\n${mine}\n</channel></rss>\n`);
}
console.log('History days:', Object.keys(hist.days).length, '· events:', events.length);
