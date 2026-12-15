import os
HEAD='''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · Is Work Down?</title>
<meta name="claude:search" content="{search}">
<meta name="description" content="{desc}">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data: https://*.clarity.ms https://c.bing.com; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://www.clarity.ms https://scripts.clarity.ms; font-src 'self'; connect-src 'self' https://*.clarity.ms https://c.bing.com; frame-src 'self'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23111318'/%3E%3Ccircle cx='16' cy='16' r='9' fill='%233DDC84'/%3E%3C/svg%3E">
<link rel="stylesheet" href="../anim.css">
<script src="../anim.js"></script>
<script src="../clarity.js" defer></script>
<link rel="preload" href="../fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
<style>
/* Same brand as priceitkit.com: charcoal, orange #FF7A1A, green #3DDC84, Inter. Dark by default; light only when the visitor picks it. */
@font-face{{font-family:'Inter';font-style:normal;font-weight:100 900;font-display:swap;src:url('../fonts/inter-var.woff2') format('woff2')}}
:root{{color-scheme:dark;--bg:light-dark(#fafafb,#111318);--panel:light-dark(#ffffff,#1b1e26);--card:light-dark(#f6f6f8,#191c23);--ink:light-dark(#17191f,#eceef2);--soft:light-dark(#5d6372,#a8afbe);--line:light-dark(#e7e8ed,#2a2e3a);--or:#ff8a3d;--gr:#3cc47d;--bad:#e5484d;--orsoft:light-dark(#fff3ea,#2e2219);--grsoft:light-dark(#ebf9f1,#16291e)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:400 17px/1.6 Inter,system-ui,sans-serif;overflow-x:clip;-webkit-font-smoothing:antialiased}}
h1,h2,h3{{line-height:1.1;margin:0;letter-spacing:-.025em;font-weight:600;text-wrap:balance}}
p{{margin:0}}
.wrap{{max-width:880px;margin:0 auto;padding-inline:max(5vw,18px)}}
button,.btn{{font:600 16px Inter,system-ui,sans-serif;color:inherit;cursor:pointer;min-height:48px;border-radius:14px;border:1px solid var(--line);background:var(--panel);padding:0 20px;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;transition:box-shadow .2s,transform .15s}}
button:hover,.btn:hover{{box-shadow:0 8px 20px -12px rgba(20,22,30,.35);transform:translateY(-1px)}}
.btn.primary,button.primary{{border:0;color:#1b1208;background:linear-gradient(180deg,#ffa265,#f5813a);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 18px -10px rgba(245,129,58,.7)}}
.btn.green,button.green{{border:0;color:#0b2a18;background:linear-gradient(180deg,#6ee0a2,#3cc47d)}}
:focus-visible{{outline:3px solid var(--or);outline-offset:3px;border-radius:6px}}
.grad{{background:linear-gradient(90deg,#ff8a3d,#f6a35c 45%,#3cc47d);-webkit-background-clip:text;background-clip:text;color:transparent}}
.muted{{color:var(--soft)}}
.panel{{background:var(--panel);border:1px solid var(--line);border-radius:24px;box-shadow:0 1px 2px rgba(20,22,30,.04),0 24px 60px -30px rgba(20,22,30,.18);padding:clamp(20px,3vw,32px)}}
.eyebrow{{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:99px;background:var(--panel);border:1px solid var(--line);font-size:13px;font-weight:600;color:var(--soft)}}
.eyebrow i{{width:8px;height:8px;border-radius:50%;background:var(--gr)}}
.top{{padding-block:clamp(36px,6vw,64px) 24px}}
.top h1{{font-size:clamp(34px,5vw,54px);letter-spacing:-.035em;margin-top:16px}}
.top .lede{{font-size:clamp(17px,1.8vw,20px);color:var(--soft);margin-top:14px;max-width:56ch}}
main{{padding-bottom:56px}}
code,pre{{font:14px/1.5 ui-monospace,Menlo,Consolas,monospace}}
pre{{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;overflow-x:auto;white-space:pre-wrap;word-break:break-all}}
ol.steps{{display:grid;gap:12px;padding-left:22px}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
header{{padding:14px 0;border-bottom:1px solid var(--line);background:light-dark(rgba(255,255,255,.86),rgba(17,19,24,.92));position:sticky;top:0;z-index:5;backdrop-filter:blur(10px)}}
header .wrap{{max-width:1120px;display:flex;align-items:center;gap:10px 18px;flex-wrap:wrap}}
.brand{{font-weight:800;font-size:21px;letter-spacing:-.02em;margin-right:auto;text-decoration:none}}
.nav{{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:15px;font-weight:500}}.nav a{{color:var(--soft);text-decoration:none}}.nav a:hover,.nav a[aria-current]{{color:var(--ink)}}
header button,header .btn{{min-height:44px;padding:0 16px}}
@media(max-width:900px){{.nav{{order:9;width:100%}}}}
footer{{border-top:1px solid var(--line);padding:26px 0 40px;color:var(--soft);font-size:14px}}
footer .wrap{{max-width:1120px}}
footer p{{margin:0 0 8px;max-width:80ch}}footer a{{color:inherit}}.tm{{font-size:12px;opacity:.8}}
</style>
</head>
<body>
<header><div class="wrap">
  <a class="brand" href="../"><span class="grad">Is Work Down?</span></a>
  <nav class="nav" aria-label="Site">{nav}</nav>
  <button id="themeBtn" aria-pressed="true">Light mode</button>
  <a class="btn primary" href="../status/">Check status</a>
</div></header>
'''
FOOT='''
<footer><div class="wrap">
  <p><b class="grad">Is Work Down?</b> checks the official status pages every 10 minutes and puts it in plain words. If a Microsoft problem hits only some companies or regions, yours may differ.</p>
  <p>Official pages: <a href="https://status.cloud.microsoft">status.cloud.microsoft</a> · <a href="https://azure.status.microsoft">azure.status.microsoft</a> · <a href="https://github.com/mindlabco/isworkdown">Source code</a> · <a href="../privacy/">Privacy</a></p>
  <p>Made by Paras Dodhia. More free tools at <a href="https://priceitkit.com">Price It Kit</a>. Read more on <a href="https://blog.dodhia.co">The Signal</a>.</p>
  <p class="tm">Microsoft, Microsoft 365, Teams, Outlook, SharePoint, OneDrive, Copilot, Power Apps, Power Automate, Power BI, Entra, Intune and Azure are trademarks of the Microsoft group of companies. Zoom, Slack, Google Workspace, Salesforce, AWS, Jira and Confluence are trademarks of their owners. Is Work Down? is an independent community project, not affiliated with or endorsed by Microsoft.</p>
</div></footer>
<script>
{
const $=id=>document.getElementById(id);
function syncTheme(){const d=document.documentElement.dataset.theme!=='light';$('themeBtn').setAttribute('aria-pressed',d);$('themeBtn').textContent=d?'Light mode':'Dark mode'}
try{const t=localStorage.getItem('iwd-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}
$('themeBtn').addEventListener('click',()=>{const r=document.documentElement,t=r.dataset.theme==='light'?'dark':'light';r.dataset.theme=t;try{localStorage.setItem('iwd-theme',t)}catch(e){}syncTheme()});
syncTheme();
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;const t=document.getElementById(b.dataset.copy);const v=t.value!==undefined?t.value:t.textContent;
 try{await navigator.clipboard.writeText(v);b.textContent='Copied'}catch(err){const r=document.createRange();r.selectNodeContents(t);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Press Ctrl+C (Cmd+C) to copy'}
 setTimeout(()=>b.textContent='Copy',2500)});
}
</script>
'''
PAGES=[('check','Is it just me?'),('changes','Coming soon'),('alerts','Alerts'),('words','What words mean'),('embed','Embed')]
def nav(cur): return ''.join(f'<a href="../{k}/"'+(' aria-current="page"' if k==cur else '')+f'>{v}</a>' for k,v in PAGES)
def page(slug,title,search,desc,body,script=''):
    html=HEAD.format(title=title,search=search,desc=desc,nav=nav(slug))+body+FOOT+(f'<script>\n{{\n{script}\n}}\n</script>\n' if script else '')+'</body>\n</html>\n'
    open(f'./{slug}/index.html','w').write(html)

