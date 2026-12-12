# About Who We Are Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the About page philosophy/principles section with an editorial Who we are stack (About Us, Vision, Commitment, Mission) while keeping the intro and walnut band.

**Architecture:** Static HTML in `site/about.html` plus styles in `site/css/style.css`. No new JS; reuse existing `.reveal`.

**Tech Stack:** Static HTML/CSS, existing DLS design tokens.

## Global Constraints

- Keep `.page-intro` and `.about-image-band` unchanged.
- Copy must match `docs/superpowers/specs/2026-12-12-about-who-we-are-design.md`.
- No cards; single-column editorial stack.
- Mission quote “Transforming Spaces, Enhancing Lives.” as accent pull-line.
- Mobile: no horizontal overflow ~390px.

---

## File map

| File | Role |
|------|------|
| `site/about.html` | Replace manifesto/principles with `.about-who` blocks |
| `site/css/style.css` | Add `.about-who` styles; remove unused manifesto/principle rules |
| `scripts/check-about-who.mjs` | Content assertion script (TDD) |

---

### Task 1: Failing content check

- [x] **Step 1:** Add `scripts/check-about-who.mjs` that reads `site/about.html` and asserts presence of: `Who we are`, `About Us`, `Vision`, `Commitment`, `OUR MISSION` or `Mission`, `Transforming Spaces, Enhancing Lives`, `Established in 1995`, and absence of `Material honesty`.
- [x] **Step 2:** Run `node scripts/check-about-who.mjs` — expect failure.
- [x] **Step 3:** Replace manifesto markup in `about.html` with the editorial stack from the spec.
- [x] **Step 4:** Re-run check — expect pass.

### Task 2: Styles

- [x] **Step 1:** Replace `.about-manifesto` / `.principles` / `.principle` CSS with `.about-who`, `.about-block`, `.about-mission-quote` (and mobile tweaks).
- [x] **Step 2:** Remove leftover selectors that reference removed classes (shared heading lists).
- [x] **Step 3:** Verify in browser at desktop and 390px: intro + new section + walnut band; no overflow.

### Task 3: Done

- [x] Confirm check script passes and visual review is good.
