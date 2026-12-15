# Is Work Down?

A calm, one-glance status page for Microsoft 365 and Azure. It shows a big traffic light per work app, what the status means in plain words, and what to do.

Everything runs in the cloud for free: GitHub Actions checks Microsoft every 10 minutes, and GitHub Pages hosts the site at isworkdown.com.

## Files
- `index.html`: the intro page (why it exists, how it works) and the visitor's own dashboard
- `apps.js`: every app we watch, its group and plain-English wording, plus the shared app picker
- `check/`, `alerts/`, `words/`, `embed/`, `badge/`, `privacy/`: the guided check, alerts how-to, glossary, embed code, embeddable badge and privacy page
- `widget/`: the embeddable status widget for iframes (SharePoint Embed web part, Teams tabs, ServiceNow)
- `embed.js`: one-line drop-in script for any site that allows scripts
- `apps.json`: the app list for embeds and integrations (built from `apps.js`)
- `integrations/servicenow/`: Service Portal widget and optional announcement job · `integrations/sharepoint/`: SharePoint steps
- `data/`: 30-day history and change log, saved by the job (these daily commits also keep the schedule alive)
- `status/index.html`: the live status board
- `fonts/`: Inter, served from the site (same as priceitkit.com)
- `status.json`: sample data for previews (the live one is made by the job)
- `scripts/fetch-status.mjs`: gets live status from Microsoft Graph and the Azure status feed
- `.github/workflows/update.yml`: runs the check every 10 minutes and publishes the site
- `CNAME`: the domain name

## How it signs in to Microsoft
No passwords or client secrets are stored. The Entra app registration "Is Work Down" (Graph permission ServiceHealth.Read.All, application) has a federated credential that trusts only this repo's `github-pages` environment:
- Issuer: `https://token.actions.githubusercontent.com`
- Subject: `repo:mindlabco@22402912/isworkdown@1497072331:environment:github-pages`
- Audience: `api://AzureADTokenExchange`

The tenant ID and the app's client ID sit in the workflow file. They aren't secret.

## Hosting
GitHub Pages (source: GitHub Actions) with the custom domain isworkdown.com. GoDaddy DNS has four A records for `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a CNAME record for `www` pointing to `mindlabco.github.io`.

## Notes
- Nothing expires: there's no secret to renew.
- M365 health comes from your tenant's view of Microsoft service health. That's the same as everyone else's for most incidents, but some issues only hit certain tenants or regions.
- To change the plain-English wording, edit the `APPS` list near the bottom of `status/index.html`.