# ---------- CHECK ----------
page('check','Is it just me?',
 "A calm, one-step-at-a-time checklist for when Teams, Outlook or another Microsoft 365 app isn't working but Microsoft says it's fine. Each step asks one thing with big Fixed it / Still broken buttons, then hands over a ready-to-copy message for IT. Like a friendly troubleshooting wizard, easy for people with ADHD.",
 "Microsoft says it's working, but it isn't for you? A calm step-by-step check, one thing at a time.",
'''<main class="wrap">
<style>
.prog{height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin:6px 0 20px}.prog i{display:block;height:100%;background:linear-gradient(90deg,#ff8a3d,#3cc47d);transition:width .3s}
.stepcard h2{font-size:clamp(24px,3vw,32px);margin:6px 0 10px}
.stepcard .why{color:var(--soft);margin-bottom:18px}
.stepcard .how{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 16px;margin-bottom:20px}
.choices{display:flex;flex-wrap:wrap;gap:10px}
.small{font-size:14px;color:var(--soft)}
.ms{display:flex;gap:12px;align-items:center;margin-bottom:18px;font-weight:600}
.ms i{flex:none;width:14px;height:14px;border-radius:50%;background:var(--soft)}
textarea{width:100%;font:16px/1.45 Inter,system-ui,sans-serif;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin:8px 0 10px}
</style>
<section class="top">
  <span class="eyebrow"><i aria-hidden="true"></i>One step at a time</span>
  <h1>Is it just <span class="grad">me?</span></h1>
  <p class="lede">If Microsoft says it's working but it isn't for you, try these one at a time. Most problems are fixed by step 3.</p>
</section>
<p class="ms" id="ms" aria-live="polite"><i aria-hidden="true"></i><span>Checking what Microsoft says…</span></p>
<div class="panel stepcard" id="card" aria-live="polite"></div>
<p class="small" style="margin-top:14px"><button id="restart" style="min-height:40px">Start again</button></p>
</main>
''',
r'''const S=[
 {q:"Close the app fully, then open it again.",why:"This clears most small glitches. It's the fastest fix.",how:"On Windows: right-click the app's icon in the taskbar, choose Quit or Close. On Mac: press Cmd + Q in the app."},
 {q:"Can you open other websites?",why:"If nothing loads, the problem is your internet, not Microsoft.",how:"Try opening a news site. If it won't load, restart your Wi-Fi or switch to your phone's hotspot.",yes:"Other websites work",no:"Nothing loads"},
 {q:"Try the same thing in your web browser.",why:"If the browser works, the problem is the app on your computer.",how:"Teams: teams.microsoft.com · Outlook: outlook.office.com · Files and Office: office.com"},
 {q:"Turn your VPN off and on again (if your work allows it).",why:"VPNs often drop quietly and block Microsoft apps.",how:"Use your VPN app to disconnect, wait 10 seconds, then connect again."},
 {q:"Restart your computer.",why:"It sounds boring, but it fixes stuck updates and sign-in problems.",how:"Save your work first. Then use Restart, not Shut down."},
 {q:"Ask one colleague: is it broken for them too?",why:"If it's broken for several people, it may be a problem only your company has. Microsoft may not list it yet.",how:"A quick chat message is enough: “Is Teams working for you?”"}
];
let i=0;const card=document.getElementById('card');
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function show(){
 if(i>=S.length){card.innerHTML='<p class="small">All steps done</p><h2>Time to tell IT</h2><p class="why">You\'ve tried the usual fixes. Send this to your IT help desk. Fill in the blanks first.</p><textarea id="msg" rows="7">Hi IT,\n\nSomething isn\'t working for me.\nApp: \nWhat I was doing: \nWhat happened: \nWhen it started: \n\nisworkdown.com shows Microsoft as working. I\'ve already closed and reopened the app, tried it in the browser, checked my internet and VPN, and restarted my computer.</textarea><div class="choices"><button class="primary" data-copy="msg">Copy</button></div>';return}
 const s=S[i];
 card.innerHTML='<p class="small">Step '+(i+1)+' of '+S.length+'</p><div class="prog"><i style="width:'+((i+1)/S.length*100)+'%"></i></div><h2>'+esc(s.q)+'</h2><p class="why">'+esc(s.why)+'</p><div class="how">'+esc(s.how)+'</div><div class="choices"><button class="green" id="fixed">'+(s.yes||'Fixed it')+'</button><button id="next">'+(s.no||'Still broken')+'</button></div>';
 document.getElementById('fixed').onclick=()=>{ if(s.yes){i++;show();return} card.innerHTML='<h2>Nice. Back to your day.</h2><p class="why" style="margin-top:10px">Glad that worked. If it happens again, start from step 1.</p><a class="btn" href="../status/">See the status board</a>'};
 document.getElementById('next').onclick=()=>{ if(s.no){card.innerHTML='<h2>It\'s your internet</h2><p class="why" style="margin-top:10px">Microsoft isn\'t the problem. Restart your Wi-Fi router, or try your phone\'s hotspot. Then come back and start again.</p>';return} i++;show()};
 const h=card.querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});
}
document.getElementById('restart').onclick=()=>{i=0;show()};
show();
fetch('../status.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(d=>{const s=d.services||{},p=Object.keys(s).filter(k=>s[k].status!=='ok');
 const ms=document.getElementById('ms');
 if(p.length){ms.querySelector('i').style.background='#ff8a3d';ms.querySelector('span').innerHTML='Microsoft has open problems right now. <a href="../status/">Check the status board first</a>. It might not be you.'}
 else{ms.querySelector('i').style.background='#3cc47d';ms.querySelector('span').textContent='Microsoft says everything is working, so let\'s check your side.'}}).catch(()=>{});''')

