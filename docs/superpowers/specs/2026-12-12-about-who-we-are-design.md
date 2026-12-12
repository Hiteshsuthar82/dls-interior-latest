# About page — Who we are design

Date: 2026-12-12  
Status: Approved for planning  
Scope: About page middle section only (`site/about.html` + related CSS)

## Goal

Keep the existing page intro (“A practice built around feeling” + studio image) and the walnut image band. Replace the philosophy / principles block with company copy presented as a clean editorial stack: Who we are → About Us → Vision → Commitment → Mission.

## Content (source of truth)

### Eyebrow
Who we are

### About Us
Established in 1995 in Mumbai, Maharashtra, DLS INTERIORS is a leading turnkey interior solutions firm specializing in end-to-end project execution. From concept to completion, we deliver high-quality interior solutions for commercial, residential, and hospitality projects.

### Vision
With decades of experience, we handle every aspect of interior work, ensuring seamless execution from scratch to the final handover. Our expertise spans design, planning, execution, and finishing, making us a trusted partner for clients looking for a hassle-free and professional approach.

### Commitment
At DLS INTERIORS, we are committed to delivering innovative, functional, and aesthetically superior interiors that align with our clients’ vision. Our skilled team, attention to detail, and commitment to quality set us apart in the industry.

Whether it’s a corporate office, a luxurious home, or a high-end hospitality space, we bring expertise, efficiency, and excellence to every project we undertake.

### Mission
At DLS INTERIORS, we believe in creating spaces that are not just beautiful but also functional and timeless. Our mission is simple yet significant: “Transforming Spaces, Enhancing Lives.”

We are dedicated to delivering seamless turnkey interior solutions with a focus on quality, innovation, and efficiency. From concept to completion, we ensure a hassle-free experience, turning visions into reality with precision and passion.

## Layout

Editorial vertical stack (Approach A):

1. Section with eyebrow **Who we are**
2. Four successive blocks, each with a mono uppercase label + body copy
3. Mission highlights the quote **“Transforming Spaces, Enhancing Lives.”** as a larger accent pull-line between its two paragraphs
4. Single column on all breakpoints; generous vertical rhythm; no cards

## Keep unchanged

- Header / footer / mobile nav
- `.page-intro` (heading, copy, studio image)
- `.about-image-band` (walnut band)
- Other pages

## Markup (`site/about.html`)

Replace `.about-manifesto` + `.principles` with something like:

```html
<section class="about-who section-pad">
  <div class="eyebrow reveal"><span></span>Who we are</div>
  <article class="about-block reveal">…About Us…</article>
  <article class="about-block reveal">…Vision…</article>
  <article class="about-block reveal">…Commitment…</article>
  <article class="about-block about-block--mission reveal">…Mission + quote…</article>
</section>
```

Headings: keep the existing `.eyebrow` div for “Who we are”. Each `article` uses an `h2` for its label (About Us, Vision, Commitment, Mission). The mission quote is a `<p class="about-mission-quote">`, not a heading.

## Styles (`site/css/style.css`)

- New rules under About: `.about-who`, `.about-block`, `.about-block h2`, `.about-block p`, `.about-mission-quote`
- Remove or leave unused: `.about-manifesto`, `.principles`, `.principle` (delete if unused elsewhere)
- Labels: DM Mono, uppercase, brass/muted tracking — match `.eyebrow` / address meta tone
- Body: Plus Jakarta Sans, readable measure (~60–70ch max-width)
- Quote: Marcellus or Cormorant, `--accent` color, slightly larger
- Mobile: tighten gaps; same single column

## Motion

Existing `.reveal` / IntersectionObserver — no new JS.

## Out of scope

- Changing intro copy or images
- New photography
- About page redesign beyond the middle section
- Syncing “Est. 1995” elsewhere on the site (footer still says craft studio copy)

## Success criteria

- All provided copy appears accurately (including the mission quote)
- Intro + walnut band still present
- Readable on desktop and ~390px mobile with no horizontal overflow
- Visual language matches existing DLS tokens (ivory, ink, accent, mono labels)
