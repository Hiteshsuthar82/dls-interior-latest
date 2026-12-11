# DLS Interior — static website

Clean, working copy of the DLS Interior site (Home, About, Projects, Team, Contact).

## Run locally

```bash
cd site
node serve.js
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173).

The server includes SPA fallback so `/about`, `/projects`, `/team`, and `/contact` work on refresh.

## What was fixed

The original file was a Chrome “Save Page As” dump of an Emergent preview. It broke locally because of:

- Emergent error overlay blocking the UI
- Cloudflare beacon / PostHog / rrweb / visual-edit scripts failing offline
- Broken asset paths and missing image extensions
- React bundle still pointing at Unsplash / CDN URLs for images and logo
- Client routes 404ing without an SPA-aware server

Those were removed or rewritten; assets live under `assets/`.
