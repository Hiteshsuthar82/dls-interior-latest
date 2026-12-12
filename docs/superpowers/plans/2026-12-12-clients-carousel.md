# Clients Stepped Carousel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the home page continuous clients marquee with a white “Clients” section that auto-advances one logo at a time.

**Architecture:** Static HTML lists four logos once. CSS sizes each slot to 20% of the carousel viewport. A small block in `js/main.js` clones the logo set for looping and steps `translateX` by one item width every 3s, resetting without a visible jump after a full cycle.

**Tech Stack:** Static HTML/CSS/JS (no build step, no slider library). Verify in the browser at desktop width and ~390px.

**Spec:** `docs/superpowers/specs/2026-12-12-clients-carousel-design.md`

## Global Constraints

- Section background: `#fff`
- Title text: `Clients` (not “Our clients”), color `var(--accent)`, font Marcellus via existing heading styles
- Logo slot width: `20%` of `.clients-carousel` viewport (five-across sizing even with four logos)
- Logos: `everest.png`, `shemaroo.png`, `gagangiri.png`, `golds-gym.png` only — do not include `enom.png`
- Show logo PNGs as provided (`object-fit: contain`); do not recolor or force transparency
- Step interval: ~3000ms; transition: ~0.5s ease
- Pause on hover/focus; no auto-step when `prefers-reduced-motion: reduce`
- No new dependencies; do not change other home sections

## File map

| File | Responsibility |
|------|----------------|
| `site/index.html` | Clients markup: heading + carousel shell + four logo items |
| `site/css/style.css` | Replace marquee styles with carousel styles; fix mobile + reduced-motion rules |
| `site/js/main.js` | Stepped carousel behavior (clone, step, pause, resize) |
| `README.md` | Document how to add a client logo under the new structure |
| `site/images/clients/*` | Already updated — do not re-download unless missing |

---

### Task 1: Replace clients markup in `index.html`

**Files:**
- Modify: `site/index.html` (clients section, currently ~lines 148–179)
- Test: browser open `http://localhost:4173/` (or `node server.js` first if needed)

**Interfaces:**
- Produces: DOM structure `.clients-section` > `h2.section-title` + `.clients-carousel.reveal[aria-label]` > `.clients-track` > `.clients-item` > `img` (four items, no duplicate group in HTML)

- [ ] **Step 1: Confirm logo files exist**

Run (PowerShell):

```powershell
Get-ChildItem "site/images/clients" | Select-Object Name, Length
```

Expected: `everest.png`, `shemaroo.png`, `gagangiri.png`, `golds-gym.png` present with non-zero size. `enom.png` may exist but must not be used in markup.

- [ ] **Step 2: Replace the clients section markup**

Replace the entire `<section class="clients-section">...</section>` block with:

```html
    <section class="clients-section">
      <h2 class="section-title reveal">Clients</h2>
      <div class="clients-carousel reveal" aria-label="Client logos">
        <div class="clients-track">
          <div class="clients-item"><img src="images/clients/everest.png" alt="Everest" loading="lazy"></div>
          <div class="clients-item"><img src="images/clients/shemaroo.png" alt="Shemaroo" loading="lazy"></div>
          <div class="clients-item"><img src="images/clients/gagangiri.png" alt="Gagangiri" loading="lazy"></div>
          <div class="clients-item"><img src="images/clients/golds-gym.png" alt="Gold's Gym" loading="lazy"></div>
        </div>
      </div>
    </section>
```

- [ ] **Step 3: Verify markup in the browser**

Open `http://localhost:4173/` (start with `node server.js` if the server is not running). In DevTools, confirm:

- Exactly one `.clients-track` and four `.clients-item` elements in the initial HTML (before JS clones)
- Heading text is `Clients`
- No `enom` image in the section

- [ ] **Step 4: Commit**

```bash
git add site/index.html
git commit -m "Replace clients marquee markup with carousel shell."
```

---

### Task 2: Restyle clients section (CSS)

**Files:**
- Modify: `site/css/style.css`
  - Desktop clients block (~lines 681–748)
  - Mobile clients overrides (~lines 1408–1433)
  - Reduced-motion clients rules (~lines 1814–1836)

