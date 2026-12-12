# DLS Interior — Website

Plain HTML/CSS site for DLS Interior (architectural craft & bespoke furniture studio, Mumbai).
No build step and no framework: edit the files and refresh.

## Run locally

```bash
npm start
```

Opens on http://127.0.0.1:4173 (set `PORT` to change). Requires Node.js; no install step.
You can also open `site/index.html` directly in a browser.

## Structure

```
server.js                 Local static server (clean URLs + video byte ranges)
scripts/
  make-topo-lines.js      Regenerates images/topo-lines.svg (npm run topo)
site/                     Deployable web root
  index.html              Home
  about.html
  projects.html
  team.html
  contact.html
  project.html            Project details template (project.html?id=nair-residence)
  css/style.css           All styles, grouped by section (see the index at the top)
  js/main.js              Mobile menu, scroll fade-ins, home video, hero parallax
  js/project.js           Project list + details page rendering + image lightbox
  images/                 Logos, favicon, background pattern
  images/photos/          Project photography (web-sized, ~2400px)
  images/clients/         Client logos for the home marquee
  videos/                 Home section video
```

The header and footer are repeated in each page; when changing navigation or
contact details, update all five HTML files.

## Common edits

| Change                    | Where                                                           |
| ------------------------- | --------------------------------------------------------------- |
| Page text and images      | The matching `.html` file                                       |
| Project details / gallery | `PROJECTS` list at the top of `js/project.js`; link cards to `project.html?id=<id>` |
| Add a client logo         | Drop PNG in `images/clients/`, add an item to both marquee groups in `index.html` |
| Replace the section video | Overwrite `videos/section-video.mp4`                            |
| Colors and fonts          | `:root` variables at the top of `css/style.css`                 |
| Fade-in on a new block    | Add `class="reveal"` (optional `style="--delay: 0.1s"`)         |

Keep new photos under ~2400px wide; full-resolution camera files cause scroll jank.

## Deploy

Upload the contents of `site/` to any static host. Links use `about.html` style,
so no rewrite rules are needed.

### Link previews (WhatsApp / Facebook / Slack)

Pages include Open Graph + Twitter Card tags pointing at `images/og-share.png`
(1200×630, DLS logo on ivory). After deploy, change every `og:image` and
`twitter:image` value to the **full HTTPS URL**, for example:

`https://your-domain.com/images/og-share.png`

Root-relative paths (`/images/og-share.png`) are already in the HTML; scrapers
that resolve against the page URL may work, but WhatsApp is most reliable with
an absolute URL. Re-scrape the link in [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) if an old preview is cached.
