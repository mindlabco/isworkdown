// Builds status.json from Microsoft's official sources.
// M365: Microsoft Graph service health (app registration with ServiceHealth.Read.All, application permission).
// Azure: the public Azure status RSS feed (lists only active incidents).
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import vm from 'node:vm';
const IWDX = (() => { const w = {}; return w; })();
vm.runInNewContext(await readFile(new URL('../apps.js', import.meta.url), 'utf8'), { window: IWDX });
const azRegions = text => /multiple (azure )?regions|all regions|global(ly)?\b|worldwide/i.test(text) ? [] : IWDX.IWD.findRegions(text);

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
    const regs = items.map(i => azRegions(i.title + ' ' + i.detail.slice(0, 800)));
    const regions = regs.some(r => !r.length) ? [] : [...new Set(regs.flat())];
    return {
      regions,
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
    out.set(id, { id: 'azure-' + id, apps: ['azure'], regions: azRegions(title + ' ' + body.slice(0, 800)), title, state: mitigated || fixed ? 'fixed' : 'open',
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


// ---- Other work tools (not Microsoft). Same calm rule: only real incidents count, not notices or maintenance. ----
const OTHER = ['zoom', 'slack', 'gworkspace', 'salesforce', 'aws', 'jira', 'confluence'];
const otherKnown = [];
const weekAgoV = new Date(Date.now() - 7 * 864e5);
const getJson = async u => { const r = await fetch(u, { headers: { 'User-Agent': 'isworkdown.com status checker' } }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
function calmStatuspage(sum) {
  const inc = (sum.incidents || []).filter(i => i.impact && i.impact !== 'none' && !/resolved|postmortem/i.test(i.status));
  const outage = (sum.components || []).some(c => c.status === 'major_outage');
  const status = inc.some(i => /critical|major/.test(i.impact)) || (outage && inc.length) ? 'bad' : inc.length ? 'warn' : 'ok';
  const top = inc[0];
  return status === 'ok' ? { status } : { status, since: top.started_at || top.created_at, updated: top.updated_at, title: top.name,
    detail: clean(top.incident_updates?.[0]?.body || '').slice(0, 1200), url: top.shortlink };
}
async function vendor(id, fn) {
  try { services[id] = await fn(); } catch (e) { console.warn(id + ' status check failed:', e.message); services[id] = { status: 'ok', note: 'unavailable' }; }
}
await vendor('zoom', async () => calmStatuspage(await getJson('https://status.zoom.us/api/v2/summary.json')));
await vendor('jira', async () => calmStatuspage(await getJson('https://jira-software.status.atlassian.com/api/v2/summary.json')));
await vendor('confluence', async () => calmStatuspage(await getJson('https://confluence.status.atlassian.com/api/v2/summary.json')));
await vendor('slack', async () => {
  const d = await getJson('https://slack-status.com/api/v2.0.0/current');
  const inc = (d.active_incidents || []).filter(i => /incident|outage/i.test(i.type) && !/resolved|completed/i.test(i.status));
  const status = inc.some(i => /outage/i.test(i.type)) ? 'bad' : inc.length ? 'warn' : 'ok';
  const top = inc[0];
  return status === 'ok' ? { status } : { status, since: top.date_created, updated: top.date_updated, title: top.title,
    detail: clean(top.notes?.[0]?.body || '').slice(0, 1200), url: top.url };
});
await vendor('gworkspace', async () => {
  const all = await getJson('https://www.google.com/appsstatus/dashboard/incidents.json');
  const real = all.filter(i => /OUTAGE|DISRUPTION/.test(i.status_impact || ''));
  const products = i => (i.affected_products || []).map(p => p.title).filter(Boolean).join(', ') || i.service_name || 'Google Workspace';
  const open = real.filter(i => !i.end);
  for (const i of real.filter(i => i.end && new Date(i.end) >= weekAgoV)) otherKnown.push({ id: 'g-' + i.id, apps: ['gworkspace'], title: products(i) + ': ' + clean(i.external_desc).slice(0, 160),
    state: 'fixed', since: i.begin, fixed: i.end, level: /OUTAGE/.test(i.status_impact) ? 'bad' : 'warn' });
  const status = open.some(i => /OUTAGE/.test(i.status_impact)) ? 'bad' : open.length ? 'warn' : 'ok';
  const top = open[0];
  return status === 'ok' ? { status } : { status, since: top.begin, updated: top.modified, title: products(top) + ': ' + clean(top.external_desc).slice(0, 200),
    detail: clean(top.most_recent_update?.text || '').slice(0, 1200), url: top.uri ? 'https://www.google.com/appsstatus/dashboard/' + top.uri : undefined };
});
await vendor('salesforce', async () => {
  const all = await getJson('https://api.status.salesforce.com/v1/incidents/active');
  const sev = i => (i.IncidentImpacts || []).filter(m => !m.endTime).map(m => m.severity);
  // Calm rule: Salesforce runs many separate "instances". Only count problems that hit everyone or the core service.
  const wide = all.filter(i => (i.affectsAll || i.isCore) && sev(i).length);
  const status = wide.some(i => sev(i).includes('major')) ? 'bad' : wide.length ? 'warn' : 'ok';
  const top = wide[0];
  const ev = top && [...(top.IncidentEvents || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  return status === 'ok' ? { status } : { status, since: top.createdAt, updated: top.updatedAt, title: `${(top.serviceKeys || []).join(', ') || 'Salesforce'}: ${top.type || 'problem'}`,
    detail: clean(ev?.message || '').slice(0, 1200) };
});
await vendor('aws', async () => {
  const r = await fetch('https://health.aws.amazon.com/public/currentevents');
  if (!r.ok) throw new Error('aws ' + r.status);
  const buf = new Uint8Array(await r.arrayBuffer());
  const txt = buf[0] === 0xFF && buf[1] === 0xFE ? new TextDecoder('utf-16le').decode(buf.slice(2)) : buf[0] === 0xFE && buf[1] === 0xFF ? new TextDecoder('utf-16be').decode(buf.slice(2)) : new TextDecoder().decode(buf);
  const ts = v => { const n = Number(v); return isNaN(n) ? new Date(v) : new Date(n < 1e12 ? n * 1000 : n); };
  const evs = (JSON.parse(txt.replace(/^﻿/, '')) || []).map(e => {
    const log = (e.event_log || []).map(l => ({ ...l, t: ts(l.timestamp) })).sort((a, b) => b.t - a.t);
    return { ...e, start: ts(e.date), last: log[0]?.t || ts(e.date), latest: log[0] };
  // Calm rule: skip long-running notices (no update in 3 days) and informational ones.
  }).filter(e => Number(e.status) >= 2 && Date.now() - e.last < 3 * 864e5);
  const status = evs.some(e => Number(e.status) >= 3) ? 'bad' : evs.length ? 'warn' : 'ok';
  const top = evs.sort((a, b) => b.last - a.last)[0];
  return status === 'ok' ? { status } : { status, since: top.start.toISOString(), updated: top.last.toISOString(),
    title: `${top.service_name || 'AWS'} in ${top.region_name || 'some regions'}: ${top.summary || 'problem reported'}`,
    detail: clean(top.latest?.message || '').slice(0, 1200), more: evs.length - 1 };
});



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
if (services.azure && services.azure.status !== 'ok') knownIssues.push({ id: 'azure-live', apps: ['azure'], title: services.azure.title || 'Problem reported', state: 'open', since: services.azure.since || now.toISOString(), fixed: null, level: services.azure.status, regions: services.azure.regions || [] });
knownIssues.push(...azPast);
for (const id of OTHER) { const v = services[id]; if (v && v.status !== 'ok') knownIssues.push({ id: 'v-' + id, apps: [id], title: v.title || 'Problem reported', state: 'open', since: v.since || now.toISOString(), fixed: null, level: v.status }); }
knownIssues.push(...otherKnown);
knownIssues.sort((a, b) => (a.state === b.state ? new Date(b.since) - new Date(a.since) : a.state === 'open' ? -1 : 1));
knownIssues.splice(12);

// ---- Coming soon: Microsoft 365 Message Center (planned changes, retirements, new features) in plain words ----
// Needs the ServiceMessage.Read.All application permission. Without it, changes.json says so and the page explains.
{
  let changes = { checked: now.toISOString(), needsPermission: false, items: [] };
  try {
    const since = new Date(Date.now() - 120 * 864e5).toISOString();
    const msgs = await graph(t, `https://graph.microsoft.com/v1.0/admin/serviceAnnouncement/messages?$filter=lastModifiedDateTime ge ${since}&$top=100`);
    const TAGS = { 'Retirement': 'Going away', 'New feature': 'New feature', 'Feature update': 'Changing', 'User impact': 'You may notice', 'Admin impact': 'For IT', 'Updated message': 'Updated', 'Data privacy': 'Privacy' };
    const firstWords = html => { const txt = clean(String(html || '').replace(/<\/(p|li|h\d|div)>/gi, '. ').replace(/<br\s*\/?>/gi, '. ')).replace(/\[[^\]]*\]/g, '').replace(/(\.\s*){2,}/g, '. ').trim();
      const out = []; for (const sen of txt.split(/(?<=[.!?])\s+/)) { if (!sen || sen.length < 8) continue; if ((out.join(' ') + sen).length > 320) break; out.push(sen); if (out.length >= 2) break; } return out.join(' ') || txt.slice(0, 280); };
    // When does it happen? Message Center rarely gives a clean date, so use: action-by date, else the first month/year in the text, else when posted.
    const MON = 'January|February|March|April|May|June|July|August|September|October|November|December';
    const whenOf = m => {
      if (m.actionRequiredByDateTime) return { date: m.actionRequiredByDateTime, kind: 'act' };
      const txt = clean(m.body?.content || '').slice(0, 2500);
      const mm = txt.match(new RegExp(`(?:early|mid|late|beginning of|end of)?\\s*(${MON})\\s+(\\d{4})`, 'i'));
      if (mm) { const d = new Date(`${mm[1]} 15, ${mm[2]} 12:00 UTC`); if (!isNaN(d)) return { date: d.toISOString(), kind: 'roll', text: mm[0].trim() }; }
      return { date: m.startDateTime, kind: 'post' };
    };
    changes.items = msgs
      .filter(m => m.category === 'planForChange' || m.isMajorChange || (m.tags || []).some(x => /Retirement|New feature|User impact/i.test(x)))
      .map(m => {
        const w = whenOf(m);
        const svc = m.services || [];
        const apps = [...new Set(svc.flatMap(n => svcToApps[lc(n)] || []))];
        return { id: m.id, title: clean(m.title).replace(/^\(?(Updated|Update)\)?\s*[:\-–]?\s*/i, ''), services: svc, apps,
          labels: [...new Set([...(m.isMajorChange ? ['Big change'] : []), ...(m.tags || []).map(x => TAGS[x]).filter(Boolean)])],
          when: w.date, whenKind: w.kind, whenText: w.text || null, actBy: m.actionRequiredByDateTime || null,
          posted: m.startDateTime, updated: m.lastModifiedDateTime, summary: firstWords(m.body?.content) };
      })
      .sort((a, b) => new Date(a.when) - new Date(b.when));
    console.log('Coming soon: ' + changes.items.length + ' changes');
  } catch (e) {
    if (/Graph 40[13]/.test(e.message)) { changes.needsPermission = true; console.warn('Coming soon: needs the ServiceMessage.Read.All permission (admin consent).'); }
    else console.warn('Coming soon check failed:', e.message.slice(0, 300));
  }
  await writeFile(SITE + '/changes.json', JSON.stringify(changes));
}
const out = { sample: false, checked: now.toISOString(), services, knownIssues };
await writeFile(OUT, JSON.stringify(out, null, 2));
console.log('Wrote', OUT, Object.entries(services).map(([k, v]) => `${k}:${v.status}`).join(' '));

// ---- History (last 30 days, worst status per app per day) and change events. Saved in data/ and committed. ----
const NAMES = Object.fromEntries(IWDX.IWD.APPS.map(a => [a.id, a.name]));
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
const items = events.slice(0, 30).map(e => `<item><title>${x(e.name + ' ' + WORD[e.to])}</title><link>https://isworkdown.com/status/</link><guid isPermaLink="false">${x(e.app + '-' + e.t)}</guid><pubDate>${new Date(e.t).toUTCString()}</pubDate><description>${x(e.to === 'ok' ? 'The incident is closed. It should work normally now.' : (e.title || 'Microsoft has an open incident for this app.') + ' See plain-English advice at https://isworkdown.com/status/')}</description></item>`).join('\n');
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
  const mine = events.filter(e => e.app === k).slice(0, 20).map(e => `<item><title>${x(e.name + ' ' + WORD[e.to])}</title><link>https://isworkdown.com/status/</link><guid isPermaLink="false">${x(e.app + '-' + e.t)}</guid><pubDate>${new Date(e.t).toUTCString()}</pubDate><description>${x(e.to === 'ok' ? 'The incident is closed. It should work normally now.' : (e.title || 'There is an open incident for this app.'))}</description></item>`).join('\n');
  await writeFile(`${SITE}/feeds/${k}.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Is Work Down? ${x(NAMES[k] || k)} status changes</title><link>https://isworkdown.com/status/</link><description>A new item when ${x(NAMES[k] || k)} starts having problems or works again.</description><language>en</language><lastBuildDate>${now.toUTCString()}</lastBuildDate>\n${mine}\n</channel></rss>\n`);
}
console.log('History days:', Object.keys(hist.days).length, '· events:', events.length);
