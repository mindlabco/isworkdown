// Turns apps.js (the site's app list) into apps.json for embeds and integrations like ServiceNow.
import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';
const out = process.argv[2] || 'apps.json';
const ctx = { window: {}, localStorage: { getItem: () => null } };
vm.runInNewContext(await readFile(new URL('../apps.js', import.meta.url), 'utf8'), ctx);
const apps = ctx.window.IWD_APPS.map(a => ({ id: a.id, group: a.group, name: a.name, what: a.what, warn: a.warn, bad: a.bad, fix: a.fix }));
const groups = ctx.window.IWD.GROUPS;
await writeFile(out, JSON.stringify({ groups, apps }, null, 1));
console.log('Wrote', out, apps.length, 'apps');