# ---------- WORDS ----------
W=[("Incident","Something is broken and people can notice it. Microsoft is working on it.","Turns the app orange (or red if it's down)."),
("Advisory","A small or limited problem. Most people won't notice it.","Stays green. We don't bother you with these."),
("Service degradation","It works, but slowly or with some features missing.","Orange: Having problems."),
("Service interruption","It isn't working for a lot of people.","Red: Down."),
("Investigating","Microsoft knows about a report and is checking it. They may not know the cause yet.","Orange, if it's an incident."),
("Restoring service","Microsoft has found a fix and is rolling it out.","Still orange until it's closed."),
("Extended recovery","The fix is in, but it takes time to reach everyone.","Still orange. It will clear by itself."),
("Service restored","It's fixed.","Back to green."),
("Post-incident report","Microsoft's write-up of what went wrong, published after the fix.","Already green."),
("False positive","Microsoft checked, and there was no real problem.","Green."),
("Tenant","Your company's own Microsoft 365 setup. Some problems hit only some tenants.","Why the footer says yours may differ."),
("Region","Where in the world Microsoft runs the service. Some problems hit one region only.","Same: yours may differ."),
("Message center","Microsoft's notices about upcoming changes. Not about outages.","Not used here."),
("Service health","Microsoft's official list of current problems. It's where this site gets its data.","Our source, checked every 10 minutes.")]
rows=''.join(f'<div class="w"><h3>{a}</h3><p>{b}</p><p class="here"><b>On this site:</b> {c}</p></div>' for a,b,c in W)
page('words','What words mean',
 "A plain-English glossary of the words Microsoft uses on its service health and status pages: incident, advisory, service degradation, service interruption, extended recovery, tenant and more. Each word gets one simple sentence and what it means on the Is Work Down? status board.",
 "Plain-English meanings of Microsoft status words like incident, advisory and service degradation.",
f'''<main class="wrap">
<style>.ws{{display:grid;gap:12px}}.w{{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:18px 20px}}.w h3{{font-size:19px;margin-bottom:4px}}.here{{color:var(--soft);font-size:15px;margin-top:6px}}</style>
<section class="top"><span class="eyebrow"><i aria-hidden="true"></i>Plain English</span><h1>What the words <span class="grad">mean</span></h1><p class="lede">Microsoft's status pages use their own language. Here's what each word means, in one sentence.</p></section>
<div class="ws">{rows}</div>
</main>
''')

