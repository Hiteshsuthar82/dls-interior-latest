# Recent Projects (Home) — Design

## Goal
Restyle the Home “Recent projects” section to match the staggered card mock, using existing DLS project data (3 cards).

## Content
1. The Nair Residence — Residential / Bandra — 2024  
2. Monsoon House — Residential / Alibaug — 2023  
3. The Grain Room — Furniture / Collection 03 — 2024  

## Layout
- Staggered 2-column grid: card 1 landscape (offset down), card 2 portrait (raised), card 3 landscape under card 1  
- Each card: image, category badge (top-left), circular arrow (bottom-right), serif title, uppercase meta + italic year  
- Keep section heading + “Explore the archive”  
- Mobile: single column, no vertical offset  

## Approach
Override styles + light DOM enhancer in `site/` so React list markup becomes the card UI without rebuilding the SPA.
