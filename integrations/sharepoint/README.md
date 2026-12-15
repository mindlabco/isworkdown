# Is Work Down? on a SharePoint Online page

Modern SharePoint pages don't allow custom scripts, so the status goes in with the **Embed** web part (an iframe).

## One-time setup (site owner)
1. Go to the site, then **Settings (gear) > Site information > View all site settings**.
2. Under **Site Collection Administration**, open **HTML Field Security**.
3. Choose **Allow iframes from the following domains**, add `isworkdown.com`, and select **OK**.

## Add it to a page
1. Edit the page and add the **Embed** web part.
2. Paste the code from https://isworkdown.com/embed/ (it builds the code for you). Example for an IT help desk page:

```html
<iframe src="https://isworkdown.com/widget/?apps=teams,outlook,files,office,copilot,signin,intune&theme=light&layout=list&title=Microsoft%20365%20status" title="Microsoft 365 status" width="100%" height="420" style="border:0" loading="lazy"></iframe>
```

3. Republish the page. It refreshes every 5 minutes.

Tip: put it in a narrow right-hand column with `layout=badge` for a one-line light, or a full-width section with `layout=grid` for many apps.

Staff browsers must be able to reach isworkdown.com. If your firewall blocks new domains, ask IT to allow it.

## Option 2: the Is Work Down web part (.sppkg)

Download [isworkdown-status.sppkg](https://isworkdown.com/downloads/isworkdown-status.sppkg).

1. A SharePoint admin uploads it to the tenant **App Catalog** and clicks **Deploy** (tick "Make this solution available to all sites").
2. On any page: **Edit > + > Is Work Down status**.
3. In the web part settings, choose the apps, the layout, and whether to show "Known issues this week" and the "what to do" tips.

It reads the public status from isworkdown.com every 5 minutes. No sign-in, no data sent. If your tenant has a strict content security policy, allow `https://isworkdown.com`.