# ---------- ALERTS ----------
page('alerts','Alerts',
 "How to get Microsoft 365 and Azure outage alerts from Is Work Down?: a free RSS feed of status changes, plus step-by-step Power Automate setups that post each change to a Teams chat or channel, or send an email. Copy the feed address with one click.",
 "Get a Teams message or email when Microsoft 365 starts having problems or works again. Free RSS feed.",
'''<main class="wrap">
<style>.opt{display:grid;gap:14px;margin-top:8px}.opt h2{font-size:clamp(22px,2.6vw,28px);margin-bottom:8px}.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.row code{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;flex:1 1 260px}.tag{display:inline-block;font-size:12px;font-weight:700;border-radius:99px;padding:3px 10px;background:var(--grsoft);color:var(--gr);margin-bottom:8px}</style>
<section class="top"><span class="eyebrow"><i aria-hidden="true"></i>Free, no sign-up</span><h1>Get told when it <span class="grad">breaks</span></h1><p class="lede">Every time an app starts having problems, goes down, or works again, a new item lands in our feed. Send it wherever you like.</p></section>
<div class="opt">
<div class="panel"><span class="tag">Easiest</span><h2>The feed address</h2><p class="muted" style="margin-bottom:12px">Paste this into any feed reader, or use it in the steps below.</p>
<div class="row"><code id="feed">https://isworkdown.com/feed.xml</code><button class="primary" data-copy="feed">Copy</button></div></div>
<div class="panel"><span class="tag">Just one app</span><h2>Only the app you care about</h2><p class="muted" style="margin-bottom:12px">Every app has its own feed. Pick one, then use its address in the steps below.</p>
<select id="appSel" style="width:100%;min-height:48px;font:16px Inter,system-ui,sans-serif;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:0 12px;margin-bottom:10px"></select>
<div class="row"><code id="feed1">https://isworkdown.com/feeds/teams.xml</code><button class="primary" data-copy="feed1">Copy</button></div></div>
<div class="panel"><span class="tag">Microsoft Teams</span><h2>Post changes to a Teams chat or channel</h2><p><a class="primary" style="display:inline-block;padding:10px 16px;border-radius:99px;text-decoration:none;margin-bottom:10px" href="../teams-alerts/">Use the step-by-step builder (with a tidy card)</a></p><h2 style="font-size:18px">Or the quick way</h2><ol class="steps">
<li>Go to <b>make.powerautomate.com</b> and choose <b>Create</b>, then <b>Automated cloud flow</b>.</li>
<li>Pick the trigger <b>When a feed item is published</b> (RSS). Paste the feed address above.</li>
<li>Add the action <b>Post message in a chat or channel</b> (Microsoft Teams). Choose where it goes.</li>
<li>In the message, add the feed item's <b>Title</b> and <b>Summary</b>. Save. Done.</li></ol></div>
<div class="panel"><span class="tag">Email</span><h2>Get an email instead</h2><ol class="steps">
<li>Same first two steps as above.</li>
<li>Add the action <b>Send an email (V2)</b> (Office 365 Outlook). Put your address in <b>To</b>.</li>
<li>Use the feed item's <b>Title</b> as the subject and <b>Summary</b> as the body. Save.</li></ol></div>
<div class="panel"><span class="tag">No setup</span><h2>Keep the status tab open</h2><p class="muted">The status page checks again by itself. Its browser tab title and icon change colour, so you can see a problem without opening it.</p></div>
</div>
</main>
<script src="../apps.js"></script>
''',
'''const s=document.getElementById('appSel');const A=window.IWD.APPS;s.innerHTML=window.IWD.GROUPS.map(gr=>'<optgroup label="'+gr.name+'">'+A.filter(a=>a.group===gr.id).map(a=>'<option value="'+a.id+'">'+window.IWD.esc(a.name)+'</option>').join('')+'</optgroup>').join('');s.addEventListener('change',()=>{document.getElementById('feed1').textContent='https://isworkdown.com/feeds/'+s.value+'.xml'});''')

