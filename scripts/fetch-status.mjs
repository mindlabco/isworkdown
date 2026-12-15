// Builds status.json from Microsoft's official sources.
// M365: Microsoft Graph service health (app registration with ServiceHealth.Read.All, application permission).
// Azure: the public Azure status RSS feed (lists only active incidents).
import { writeFile, readFile } from 'node:fs/promises';

const { TENANT_ID, CLIENT_ID, CLIENT_SECRET } = process.env;
const OUT = process.argv[2] || 'site/status.json';

// Which Microsoft service names feed each app on the page.
const MAP = {
  teams:   ['Microsoft Teams'],
  outlook: ['Exchange Online', 'Outlook.com'],
  files:   ['SharePoint Online', 'OneDrive for Business', 'Microsoft OneDrive'],
  office:  ['Microsoft 365 apps', 'Office for the web', 'Microsoft 365 for the web', 'Microsoft 365 suite'],
  copilot: ['Microsoft Copilot (Microsoft 365)', 'Microsoft 365 Copilot', 'Microsoft 365 Copilot Chat'],
  signin:  ['Microsoft Entra', 'Microsoft Entra ID', 'Azure Active Directory', 'Identity Service'],
  power:   ['Power Apps', 'Power Apps in Microsoft 365', 'Power Automate', 'Microsoft Power Automate', 'Microsoft Power Automate in Microsoft 365', 'Power Platform', 'Microsoft Dataverse', 'Microsoft Copilot (Power Platform)'],
  powerbi: ['Power BI'],
  intune:  ['Microsoft Intune'],
};
const BAD = ['serviceInterruption'];
const WARN = ['serviceDegradation', 'extendedRecovery', 'investigating', 'restoringService', 'verifyingService'];
const rank = { ok: 0, warn: 1, bad: 2 };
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

if (!TENANT_ID || !CLIENT_ID) {
  console.log('TENANT_ID / CLIENT_ID not set yet. Publishing sample data.');
  await writeFile(OUT, await readFile('status.json'));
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
  let status = 'ok';
  for (const o of overview.filter(o => set.has(lc(o.service)))) {
    const s = BAD.includes(o.status) ? 'bad' : WARN.includes(o.status) ? 'warn' : 'ok';
    if (rank[s] > rank[status]) status = s;
  }
  // Only incidents (real user impact) count; advisories are minor notices.
  const live = issues.filter(i => set.has(lc(i.service)) && i.classification === 'incident')
    .sort((a, b) => new Date(b.lastModifiedDateTime) - new Date(a.lastModifiedDateTime));
  if (live.length && status === 'ok') status = 'warn';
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

const out = { sample: false, checked: new Date().toISOString(), services };
await writeFile(OUT, JSON.stringify(out, null, 2));
console.log('Wrote', OUT, Object.entries(services).map(([k, v]) => `${k}:${v.status}`).join(' '));
