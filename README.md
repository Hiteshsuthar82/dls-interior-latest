# DLS Interior — Website

Static React site for DLS Interior (architectural craft & bespoke furniture studio, Mumbai).

## Run locally

```bash
npm start
```

Opens on http://127.0.0.1:4173 (set `PORT` to change). Requires Node.js; no install step.

## Structure

```
server.js                 Local static server (SPA fallback + video byte ranges)
scripts/
  make-topo-lines.js      Regenerates assets/images/topo-lines.svg (npm run topo)
site/                     Deployable web root
  index.html
  assets/
    js/bundle.js          Compiled React app (generated, do not hand-edit)
    js/*.js               Enhancers layered on top of the app
    css/*.css             Styles for those enhancers and site-wide typography
    images/               Logos, favicon, background pattern
    images/photos/        Project photography (web-sized, ~2400px)
    images/clients/       Client logos for the home marquee
    videos/               Home "practice" section video
```

## Common edits

| Change                    | Where                                                    |
| ------------------------- | -------------------------------------------------------- |
| Add a client logo         | Drop PNG in `images/clients/`, add it to `js/clients-marquee.js` |
| Replace the section video | Overwrite `videos/section-video.mp4`                     |
| Project years on Home     | `YEAR_BY_NAME` in `js/recent-projects.js`                |
| Heading font / sizes      | `css/typography.css`                                     |
| Logo sizes                | `css/brand.css`                                          |

Keep new photos under ~2400px wide; full-resolution camera files cause scroll jank.

## Deploy

Upload the contents of `site/` to any static host and configure it to serve
`index.html` for unknown paths (needed for `/about`, `/projects`, `/team`, `/contact`).