# ---------- EMBED ----------
page('embed','Embed',
 "Embed builder for Is Work Down?: pick Microsoft 365, Copilot, Power Platform or developer apps, choose list, grid or badge and light or dark, see a live preview, then copy ready-made code for a SharePoint Online page (Embed web part), a ServiceNow Service Portal, a Teams tab or any website. Includes setup steps for IT and help desk teams.",
 "Put live Microsoft 365, Copilot and Power Platform status on your SharePoint intranet, ServiceNow portal or Teams. Free.",
"""<main class="wrap" style="max-width:1120px">
<style>
.bgrid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,4fr);gap:18px;align-items:start}
@media(max-width:900px){.bgrid{grid-template-columns:1fr}}
.panel h2{font-size:clamp(20px,2.4vw,26px);margin-bottom:10px}
.n{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--orsoft);color:var(--or);font-weight:800;margin-right:8px;font-size:15px}
.opts{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px}
.opt{min-height:42px;border-radius:99px;padding:0 14px;font-size:15px}
.opt[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
label.t{display:block;font-weight:600;margin:6px 0}
input.tx{width:100%;min-height:46px;font:16px Inter,system-ui,sans-serif;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:0 14px}
.prevbox{position:sticky;top:90px}
.prevbox iframe{width:100%;border:0;border-radius:16px;background:transparent;display:block}
.tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.tab{min-height:40px;border-radius:99px;padding:0 14px;font-size:15px}
.tab[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.howto{color:var(--soft);font-size:15px;margin:10px 0 0}
.howto ol{padding-left:20px;display:grid;gap:6px;margin:8px 0 0}
.dl{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
</style>
<section class="top"><span class="eyebrow"><i aria-hidden="true"></i>For IT and help desk teams</span><h1>Put live status on your <span class="grad">intranet</span></h1><p class="lede">Show Microsoft 365, Copilot and Power Platform status on your SharePoint help desk site, ServiceNow portal or Teams. People see the answer before they log a ticket.</p></section>
<div class="bgrid">
<div style="display:grid;gap:14px">
 <div class="panel"><h2><span class="n">1</span>Pick the apps</h2>
  <p class="muted" style="font-size:15px">Start with a ready-made set, then tap apps to add or remove them. The order you tap is the order they show.</p>
  <div class="opts" id="presets">
   <button class="opt" data-title="Microsoft 365 status" data-set="teams,outlook,files,office,copilot,signin">Help desk basics</button>
   <button class="opt" data-title="Microsoft 365 and Azure status" data-set="teams,outlook,files,office,signin,intune,azure">IT operations</button>
   <button class="opt" data-title="Copilot status" data-set="copilot,cp-teams,cp-outlook,cp-office,cp-files,cp-studio">Copilot rollout</button>
   <button class="opt" data-title="Power Platform status" data-set="pp-apps,pp-automate,pp-dataverse,pp-pages,powerbi,cp-studio">Power Platform team</button>
   <button class="opt" data-title="Developer tools status" data-set="dev-git,dev-actions,dev-ado-repos,dev-ado-pipelines,cp-github,azure">Developers</button>
  </div>
  <div id="pick"></div>
 </div>
 <div class="panel"><h2><span class="n">2</span>Choose the look</h2>
  <label class="t">Layout</label><div class="opts" data-k="layout"><button class="opt" data-v="list">List</button><button class="opt" data-v="grid">Grid</button><button class="opt" data-v="badge">One-line badge</button></div>
  <label class="t">Colours</label><div class="opts" data-k="theme"><button class="opt" data-v="light">Light</button><button class="opt" data-v="dark">Dark</button><button class="opt" data-v="auto">Match the viewer</button></div>
  <label class="t" for="title">Heading</label><input class="tx" id="title" value="Microsoft 365 status">
 </div>
 <div class="panel"><h2><span class="n">3</span>Copy the code</h2>
  <div class="tabs" id="tabs"><button class="tab" data-t="sp">SharePoint page</button><button class="tab" data-t="sn">ServiceNow</button><button class="tab" data-t="teams">Teams tab</button><button class="tab" data-t="web">Any website</button></div>
  <pre id="code"></pre><button class="primary" data-copy="code">Copy</button>
  <div class="howto" id="how"></div>
 </div>
</div>
<div class="prevbox"><div class="panel"><h2>Live preview</h2><iframe id="prev" title="Preview of the status widget" height="380"></iframe></div></div>
</div>
</main>
<script src="../apps.js"></script>
""",
"""const IWD=window.IWD,APPS=IWD.APPS,esc=IWD.esc,$=id=>document.getElementById(id);
const S={apps:['teams','outlook','files','office','copilot','signin'],layout:'list',theme:'light',tab:'sp'};
{const st=document.createElement('style');st.textContent=IWD.PICKER_CSS;document.head.appendChild(st)}
const SITE='https://isworkdown.com/';
function qs(){return 'apps='+S.apps.join(',')+'&theme='+S.theme+'&layout='+S.layout+'&title='+encodeURIComponent($('title').value||'Microsoft 365 status')}
function height(){return S.layout==='badge'?92:S.layout==='grid'?130+Math.ceil(S.apps.length/3)*46:118+S.apps.length*46}
function pick(){$('pick').innerHTML=IWD.GROUPS.map(g=>'<div class="pk-g"><h3>'+esc(g.name)+'</h3><div class="pk-chips">'+APPS.filter(a=>a.group===g.id).map(a=>{const n=S.apps.indexOf(a.id)+1;return '<button type="button" class="pk-chip" data-id="'+a.id+'" aria-pressed="'+(n>0)+'">'+(n?'<b>'+n+'</b>':'')+esc(a.name)+'</button>'}).join('')+'</div></div>').join('')}
const HOW={
 sp:'<b>On a SharePoint Online page</b><ol><li>One time: a site owner opens <b>Settings (gear) &gt; Site information &gt; View all site settings &gt; HTML Field Security</b> and adds <b>isworkdown.com</b>.</li><li>Edit the page, add the <b>Embed</b> web part, paste the code, then republish.</li></ol>',
 sn:'<b>In ServiceNow</b><ol><li><b>Quickest:</b> add an HTML widget to your Service Portal page and paste this iframe.</li><li><b>Best for locked-down networks:</b> install our Service Portal widget. Your ServiceNow server fetches the status, so staff browsers never need to reach isworkdown.com. It can also post portal announcements automatically.</li></ol><div class="dl"><a class="btn" href="https://github.com/mindlabco/isworkdown/tree/main/integrations/servicenow">ServiceNow widget files and steps</a></div>',
 teams:'<b>As a Teams tab</b><ol><li>In a channel, select <b>+</b> (Add a tab) and choose <b>Website</b>.</li><li>Name it "Is Microsoft down?" and paste this address.</li></ol>',
 web:'<b>On any website that allows scripts</b> (for example a ServiceNow UI page, Confluence, WordPress or a classic SharePoint Script Editor). It sits in its own box, so it never clashes with your page, and refreshes every 5 minutes.'
};
function code(){
 const t=$('title').value||'Microsoft 365 status';
 if(S.tab==='teams')return SITE+'widget/?'+qs();
 if(S.tab==='web')return '<div class="isworkdown" data-apps="'+S.apps.join(',')+'" data-theme="'+S.theme+'" data-layout="'+S.layout+'" data-title="'+esc(t)+'"></div>\\n<script src="'+SITE+'embed.js" async></'+'script>';
 return '<iframe src="'+SITE+'widget/?'+qs()+'" title="'+esc(t)+'" width="100%" height="'+height()+'" style="border:0" loading="lazy"></iframe>';
}
function draw(){
 document.querySelectorAll('.opts[data-k] .opt').forEach(b=>b.setAttribute('aria-pressed',S[b.parentNode.dataset.k]===b.dataset.v));
 document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-pressed',S.tab===b.dataset.t));
 $('code').textContent=code();$('how').innerHTML=HOW[S.tab];
 $('prev').height=height();$('prev').src='../widget/?'+qs();
}
document.addEventListener('click',e=>{
 const c=e.target.closest('.pk-chip'),p=e.target.closest('[data-set]'),o=e.target.closest('.opts[data-k] .opt'),t=e.target.closest('.tab');
 if(c){const id=c.dataset.id;S.apps=S.apps.includes(id)?S.apps.filter(x=>x!==id):[...S.apps,id];if(!S.apps.length)S.apps=[id];pick();draw()}
 else if(p){S.apps=p.dataset.set.split(',');if(p.dataset.title)$('title').value=p.dataset.title;pick();draw()}
 else if(o){S[o.parentNode.dataset.k]=o.dataset.v;draw()}
 else if(t){S.tab=t.dataset.t;draw()}
});
let tm;$('title').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(draw,400)});
pick();draw();""")

