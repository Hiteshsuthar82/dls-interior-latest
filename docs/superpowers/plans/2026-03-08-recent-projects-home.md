# Recent Projects Home — Implementation Plan

> **For agentic workers:** Implement CSS + enhancer; verify on Home in browser.

**Goal:** Staggered 3-card Recent Projects on Home matching the approved mock.

**Files:**
- Create `site/assets/recent-projects.css`
- Create `site/assets/recent-projects.js`
- Modify `site/index.html` (link CSS/JS)

## Task 1: Styles
Add card/media/badge/arrow/meta styles and staggered grid + mobile stack.

## Task 2: Enhancer
After React mount, reshape `.recent-project` nodes (badge from type, year from name map, arrow control, class hooks). Re-run on mutations so hydration does not wipe the UI.

## Task 3: Wire + verify
Link assets in `index.html`. Confirm Home section visually and that `/projects` links still work.
