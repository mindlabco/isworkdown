# Is Work Down? for ServiceNow

Two ways to show Microsoft 365, Copilot, Power Platform and developer tool status in ServiceNow. Pick one.

## Option A: Service Portal widget (recommended)
Your ServiceNow server fetches the status, so it works even if staff browsers can't reach outside sites.

1. Make sure your instance can call `https://isworkdown.com` (outbound HTTPS). If it can't, set `MID_SERVER` in the server script.
2. Go to **Service Portal > Widgets > New**. Name it "Is Work Down status", ID `isworkdown_status`.
3. Paste in the files:
   - `widget-template.html` into **HTML Template**
   - `widget-style.scss` into **CSS - SCSS**
   - `widget-server.js` into **Server Script**
   - `widget-client.js` into **Client Controller**
   - `widget-options.json` into **Option schema**
4. Save. Open **Service Portal > Designer**, open your IT or help desk page, and drag the widget onto it.
5. In the widget's options, list the app IDs you want (from https://isworkdown.com/apps.json), for example `teams,outlook,files,office,copilot,signin,pp-automate`.

It refreshes every 5 minutes.

## Option B: iframe (quickest)
Add an HTML widget to the page with:

```html
<iframe src="https://isworkdown.com/widget/?apps=teams,outlook,files,office,copilot,signin&theme=light&layout=list&title=Microsoft%20365%20status" title="Microsoft 365 status" width="100%" height="380" style="border:0" loading="lazy"></iframe>
```

Staff browsers must be able to reach isworkdown.com. Build your own code at https://isworkdown.com/embed/

## Optional: automatic portal announcements
`scheduled-job-announcements.js` creates a Service Portal announcement when a watched app has a problem, and ends it when the app works again.
Create a **Scheduled Script Execution** that runs every 10 minutes and paste the script in. Test it in sub-production first.

Not affiliated with or endorsed by Microsoft or ServiceNow. Microsoft 365 and related names are trademarks of the Microsoft group of companies. ServiceNow is a trademark of ServiceNow, Inc.