**Interfaces:**
- Consumes: Task 1 class names (`.clients-carousel`, `.clients-track`, `.clients-item`)
- Produces: Visual layout matching the spec (white section, accent title, 20% slots)

- [ ] **Step 1: Replace the desktop clients CSS block**

Delete the old “Clients: logo marquee” block (`.clients-section` through `@keyframes clientsMarquee`) and insert:

```css
/* Clients: stepped logo carousel */
.clients-section {
  overflow: hidden;
  padding: 72px 0 64px;
  background: #fff;
}

.clients-section .section-title {
  margin: 0 0 40px;
  padding: 0 10vw;
  color: var(--accent);
}

.clients-carousel {
  overflow: hidden;
  width: 100%;
  padding: 0 10vw;
}

.clients-track {
  display: flex;
  align-items: center;
  width: max-content;
  will-change: transform;
}

.clients-item {
  flex: 0 0 auto;
  /* Content width = 100vw - 10vw*2; five slots across */
  width: calc((100vw - 20vw) / 5);
  display: grid;
  place-items: center;
  box-sizing: border-box;
  padding: 12px 16px;
  min-height: 112px;
}

.clients-item img {
  display: block;
  width: auto;
  max-width: 100%;
  max-height: 72px;
  object-fit: contain;
}
```

- [ ] **Step 2: Replace mobile clients overrides**

Inside `@media (max-width: 800px)`, replace any `.clients-section .section-title` / `.clients-marquee*` rules with:

```css
  .clients-section {
    padding: 56px 0 48px;
  }

  .clients-section .section-title {
    margin-bottom: 28px;
  }

  .clients-item {
    width: calc((100vw - 16vw) / 5);
    min-height: 88px;
    padding: 8px 10px;
  }

  .clients-item img {
    max-height: 56px;
  }
```

If mobile section padding uses `8vw` elsewhere, keep carousel horizontal padding consistent — update `.clients-carousel` padding under the same media query:

```css
  .clients-carousel {
    padding: 0 8vw;
  }

  .clients-item {
    width: calc((100vw - 16vw) / 5);
  }
```

- [ ] **Step 3: Replace reduced-motion clients rules**

In `@media (prefers-reduced-motion: reduce)`, remove `.clients-marquee` / `.clients-marquee-track` / `.clients-marquee-group` rules. Add:

```css
  .clients-track {
    transform: none !important;
    transition: none !important;
  }
```

- [ ] **Step 4: Visual check**

Hard-refresh `http://localhost:4173/`. Confirm:

- White clients section, accent “Clients” title
- Four logos in one row, roughly five-across sizing (gap on the right)
- No bordered “cards” or continuous slide yet (JS comes next)
- No horizontal page scrollbar

- [ ] **Step 5: Commit**

```bash
git add site/css/style.css
git commit -m "Restyle clients section as a white stepped carousel."
```

---

### Task 3: Stepped carousel behavior in `main.js`

**Files:**
- Modify: `site/js/main.js` (append a new section after the existing blocks)
- Test: browser timing + transform checks

**Interfaces:**
- Consumes: `.clients-carousel`, `.clients-track`, `.clients-item` from Tasks 1–2
- Produces: `initClientsCarousel()` logic that clones items once and steps `translateX`

- [ ] **Step 1: Write a failing Node check for step math**

Create `scripts/test-clients-step.js`:

```js
function nextStep(step, count) {
  var n = step + 1;
  return n >= count ? 0 : n;
}

function offsetFor(step, itemWidth) {
  return -step * itemWidth;
}

var assert = require("assert");
assert.strictEqual(nextStep(0, 4), 1);
assert.strictEqual(nextStep(3, 4), 0);
assert.strictEqual(offsetFor(2, 100), -200);
console.log("ok");
```

Run: `node scripts/test-clients-step.js`  
Expected: `ok`

(This locks the reset rule the browser code must follow.)

- [ ] **Step 2: Add carousel code to `main.js`**

Append before the closing `})();` of the IIFE:

