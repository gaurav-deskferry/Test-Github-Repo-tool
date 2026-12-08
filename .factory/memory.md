# Project memory

Notes the coding agents read before working here. Written by Loopferry when a run learns something,
and yours to edit, reorder or delete at any time.

## Gotchas

- index.html: the book is a Canvas2D software 3D renderer (no CSS 3D, no dependencies). Card art is painted once into offscreen canvases (CHAPTERS[].cards[].paint), then mapped onto subdivided quads each frame. A portal card's paint() receives the next chapter's wall texture, which is what makes the dive seamless; keep portal rects 5:3 like the wall (4×2.4 page).

## Conventions

- index.html: portal card rects must be 5:3 (same as the 4x2.4 page) so the dive ends exactly on the next chapter's wall pose; a portal card's paint() receives the next chapter's wall canvas.