page('privacy','Privacy',
 "The privacy page for Is Work Down?: no accounts, no cookies, no tracking or analytics, no ads, and nothing loaded from other websites. App picks and light or dark mode are saved only in the visitor's own browser. Explains where the status data comes from.",
 "No accounts, no cookies, no tracking. Your app picks stay on your device.",
'''<main class="wrap">
<style>.pv{display:grid;gap:12px}.pv .panel h2{font-size:22px;margin-bottom:6px}.pv .panel p{color:var(--soft)}</style>
<section class="top"><span class="eyebrow"><i aria-hidden="true"></i>Short and plain</span><h1>Your <span class="grad">privacy</span></h1><p class="lede">This site doesn't know who you are, and doesn't want to.</p></section>
<div class="pv">
<div class="panel"><h2>No accounts, no cookies, no ads</h2><p>There's no sign-in, no cookies and no ads. Every file, including the font, comes from isworkdown.com itself, except one: the analytics script below.</p></div>
<div class="panel"><h2>Anonymous usage analytics</h2><p>We use <a href="https://clarity.microsoft.com">Microsoft Clarity</a> to see which pages and buttons people use, so we can make the site easier. It's set to work without cookies and keeps nothing between visits. Anything you type into a box is hidden. It never runs inside embeds (like SharePoint or Teams), and it's switched off if your browser sends Do Not Track or Global Privacy Control. Clarity's own privacy terms are in the <a href="https://privacy.microsoft.com/privacystatement">Microsoft Privacy Statement</a>. If your company's network blocks it, the site works just the same.</p></div>
<div class="panel"><h2>What's saved, and where</h2><p>Your app picks, filters and light or dark mode are saved in your own browser (local storage) so they're there next time. They never leave your device. Clear your browser data to remove them.</p></div>
<div class="panel"><h2>Where the status comes from</h2><p>Every 10 minutes, a scheduled job reads Microsoft's official service health (with read-only permission), the Azure status feed, GitHub's status page, npm's status page and the Azure DevOps status page. It saves only the status of each app and the public incident titles.</p></div>
<div class="panel"><h2>Questions</h2><p>Open an issue on the <a href="https://github.com/mindlabco/isworkdown/issues">project's GitHub page</a>.</p></div>
</div>
</main>
''')

