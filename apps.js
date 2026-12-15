/* The apps Is Work Down? watches, with plain-English wording. Shared by the homepage dashboard and the status page. */
window.IWD_APPS=[
 {id:'teams',fix:["Quit Teams fully, then open it again.", "Try Teams in your browser at teams.microsoft.com.", "For sound or video problems, check the right headset and camera are picked in Teams settings."],name:'Teams',what:'Chats, calls and meetings',
  warn:['Teams may be slow, or some features may not work.','If a call drops, rejoin, or dial in by phone. Teams in your browser may work better. Reinstalling won\'t help.'],
  bad:['Teams isn\'t working for a lot of people.','Use email or a phone call for anything urgent. Let people know your meeting may move.']},
 {id:'outlook',fix:["Close Outlook and open it again.", "Try Outlook on the web at outlook.office.com.", "Missing an email? Check your Junk folder."],name:'Outlook and email',what:'Sending and getting email, calendar',
  warn:['Email may arrive late, or Outlook may be slow.','Your email isn\'t lost. It will catch up on its own. Outlook on the web may work better.'],
  bad:['Email isn\'t working for a lot of people.','Use Teams chat or a phone call for anything urgent. Don\'t send the same email again and again.']},
 {id:'files',fix:["Click the OneDrive cloud icon and look for a sync error.", "Open the file from the web at office.com instead.", "Pause syncing in OneDrive, then start it again."],name:'SharePoint and OneDrive',what:'Your files, team sites and syncing',
  warn:['Files may be slow to open, save or sync.','Wait before uploading again. If you\'re editing, save a copy on your computer too.'],
  bad:['Files can\'t be opened for a lot of people.','Work from copies on your computer. Don\'t delete and re-sync anything.']},
 {id:'office',fix:["Save your work, then close and reopen the app.", "Try the web version at office.com.", "If apps keep freezing, restart your computer."],name:'Word, Excel and PowerPoint',what:'Office apps, on your computer and the web',
  warn:['Office apps may be slow, or have trouble saving online.','Use the desktop app if you can, and save often.'],
  bad:['Office on the web isn\'t working for a lot of people.','Use the desktop apps, and save your work on your computer for now.']},
 {id:'copilot',fix:["Start a new chat and ask again.", "Try Copilot in your browser at m365.cloud.microsoft.", "Some features need a Copilot licence. Ask IT if you have one."],name:'Microsoft 365 Copilot',what:'The Copilot app and Copilot Chat',
  warn:['Copilot may be slow or give errors.','Try again in a few minutes. Your other apps still work.'],
  bad:['Copilot isn\'t working for a lot of people.','Carry on without it for now. Nothing is lost.']},
 {id:'signin',fix:["Check Caps Lock, and that you are using your work email.", "Look at your phone for an Authenticator prompt.", "Try signing in from a private browser window."],name:'Signing in',what:'Your work account (Microsoft Entra)',
  warn:['Some people may have trouble signing in.','Don\'t reset your password. It won\'t help. Wait a few minutes and try again.'],
  bad:['Signing in is failing for a lot of people. This can break every app.','Stay signed in where you already are. Don\'t sign out or reset your password.']},
 {id:'powerbi',group:'power',fix:["Refresh the page.", "Check the report's last refreshed time.", "Can't see any data? You may need access. Ask the report owner."],name:'Power BI',what:'Reports and dashboards',
  warn:['Reports may load slowly, or data may not refresh.','The numbers you see may be out of date. Check again later.'],
  bad:['Power BI isn\'t working for a lot of people.','Use an exported copy if you need numbers today.']},
 {id:'intune',fix:["Restart your device.", "Open Company Portal and select Sync.", "Keep the device on and connected to Wi-Fi for a while."],name:'Devices',what:'Laptop and phone setup (Intune)',
  warn:['Device setup or updates may be delayed.','Your device still works. Updates will catch up by themselves.'],
  bad:['Device setup isn\'t working right now.','Hold off setting up new laptops or phones until this goes green.']},
 {id:'azure',fix:["Try again in a few minutes.", "Check if the broken system is one your company runs in Azure.", "Tell IT which system broke, and when."],name:'Azure',what:'Microsoft\'s cloud, which runs many company systems',
  warn:['Some cloud services have a problem. Systems your company runs there may be affected.','If an internal app is broken, tell IT that this Azure issue may be the reason.'],
  bad:['Azure has a big outage. Many company systems may be affected.','If an internal app is broken, tell IT. It\'s most likely this outage.']}
,
 {id:'pp-apps',group:'power',name:'Power Apps',what:'Business apps built with Power Apps',
  fix:['Close the app and open it again.','Try it in your web browser at make.powerapps.com or the app link.','Ask the app owner if anything changed.'],
  warn:['Power Apps may be slow, or some apps may not open.','Try again in a few minutes. Don\'t change the app while this is orange.'],
  bad:['Power Apps isn\'t working for a lot of people.','Use your backup process, like a form or spreadsheet, until it\'s green.']},
 {id:'pp-automate',group:'power',name:'Power Automate',what:'Automated flows and approvals',
  fix:['Open the flow\'s run history and look for a failed run.','Check its connections are still signed in.','Ask the flow owner if anything changed.'],
  warn:['Some flows may be slow or fail.','Most flows try again by themselves. Check for failed runs once this goes green.'],
  bad:['Power Automate isn\'t running flows for a lot of people.','Do urgent steps by hand. Re-run failed flows once this goes green.']},
 {id:'pp-dataverse',group:'power',name:'Dataverse',what:'The database behind Power Apps and Dynamics 365',
  fix:['Refresh the app.','Check you still have access to the environment.','Ask your Power Platform admin.'],
  warn:['Saving or loading data may be slow.','Your data is safe. Avoid big imports or bulk changes until this is green.'],
  bad:['Dataverse isn\'t working for a lot of people.','Apps that use it won\'t load. Wait before retrying.']},
 {id:'pp-pages',group:'power',name:'Power Pages',what:'Websites built with Power Pages',
  fix:['Refresh the page.','Try a private browser window.','Ask the site owner.'],
  warn:['Some Power Pages sites may be slow.','Your site is probably still up. Changes may take longer to appear.'],
  bad:['Power Pages sites may be down.','Nothing to fix on your side. It will come back by itself.']},
 {id:'pp-admin',group:'power',name:'Power Platform admin',what:'Admin center, environments and capacity',
  fix:['Refresh the admin center.','Check you still have an admin role.','Try again in a few minutes.'],
  warn:['The Power Platform admin center may be slow.','Hold off on environment changes until this is green.'],
  bad:['The Power Platform admin center isn\'t working for a lot of people.','Hold off on admin changes until this is green.']},
 {id:'cp-teams',group:'copilot',name:'Copilot in Teams',what:'Meeting recaps, chat summaries and catch-up',
  warn:['Copilot in Teams may be slow or miss some features.','Your meetings and chats still work. Ask Copilot again later, or check the recording yourself.'],
  bad:['Copilot in Teams isn\'t working for a lot of people.','Take your own notes in meetings for now. Recaps may not be created.']},
 {id:'cp-outlook',group:'copilot',name:'Copilot in Outlook',what:'Email drafts, summaries and coaching',
  warn:['Copilot in Outlook may be slow or give errors.','Email itself still works. Write this one yourself, or try again later.'],
  bad:['Copilot in Outlook isn\'t working for a lot of people.','Email still works. Carry on without Copilot for now.']},
 {id:'cp-office',group:'copilot',name:'Copilot in Word, Excel and PowerPoint',what:'Drafting, formulas and slides',
  warn:['Copilot in Office apps may be slow or give errors.','Your documents are safe. Try again later, or keep working without it.'],
  bad:['Copilot in Office apps isn\'t working for a lot of people.','Your files are fine. Carry on without Copilot for now.']},
 {id:'cp-files',group:'copilot',name:'Copilot in SharePoint and OneDrive',what:'Searching and summarising your files',
  warn:['Copilot may not find or summarise files properly.','Open the file yourself for now. Your files are safe.'],
  bad:['Copilot in SharePoint and OneDrive isn\'t working for a lot of people.','Use normal search and open files yourself for now.']},
 {id:'cp-studio',group:'copilot',name:'Copilot Studio',what:'Building and running custom agents',
  warn:['Copilot Studio or the agents built with it may be slow or fail.','Don\'t publish changes right now. Test your agent again once this goes green.'],
  bad:['Copilot Studio isn\'t working for a lot of people.','Agents may not answer. Tell your users, and wait before changing anything.']},
 {id:'cp-power',group:'copilot',name:'Copilot in Power Platform',what:'Copilot in Power Apps, Power Automate and Power BI',
  warn:['Copilot features in Power Platform may be slow or fail.','Your apps and flows still run. Build by hand for now.'],
  bad:['Copilot in Power Platform isn\'t working for a lot of people.','Your apps and flows still run. Build by hand for now.']},
 {id:'cp-security',group:'copilot',name:'Security Copilot',what:'Copilot for security teams',
  warn:['Security Copilot may be slow or give errors.','Use your normal security tools and steps for now.'],
  bad:['Security Copilot isn\'t working for a lot of people.','Use your normal security tools and steps for now.']},
 {id:'cp-dynamics',group:'copilot',name:'Copilot in Dynamics 365',what:'Copilot in sales, service and business apps',
  warn:['Copilot in Dynamics 365 may be slow or give errors.','Your records are fine. Work without Copilot for now.'],
  bad:['Copilot in Dynamics 365 isn\'t working for a lot of people.','Your records are fine. Work without Copilot for now.']},
 {id:'cp-github',group:'copilot',name:'GitHub Copilot',what:'Code suggestions and Copilot Chat in your editor',
  warn:['GitHub Copilot may be slow or give errors.','Keep coding without suggestions. Try again later.'],
  bad:['GitHub Copilot isn\'t working for a lot of people.','Keep coding without suggestions for now.']}
,
 {id:'dev-git',group:'dev',name:'GitHub repos and pull requests',what:'Pushing, pulling, pull requests, issues and the API',
  warn:['GitHub may be slow, or some pushes and pull requests may fail.','Keep working locally and commit as usual. Push again later.'],
  bad:['GitHub isn\'t working for a lot of people.','Keep working locally. Your commits are safe on your computer.']},
 {id:'dev-actions',group:'dev',name:'GitHub Actions',what:'Builds, tests and deployments',
  warn:['Some workflow runs may be slow or not start.','Don\'t keep re-running jobs. Re-run failed ones once this goes green.'],
  bad:['GitHub Actions isn\'t running for a lot of people.','Hold deployments. Re-run failed jobs once this goes green.']},
 {id:'dev-codespaces',group:'dev',name:'GitHub Codespaces',what:'Cloud development environments',
  warn:['Codespaces may be slow to start or connect.','Commit and push often. Work locally if you can.'],
  bad:['Codespaces isn\'t working for a lot of people.','Work locally for now.']},
 {id:'dev-pages',group:'dev',name:'GitHub Pages',what:'Websites hosted on GitHub',
  warn:['Some Pages sites may be slow, or new deploys may be delayed.','Your site is probably still up. New changes may take longer to appear.'],
  bad:['GitHub Pages sites may be down.','Nothing to fix on your side. It will come back by itself.']},
 {id:'dev-packages',group:'dev',name:'GitHub Packages',what:'Package and container registry',
  warn:['Installing or publishing packages may be slow or fail.','Use cached packages if you can. Retry publishes later.'],
  bad:['GitHub Packages isn\'t working for a lot of people.','Builds that download packages may fail. Wait before re-running.']},
 {id:'dev-npm',group:'dev',name:'npm',what:'JavaScript package registry',
  warn:['npm install or publish may be slow or fail.','Use your lock file and cache. Retry later.'],
  bad:['npm isn\'t working for a lot of people.','Builds that install packages may fail. Wait before re-running.']},
 {id:'dev-ado-boards',group:'dev',name:'Azure Boards',what:'Work items, backlogs and sprints',
  warn:['Azure Boards may be slow in some regions.','Your work items are safe. Try again later.'],
  bad:['Azure Boards isn\'t working in some regions.','Your work items are safe. Wait for it to come back.']},
 {id:'dev-ado-repos',group:'dev',name:'Azure Repos',what:'Git repos and pull requests in Azure DevOps',
  warn:['Azure Repos may be slow in some regions.','Keep working locally. Push again later.'],
  bad:['Azure Repos isn\'t working in some regions.','Keep working locally. Your commits are safe on your computer.']},
 {id:'dev-ado-pipelines',group:'dev',name:'Azure Pipelines',what:'Builds and releases in Azure DevOps',
  warn:['Pipeline runs may be slow or queued in some regions.','Don\'t keep re-running. Re-run failed ones once this goes green.'],
  bad:['Azure Pipelines isn\'t running in some regions.','Hold releases. Re-run failed pipelines once this goes green.']},
 {id:'dev-ado-artifacts',group:'dev',name:'Azure Artifacts',what:'Package feeds in Azure DevOps',
  warn:['Package feeds may be slow in some regions.','Use cached packages if you can. Retry later.'],
  bad:['Azure Artifacts isn\'t working in some regions.','Builds that restore packages may fail. Wait before re-running.']},
 {id:'zoom',group:'other',name:'Zoom',what:'Video meetings, phone and chat',
  warn:['Some Zoom meetings or features may not work properly.','If a meeting won\'t join, try the web browser version or dial in by phone.'],
  bad:['Zoom isn\'t working for a lot of people.','Move urgent meetings to Teams or a phone call. Tell people the plan.']},
 {id:'slack',group:'other',name:'Slack',what:'Team chat and channels',
  warn:['Some Slack messages or features may be slow or fail.','Refresh Slack (Ctrl + R). Messages that fail will show a red mark — send them again later.'],
  bad:['Slack isn\'t working for a lot of people.','Use email or Teams for anything urgent.']},
 {id:'gworkspace',group:'other',name:'Google Workspace',what:'Gmail, Drive, Docs, Meet and Calendar',
  warn:['Some Google apps may be slow or not work properly.','Save a copy of your work. Try again in a few minutes.'],
  bad:['Some Google apps aren\'t working for a lot of people.','Use the phone or another tool for anything urgent. Don\'t keep retrying uploads.']},
 {id:'salesforce',group:'other',name:'Salesforce',what:'CRM, sales and service tools',
  warn:['Some Salesforce features may be slow for some customers.','Save your work often. Try the action again in a few minutes.'],
  bad:['Salesforce isn\'t working for a lot of customers.','Note customer details on paper or in a doc and enter them later.']},
 {id:'aws',group:'other',name:'Amazon Web Services (AWS)',what:'Amazon\'s cloud — many websites and apps run on it',
  warn:['Some AWS services are having problems in some regions.','Websites and apps that run on AWS may be slow. Nothing to fix on your computer.'],
  bad:['AWS has a big outage in some regions.','Many websites and apps may be down. Wait for AWS to fix it.']},
 {id:'jira',group:'other',name:'Jira',what:'Tickets, boards and sprints (Atlassian)',
  warn:['Jira may be slow or some features may fail.','Save your comments somewhere else before posting. Retry later.'],
  bad:['Jira isn\'t working for a lot of people.','Keep a quick list of updates and add them when Jira is back.']},
 {id:'confluence',group:'other',name:'Confluence',what:'Team pages and documentation (Atlassian)',
  warn:['Confluence may be slow or some pages may not load.','Copy your edits to a doc before saving, just in case.'],
  bad:['Confluence isn\'t working for a lot of people.','Use a saved copy or PDF of the page if you have one.']}
];