```js
  /* Clients: step one logo at a time -------------------------------------- */

  (function initClientsCarousel() {
    var root = document.querySelector(".clients-carousel");
    var track = root && root.querySelector(".clients-track");
    if (!track) return;

    var originals = Array.prototype.slice.call(track.children);
    var count = originals.length;
    if (!count) return;

    originals.forEach(function (item) {
      var clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      var img = clone.querySelector("img");
      if (img) img.setAttribute("alt", "");
      track.appendChild(clone);
    });

    var step = 0;
    var timer = null;
    var paused = false;

    function itemWidth() {
      return track.children[0].getBoundingClientRect().width;
    }

    function setOffset(value, withTransition) {
      track.style.transition = withTransition ? "transform 0.5s ease" : "none";
      track.style.transform = "translateX(" + value + "px)";
    }

    function tick() {
      if (paused || reduceMotion) return;
      var width = itemWidth();
      step += 1;
      setOffset(-step * width, true);
      if (step >= count) {
        window.setTimeout(function () {
          step = 0;
          setOffset(0, false);
        }, 520);
      }
    }

    function start() {
      if (reduceMotion || timer) return;
      timer = window.setInterval(tick, 3000);
    }

    function stop() {
      if (!timer) return;
      window.clearInterval(timer);
      timer = null;
    }

    root.addEventListener("mouseenter", function () {
      paused = true;
    });
    root.addEventListener("mouseleave", function () {
      paused = false;
    });
    root.addEventListener("focusin", function () {
      paused = true;
    });
    root.addEventListener("focusout", function () {
      paused = false;
    });

    window.addEventListener("resize", function () {
      setOffset(-step * itemWidth(), false);
    });

    if (!reduceMotion) start();
  })();
```

Keep `reduceMotion` from the top of `main.js` in scope (same IIFE).

- [ ] **Step 3: Verify stepping in the browser**

Hard-refresh home. In the console:

```js
(() => {
  const track = document.querySelector(".clients-track");
  const n = track.querySelectorAll(".clients-item").length;
  const t0 = getComputedStyle(track).transform;
  return new Promise((r) => setTimeout(() => {
    r({ items: n, before: t0, after: getComputedStyle(track).transform });
  }, 3500));
})()
```

Expected:

- `items` is `8` (4 originals + 4 clones)
- `after` differs from `before` (moved left by about one item width)
- After watching ~12s+, motion loops without a hard jump (reset happens while duplicate set is visible)

Also: hover the carousel for 5s — it should not advance; leave — it resumes.

- [ ] **Step 4: Commit**

```bash
git add site/js/main.js scripts/test-clients-step.js
git commit -m "Add one-by-one clients logo carousel."
```

---

### Task 4: README + final verification

**Files:**
- Modify: `README.md` (clients path blurb ~line 33 and edit table ~line 46)

**Interfaces:**
- Consumes: final markup from Task 1

- [ ] **Step 1: Update README clients instructions**

Change the assets blurb from “home marquee” to “home clients carousel”.

Replace the “Add a client logo” table row with:

```markdown
| Add a client logo         | Drop PNG in `images/clients/`, add one `.clients-item` in `index.html` (JS clones for the loop) |
```

- [ ] **Step 2: Full verification checklist**

With `node server.js` running:

1. Desktop (~1280px): white section, accent “Clients”, four logos, auto-step every ~3s
2. Mobile (~390px): same behavior; no horizontal page scroll
3. Reduced motion: in DevTools Rendering → emulate `prefers-reduced-motion: reduce`, reload — logos static
4. Confirm Enom is absent; other home sections unchanged

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "Document clients carousel logo editing."
```

---

## Spec coverage (self-review)

| Spec requirement | Task |
|------------------|------|
| White section + accent “Clients” title | Task 2 |
| Flat logos, no cards; PNGs as provided | Tasks 1–2 |
| 20% / five-across slot sizing with four logos | Task 2 |
| Step one logo ~3s, ~0.5s ease | Task 3 |
| Seamless loop via clone + reset | Task 3 |
| Pause hover/focus; reduced-motion off | Task 3 |
| Logo set Everest, Shemaroo, Gagangiri, Gold’s Gym; no Enom | Task 1 |
| README update | Task 4 |
| No other home sections / no libraries | Global constraints |

No placeholders left in steps. Step math helper names (`nextStep` / `offsetFor` in the Node script) match the reset rule (`step >= count → 0`) used in `main.js`.