# ---------- COMING SOON (Message Center in plain words) ----------
page('changes','Coming soon',
 "What's changing in Microsoft 365 soon, in plain words: features going away, new features and big changes from Microsoft's Message Center, grouped by month. Filter to your own apps, search, and see what IT needs to act on.",
 "What's changing in Microsoft 365 soon, in plain words. Features going away, new features and big changes, by month.",
'''<main class="wrap">
<style>.cbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:4px 0 18px}.cbar input{flex:1 1 240px;min-height:48px;font:16px Inter,system-ui,sans-serif;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:0 14px}
.chip{min-height:40px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:inherit;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}.chip[aria-pressed=true]{background:var(--orsoft,#2a1d12);border-color:var(--or,#ff8a3d)}
.mon{margin:26px 0 10px;font-size:clamp(20px,2.4vw,26px)}.cs{display:grid;gap:12px}.c{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:16px 20px}
.c h3{font-size:18px;line-height:1.3;margin:6px 0}.c .meta{font-size:14px;color:var(--soft)}.c p{margin:8px 0 0}.lb{display:inline-block;font-size:12px;font-weight:700;border-radius:99px;padding:3px 10px;margin:0 6px 4px 0;background:var(--card);border:1px solid var(--line)}
.lb.go{background:light-dark(#fde8e8,#2d1517);color:light-dark(#b42318,#ff9a9e);border-color:transparent}.lb.new{background:var(--grsoft);color:var(--gr);border-color:transparent}.lb.big{background:light-dark(#fff1e6,#2a1d12);color:light-dark(#a24a00,#ffb27a);border-color:transparent}
.when{font-weight:700}.when.act{color:light-dark(#b42318,#ff9a9e)}.note{background:var(--panel);border:1px dashed var(--line);border-radius:20px;padding:20px}</style>
<section class="top"><span class="eyebrow"><i aria-hidden="true"></i>Plan ahead</span><h1>What's <span class="grad">changing</span> soon</h1><p class="lede">Microsoft posts hundreds of change notices for IT. Here are the ones that matter to everyday people: what's going away, what's new, and when. Checked every 10 minutes.</p></section>
<div class="cbar" role="search"><input id="cq" type="search" placeholder="Search, e.g. Teams, Outlook, retire" aria-label="Search changes"><button class="chip" id="cmine" aria-pressed="false">My apps</button><button class="chip" data-l="Going away" aria-pressed="false">Going away</button><button class="chip" data-l="New feature" aria-pressed="false">New features</button><button class="chip" data-l="Big change" aria-pressed="false">Big changes</button></div>
<div id="clist" aria-live="polite"><p class="muted">Loading…</p></div>
<p class="muted" style="font-size:14px;margin-top:24px">From Microsoft's Message Center. The summary is Microsoft's own first lines. Dates are Microsoft's plans and often move. IT can open the full notice by its ID (like MC123456) in the Microsoft 365 admin centre.</p>
</main>
<script src="../apps.js"></script>
''',
r'''const $=id=>document.getElementById(id),esc=window.IWD.esc,A=window.IWD.APPS;
const name=id=>(A.find(a=>a.id===id)||{name:id}).name;
const F={q:'',mine:false,l:null};let D=null;
const mine=window.IWD.getMine();if(!mine)$('cmine').hidden=true;
const fmtM=d=>d.toLocaleDateString([], {month:'long',year:'numeric'});
const fmtD=d=>d.toLocaleDateString([], {month:'short',day:'numeric',year:'numeric'});
function when(i){const d=new Date(i.when);if(i.whenKind==='act')return '<span class="when act">IT must act by '+esc(fmtD(d))+'</span>';if(i.whenKind==='roll')return '<span class="when">Planned for '+esc(i.whenText||fmtM(d))+'</span>';return 'Posted '+esc(fmtD(new Date(i.posted)))}
function lab(l){const c=l==='Going away'?'go':l==='New feature'?'new':l==='Big change'?'big':'';return '<span class="lb '+c+'">'+esc(l)+'</span>'}
function draw(){
 if(!D){return}
 if(D.needsPermission||!D.items){ $('clist').innerHTML='<div class="note"><h2 style="font-size:22px">Almost ready</h2><p>This page is being switched on. Check back soon.</p></div>';return}
 const q=F.q.toLowerCase();
 const list=D.items.filter(i=>(!F.mine||i.apps.some(a=>mine.includes(a)))&&(!F.l||i.labels.includes(F.l))&&(!q||(i.title+' '+i.summary+' '+i.services.join(' ')+' '+i.id).toLowerCase().includes(q)));
 if(!list.length){$('clist').innerHTML='<p class="muted">Nothing matches. Try another word or clear the filters.</p>';return}
 const now=new Date(),thisM=now.getFullYear()*12+now.getMonth();const groups={};
 list.forEach(i=>{const d=new Date(i.when),m=d.getFullYear()*12+d.getMonth();const key=m<thisM?'0':String(m);(groups[key]=groups[key]||[]).push(i)});
 $('clist').innerHTML=Object.keys(groups).sort((a,b)=>a-b).map(k=>{const m=+k;const t=k==='0'?'Already started':m===thisM?'This month':m===thisM+1?'Next month':fmtM(new Date(Math.floor(m/12),m%12,1));
  return '<h2 class="mon">'+esc(t)+' <span class="muted" style="font-size:15px;font-weight:500">'+groups[k].length+'</span></h2><div class="cs">'+groups[k].map(i=>'<article class="c"><div>'+i.labels.map(lab).join('')+'</div><h3>'+esc(i.title)+'</h3><div class="meta">'+when(i)+' · '+esc((i.apps.length?i.apps.map(name):i.services).join(', '))+' · '+esc(i.id)+'</div><p>'+esc(i.summary)+'</p></article>').join('')+'</div>'}).join('');
}
$('cq').addEventListener('input',e=>{F.q=e.target.value;draw()});
$('cmine').addEventListener('click',e=>{F.mine=!F.mine;e.target.setAttribute('aria-pressed',F.mine);draw()});
document.querySelectorAll('.chip[data-l]').forEach(b=>b.addEventListener('click',()=>{F.l=F.l===b.dataset.l?null:b.dataset.l;document.querySelectorAll('.chip[data-l]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.l===F.l));draw()}));
fetch('../changes.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{D=d;draw()}).catch(()=>{D={needsPermission:true};draw()});''')

