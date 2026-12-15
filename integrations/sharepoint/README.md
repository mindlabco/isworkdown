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
