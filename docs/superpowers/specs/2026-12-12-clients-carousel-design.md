# Clients section — stepped carousel design

Date: 2026-12-12  
Status: Approved for planning  
Scope: Home page “Our clients” / “Clients” section only

## Goal

Replace the continuous logo marquee with a reference-like Clients section: white background, accent-colored “Clients” title, flat logos in one row, and **auto-scroll that advances one logo at a time** (not a continuous marquee).

## Requirements

1. **Look:** White / near-white section; title **Clients** in Marcellus using `--accent`; logos flat on the background (no bordered cards).
2. **Layout:** Single horizontal row. With four logos, one row is enough. Each logo slot is **1/5 of the visible track width** (same sizing as a five-logo row) so spacing stays consistent on desktop and mobile; empty space sits on the right until a fifth logo is added.
3. **Motion:** Every ~3s, the track advances by exactly one logo width with a short ease (~0.5s). One logo exits; one enters.
4. **Loop:** Duplicate the logo list so the loop is seamless (reset without a visible jump when a full set has scrolled).
5. **Accessibility:** Pause on hover/focus; disable auto-advance when `prefers-reduced-motion: reduce`. Keep meaningful `alt` text on the first (real) logo set only.
6. **Out of scope:** Multi-row grids, new logo assets, third-party slider libraries, changing other home sections.

## Approach

Stepped CSS `transform` carousel driven by a small helper in `js/main.js` (no new dependencies).

## Markup (`site/index.html`)

- Section class stays `clients-section` (styles rewritten).
- Heading: `Clients` (drop “Our” to match the reference).
- Structure:
  - `.clients-carousel` (overflow hidden, aria-label)
  - `.clients-track` (flex row; translated by JS)
  - `.clients-item` wrappers around each `<img>`
- List the real logos once in HTML. JS clones that set into the track for the infinite loop (so adding a logo is one HTML edit).

Current logo set (files under `images/clients/`, replaced 2026-12-12):

| File | Alt text |
|------|----------|
| `everest.png` | Everest |
| `shemaroo.png` | Shemaroo |
| `gagangiri.png` | Gagangiri |
| `golds-gym.png` | Gold's Gym |

`enom.png` is removed from the Clients section (asset may remain on disk unused). Several logos include baked brand backgrounds (navy, black, red pill); show them as provided with `object-fit: contain` in equal slots — do not recolor or force transparency.

## Styles (`site/css/style.css`)

- Replace continuous marquee rules (`.clients-marquee*`, `@keyframes clientsMarquee`) with carousel styles.
- Section background: `#fff` to match the reference.
- Title: accent color, left padding `10vw`, spacing similar to reference.
- Track: flex, no gap cards; items `flex: 0 0 20%` of the **carousel viewport** width (so five fit).
- Images: centered, `max-width` / `max-height` with `object-fit: contain`.
- Remove hover “card lift” treatment from the old marquee.
- Update mobile overrides that still target `.clients-marquee*`.
- Reduced-motion: no auto-step; show a static row (first five visible).

## Behavior (`site/js/main.js`)

- Find `.clients-carousel` / `.clients-track`.
- Clone children once into the track for looping.
- Measure item width from the first `.clients-item`.
- On an interval (~3000ms): animate `translateX` by one item width; after N steps (original count), reset translate to 0 without transition.
- Recalculate on `resize` (and reset step index if needed).
- Pause when pointer is over the carousel or when reduced motion is preferred.
- Do not fight the existing mobile-menu / reveal / video / parallax code.

## Edge cases

- **Fewer than 5 logos:** Keep slot width at 20% of the viewport and left-align so step distance stays consistent. Empty space sits on the right. With exactly 5, the row fills the viewport.
- **More than 5 logos:** Same one-row stepped carousel; more than five sit off-screen until they step in.
- **Images failing to load:** Empty slot remains; carousel still steps.

## Verification

- Desktop and ~390px mobile: four logos in one row at 20%-width slots; title matches accent styling.
- Auto-step advances one logo at a time; loop has no jump.
- Hover pauses; reduced-motion shows static logos.
- No horizontal page scroll; other home sections unchanged.

## Files touched

- `site/index.html`
- `site/css/style.css`
- `site/js/main.js`
- Optionally `README.md` if it documents the old marquee