/* Groups, default fixes and the shared "pick my apps" picker (used by the homepage and the status page). */
window.IWD = (function () {
  const APPS = window.IWD_APPS;
  const GROUPS = [{ id: 'work', name: 'Work apps' }, { id: 'power', name: 'Power Platform' }, { id: 'copilot', name: 'Copilot everywhere' }, { id: 'dev', name: 'Developer tools' }, { id: 'other', name: 'Other work tools' }];
  const FIX = {
    copilot: ['Start a new Copilot chat and ask again.', 'Check you are signed in with your work account.', 'Some Copilot features need a paid licence. Ask IT if you have one.'],
    other: ['Check the company\'s own status page for the latest.', 'Sign out and sign in again.', 'Try the web version, or the app if you\'re in the browser.'],
    dev: ['Check your internet and VPN.', 'Sign out of the tool and sign in again.', 'Try again in a few minutes. Your local work is safe.']
  };
  APPS.forEach(a => { a.group = a.group || 'work'; a.fix = a.fix || FIX[a.group]; });
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Saved choice: an ordered list of app ids (most important first), or null when the visitor hasn't picked yet.
  function getMine() { try { const m = JSON.parse(localStorage.getItem('iwd-mine')); return Array.isArray(m) ? m.filter(id => APPS.some(a => a.id === id)) : null; } catch (e) { return null; } }
  function setMine(m) { try { if (m && m.length) localStorage.setItem('iwd-mine', JSON.stringify(m)); else localStorage.removeItem('iwd-mine'); } catch (e) { } }
  const norm = s => String(s).toLowerCase();
  function matches(a, q) { q = norm(q).trim(); if (!q) return true; const hay = norm(a.name + ' ' + a.what + ' ' + a.id + ' ' + (GROUPS.find(g => g.id === a.group) || {}).name); return q.split(/\s+/).every(w => hay.includes(w)); }
  // Picker: search box, chips grouped, numbers show priority order. onChange(mine) after every change.
  function picker(root, onChange) {
    root.innerHTML = '<div class="pk-row"><input type="search" class="pk-q" placeholder="Find an app, like Teams, Copilot or Actions" aria-label="Find an app"><button type="button" class="pk-clear">Clear my picks</button></div><p class="pk-hint">Tap apps in order of importance. Number 1 shows first. Tap again to remove.</p><div class="pk-groups"></div>';
    const q = root.querySelector('.pk-q'), box = root.querySelector('.pk-groups');
    function draw() {
      const mine = getMine() || [];
      box.innerHTML = GROUPS.map(g => {
        const list = APPS.filter(a => a.group === g.id && matches(a, q.value));
        if (!list.length) return '';
        return '<div class="pk-g"><h3>' + esc(g.name) + ' <button type="button" class="pk-all" data-g="' + g.id + '">Add all</button></h3><div class="pk-chips">' + list.map(a => {
          const n = mine.indexOf(a.id) + 1;
          return '<button type="button" class="pk-chip" data-id="' + a.id + '" aria-pressed="' + (n > 0) + '">' + (n ? '<b>' + n + '</b>' : '') + esc(a.name) + '</button>';
        }).join('') + '</div></div>';
      }).join('') || '<p class="pk-hint">No app matches "' + esc(q.value) + '".</p>';
    }
    q.addEventListener('input', draw);
    root.addEventListener('click', e => {
      const c = e.target.closest('.pk-chip'), all = e.target.closest('.pk-all'), clr = e.target.closest('.pk-clear');
      let mine = getMine() || [];
      if (c) { const id = c.dataset.id; mine = mine.includes(id) ? mine.filter(x => x !== id) : [...mine, id]; }
      else if (all) { APPS.filter(a => a.group === all.dataset.g && !mine.includes(a.id)).forEach(a => mine.push(a.id)); }
      else if (clr) { mine = []; }
      else return;
      setMine(mine); draw(); onChange(getMine());
      if (c) { const again = root.querySelector('.pk-chip[data-id="' + c.dataset.id + '"]'); if (again) again.focus(); }
    });
    draw();
    return { redraw: draw, focus: () => q.focus() };
  }
  const PICKER_CSS = '.pk-row{display:flex;gap:10px;flex-wrap:wrap}.pk-q{flex:1 1 260px;min-height:48px;font:16px Inter,system-ui,sans-serif;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:0 14px}.pk-hint{color:var(--soft);font-size:15px;margin:10px 0}.pk-g{margin-top:14px}.pk-g h3{font-size:15px;font-weight:600;color:var(--soft);margin:0 0 8px;display:flex;align-items:center;gap:10px;letter-spacing:0}.pk-all{min-height:32px;padding:0 10px;font-size:13px;border-radius:99px}.pk-chips{display:flex;flex-wrap:wrap;gap:8px}.pk-chip{border-radius:99px;min-height:44px}.pk-chip b{display:inline-grid;place-items:center;min-width:22px;height:22px;border-radius:99px;background:var(--gr);color:#0b2a18;font-size:12px;margin-right:6px}.pk-chip[aria-pressed=true]{background:light-dark(#ebf9f1,#16291e);border-color:var(--gr)}';

  // Live outage clock: any element with data-since="ISO time" shows how long the problem has lasted, updated every second.
  function dur(ms) {
    if (!(ms > 0)) return '0m';
    const t = Math.floor(ms / 1000), d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), sec = t % 60;
    if (d) return d + 'd ' + h + 'h ' + m + 'm';
    if (h) return h + 'h ' + String(m).padStart(2, '0') + 'm ' + String(sec).padStart(2, '0') + 's';
    return m + 'm ' + String(sec).padStart(2, '0') + 's';
  }
  function tick() {
    document.querySelectorAll('[data-since]').forEach(el => {
      const t = new Date(el.dataset.since);
      if (isNaN(t)) return;
      const txt = (el.dataset.label || '') + dur(Date.now() - t);
      if (el.textContent !== txt) el.textContent = txt;
    });
  }
  function clockHtml(since, k) {
    if (!since || isNaN(new Date(since))) return '';
    const label = k === 'bad' ? 'Down for ' : 'Problems for ';
    const when = new Date(since).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });
    return '<span class="iwd-clock ' + k + '" title="Started ' + esc(when) + '" role="timer" aria-live="off"><span aria-hidden="true">⏱ </span><span data-since="' + esc(since) + '" data-label="' + label + '">' + label + dur(Date.now() - new Date(since)) + '</span></span>';
  }
  if (typeof document !== 'undefined') {
    setInterval(tick, 1000);
    const cs = document.createElement('style');
    cs.textContent = '.iwd-clock{display:inline-flex;align-items:center;gap:2px;font-variant-numeric:tabular-nums;font-weight:700;font-size:14px;padding:3px 10px;border-radius:99px;white-space:nowrap;background:light-dark(#fff1e6,#2a1d12);color:light-dark(#a24a00,#ffb27a)}.iwd-clock.bad{background:light-dark(#fde8e8,#2d1517);color:light-dark(#b42318,#ff9a9e)}@media (prefers-reduced-motion:reduce){.iwd-clock{transition:none}}';
    (document.head || document.documentElement).appendChild(cs);
  }

  // ---- Azure regions: people can pick theirs, and Azure problems elsewhere stay calm ----
  const AZ_REGIONS = ["Australia Central", "Australia Central 2", "Australia East", "Australia Southeast", "Austria East", "Belgium Central", "Brazil South", "Brazil Southeast", "Canada Central", "Canada East", "Central India", "Central US", "Chile Central", "Denmark East", "East Asia", "East US", "East US 2", "France Central", "France South", "Germany North", "Germany West Central", "Indonesia Central", "Israel Central", "Italy North", "Japan East", "Japan West", "Korea Central", "Korea South", "Malaysia West", "Mexico Central", "New Zealand North", "North Central US", "North Europe", "Norway East", "Norway West", "Poland Central", "Qatar Central", "South Africa North", "South Africa West", "South Central US", "South India", "Southeast Asia", "Spain Central", "Sweden Central", "Switzerland North", "Switzerland West", "Taiwan North", "UAE Central", "UAE North", "UK South", "UK West", "US Gov Arizona", "US Gov Texas", "US Gov Virginia", "West Central US", "West Europe", "West India", "West US", "West US 2", "West US 3", "Saudi Arabia East"];
  function findRegions(text) {
    const t = String(text || '');
    // Longest names first, so "East US 2" wins over "East US".
    const found = [];
    let rest = t;
    [...AZ_REGIONS].sort((a, b) => b.length - a.length).forEach(r => {
      const re = new RegExp('\\b' + r.replace(/ /g, '\\s+') + '\\b', 'i');
      if (re.test(rest)) { found.push(r); rest = rest.replace(new RegExp(re.source, 'gi'), ' '); }
    });
    return AZ_REGIONS.filter(r => found.includes(r));
  }
  function getRegions() { try { const m = JSON.parse(localStorage.getItem('iwd-azregions')); return Array.isArray(m) && m.length ? m.filter(r => AZ_REGIONS.includes(r)) : null; } catch (e) { return null; } }
  function setRegions(m) { try { if (m && m.length) localStorage.setItem('iwd-azregions', JSON.stringify(m)); else localStorage.removeItem('iwd-azregions'); } catch (e) { } }
  const outside = (regs, mine) => !!(mine && regs && regs.length && !regs.some(r => mine.includes(r)));
  // Returns a copy of status data with Azure problems outside the visitor's regions turned calm (and noted).
  function applyRegions(d) {
    const mine = getRegions();
    if (!mine || !d || !d.services) return d;
    const x = JSON.parse(JSON.stringify(d));
    const az = x.services.azure;
    if (az && az.status !== 'ok' && outside(az.regions, mine)) x.services.azure = { status: 'ok', elsewhere: { regions: az.regions, title: az.title } };
    x.knownIssues = (x.knownIssues || []).filter(i => !(i.apps.includes('azure') && outside(i.regions, mine)));
    return x;
  }
  function regionUI(svc) {
    const mine = getRegions();
    const note = svc && svc.elsewhere ? '<p class="az-else">Azure has problems in ' + esc(svc.elsewhere.regions.join(', ')) + ' — not in your regions.</p>' : '';
    return note + '<details class="az-reg"><summary>Your Azure regions: <b>' + (mine ? esc(mine.join(', ')) : 'All regions') + '</b> · Change</summary>'
      + '<p class="az-hint">Pick the regions your company uses. Azure problems in other regions won\'t turn your light orange. Problems Microsoft says hit "multiple regions" always show.</p>'
      + '<div class="az-list">' + AZ_REGIONS.map(r => '<label><input type="checkbox" value="' + esc(r) + '"' + (mine && mine.includes(r) ? ' checked' : '') + '> ' + esc(r) + '</label>').join('') + '</div>'
      + '<p class="az-act"><button type="button" class="az-save">Save my regions</button> <button type="button" class="az-clear">Show all regions</button></p></details>';
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('.az-save, .az-clear');
      if (!b) return;
      const box = b.closest('.az-reg');
      setRegions(b.classList.contains('az-clear') ? null : [...box.querySelectorAll('input:checked')].map(i => i.value));
      location.reload();
    });
    const rs = document.createElement('style');
    rs.textContent = '.az-reg{margin-top:10px;font-size:15px}.az-reg summary{cursor:pointer;color:var(--soft)}.az-hint{font-size:14px;color:var(--soft)}.az-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:4px 12px;max-height:260px;overflow:auto;padding:8px;border:1px solid var(--line);border-radius:12px}.az-list label{display:flex;gap:6px;align-items:center;font-size:14px;min-height:30px}.az-act button{min-height:40px;padding:0 14px;border-radius:99px;margin-top:8px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}.az-save{background:var(--or,#ff8a3d);color:#1a0f05;border:0}.az-clear{background:none;border:1px solid var(--line);color:inherit}.az-else{font-size:14px;color:var(--soft);margin:6px 0 0}';
    (document.head || document.documentElement).appendChild(rs);
  }
  return { APPS, GROUPS, getMine, setMine, matches, picker, esc, PICKER_CSS, dur, clockHtml, AZ_REGIONS, findRegions, getRegions, setRegions, applyRegions, regionUI };
})();