# ---------- AUTO-POST TO TEAMS ----------
page('teams-alerts','Auto-post to Teams',
 "Step-by-step: make a Power Automate flow that posts a tidy card to a Microsoft Teams channel whenever one of your chosen apps (Teams, Outlook, Zoom, Azure and more) goes down or works again. Pick your apps and the page writes the trigger condition and the Adaptive Card for you to paste.",
 "Post a tidy card to a Teams channel when your apps go down or come back. Pick apps, copy, paste. About 5 minutes.",
'''<main class="wrap">
<style>.st{display:grid;gap:14px}.st .panel h2{font-size:clamp(20px,2.4vw,26px);margin-bottom:8px}.num{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:99px;background:var(--or,#ff8a3d);color:#1a0f05;font-weight:800;margin-right:8px}
.apick{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:4px 12px;max-height:320px;overflow:auto;padding:10px;border:1px solid var(--line);border-radius:14px}.apick h4{grid-column:1/-1;margin:8px 0 2px;font-size:14px;color:var(--soft)}.apick label{display:flex;gap:8px;align-items:center;min-height:34px;font-size:15px}
pre.code{white-space:pre-wrap;word-break:break-all;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:13px;max-height:260px;overflow:auto;margin:0}.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:8px}.opt label{display:flex;gap:8px;align-items:center;min-height:36px}
ol.steps{margin:6px 0 0 20px;line-height:1.7}ol.steps b{background:var(--card);border-radius:6px;padding:0 5px}</style>
<section class="top"><span class="eyebrow"><i aria-hidden="true"></i>For IT and help desk teams</span><h1>Auto-post to <span class="grad">Teams</span></h1><p class="lede">When an app your company uses goes down or works again, a tidy card appears in your Teams channel by itself. Pick your apps below, then copy and paste three things into Power Automate. About 5 minutes, no code.</p></section>
<div class="st">
<div class="panel"><h2><span class="num">1</span>Pick your apps</h2><div class="row" style="margin:0 0 10px"><button class="chip" id="tmine" type="button">Use my dashboard apps</button><button class="chip" id="tnone" type="button">Clear</button></div><div class="apick" id="apick"></div>
<div class="opt" style="margin-top:10px"><label><input type="radio" name="when" value="all" checked> Post when it breaks <b>and</b> when it works again</label><label><input type="radio" name="when" value="bad"> Only post when it breaks</label></div></div>
<div class="panel"><h2><span class="num">2</span>Make the flow</h2>
<ol class="steps"><li>Go to <a href="https://make.powerautomate.com">make.powerautomate.com</a>. Click <b>Create</b>, then <b>Automated cloud flow</b>.</li>
<li>Name it <b>Is Work Down alerts</b>. In the trigger search, type <b>RSS</b> and pick <b>When a feed item is published</b>. Click <b>Create</b>.</li>
<li>In <b>The RSS feed URL</b>, paste this address:</li></ol>
<div class="row"><pre class="code" id="o-feed" style="flex:1 1 260px">https://isworkdown.com/feed.xml</pre><button class="primary" data-copy="o-feed">Copy</button></div></div>
<div class="panel"><h2><span class="num">3</span>Only your apps</h2>
<ol class="steps"><li>Click the trigger, then its <b>Settings</b> tab.</li><li>Under <b>Trigger conditions</b>, click <b>+ Add</b> and paste this. It makes the flow skip apps you didn't pick.</li></ol>
<div class="row"><pre class="code" id="o-cond" style="flex:1 1 260px"></pre><button class="primary" data-copy="o-cond">Copy</button></div></div>
<div class="panel"><h2><span class="num">4</span>Post the card</h2>
<ol class="steps"><li>Click <b>+</b> under the trigger and add <b>Post card in a chat or channel</b> (Microsoft Teams).</li><li>Set <b>Post as</b> to <b>Flow bot</b>, <b>Post in</b> to <b>Channel</b>, then pick your <b>Team</b> and <b>Channel</b>.</li><li>In <b>Adaptive Card</b>, paste this. Then click <b>Save</b>. Done.</li></ol>
<div class="row"><pre class="code" id="o-card" style="flex:1 1 260px"></pre><button class="primary" data-copy="o-card">Copy</button></div>
<p class="muted" style="font-size:14px;margin-top:10px">Power Automate checks the feed every few minutes, and our site checks every 10 minutes, so a card can take up to about 15 minutes to appear. Want a test? Click <b>Test</b>, then <b>Manually</b>: the next change will post.</p></div>
</div></main>
<script src="../apps.js"></script>
''',
r'''const $=id=>document.getElementById(id),A=window.IWD.APPS,G=window.IWD.GROUPS,esc=window.IWD.esc;
$('apick').innerHTML=G.map(g=>'<h4>'+esc(g.name)+'</h4>'+A.filter(a=>a.group===g.id).map(a=>'<label><input type="checkbox" value="'+a.id+'"'+(['teams','outlook','files','office','azure'].includes(a.id)?' checked':'')+'> '+esc(a.name)+'</label>').join('')).join('');
const sel=()=>[...document.querySelectorAll('#apick input:checked')].map(i=>A.find(a=>a.id===i.value));
const q=s=>"'"+String(s).replace(/'/g,"''")+"'";
function build(){
 const apps=sel(),T="triggerOutputs()?['body/title']";
 const parts=apps.map(a=>'startsWith('+T+', '+q(a.name+' ')+')');
 const only=document.querySelector('input[name=when]:checked').value==='bad';
 let cond=!parts.length?'@false':parts.length===1?parts[0]:'or('+parts.join(', ')+')';
 if(parts.length){if(only)cond='and('+cond+', not(endsWith('+T+", 'is working again')))";cond='@'+cond}
 $('o-cond').textContent=apps.length?cond:'Pick at least one app above.';
 const card={type:'AdaptiveCard',$schema:'http://adaptivecards.io/schemas/adaptive-card.json',version:'1.4',body:[
  {type:'TextBlock',text:'Is Work Down?',size:'Small',weight:'Bolder',color:'Accent'},
  {type:'TextBlock',text:"@{triggerOutputs()?['body/title']}",size:'Large',weight:'Bolder',wrap:true},
  {type:'TextBlock',text:"@{triggerOutputs()?['body/summary']}",wrap:true,spacing:'Small'},
  {type:'TextBlock',text:'Checked by isworkdown.com from the official status pages.',size:'Small',isSubtle:true,wrap:true}],
  actions:[{type:'Action.OpenUrl',title:'Open the status board',url:'https://isworkdown.com/status/'},{type:'Action.OpenUrl',title:'Is it just me?',url:'https://isworkdown.com/check/'}]};
 $('o-card').textContent=JSON.stringify(card,null,2);
}
document.addEventListener('change',e=>{if(e.target.closest('#apick')||e.target.name==='when')build()});
const mine=window.IWD.getMine();if(!mine)$('tmine').hidden=true;
$('tmine').addEventListener('click',()=>{document.querySelectorAll('#apick input').forEach(i=>i.checked=mine.includes(i.value));build()});
$('tnone').addEventListener('click',()=>{document.querySelectorAll('#apick input').forEach(i=>i.checked=false);build()});
build();''')
