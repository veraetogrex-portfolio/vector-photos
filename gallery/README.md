# VECTOR Photos — Library, Places, Edit & Memories

**Drag a photo into an album and watch the cover change.**

![VECTOR Photos — Library, Places, Edit & Memories preview](preview.gif)

**Live demo:** [veraetogrex-portfolio.github.io/vector-photos/gallery](https://veraetogrex-portfolio.github.io/vector-photos/gallery/) · **Mockup:** [full-screen version](https://veraetogrex-portfolio.github.io/vector-photos/gallery/mockup/vector-photos-gallery.html)

An interactive desktop photo gallery: drag a photo into an album with a FLIP grid reflow, a map group that spreads into the day's photos with a drawn path, a before/after compare line and an in-place memory player. Zero-dependency HTML/CSS/JS.

## Try it

- The app opens on Library for Mina Park: a trip to Port Alder, Oct 11–14. The Tram 12 photo sits in the first row of the grid, level with the Albums column, where Port Alder · October holds 47 photos. Badges mark videos, a burst, favourites and an edited shot; the filters above the grid read All 48 · 12 · Videos 9 · Edited 3.
- Drag the tram onto the album: the photo lifts out of its cell, shrinks and follows the pointer, a dashed outline keeps its place and the album opens a teal frame with Add to album. Let go on it: the photo lands as the new cover, the count goes to 48, Added appears and the later photos slide into the gap. Let go anywhere else and it flies back to its cell.
- Open Places: Port Alder on a map with three groups — Old Quarter 18, Harbor 11, Hillside 9. Click Old Quarter: five photos of Oct 11 spread along the streets and a dotted path joins them in shooting order, 09:12 → 21:40, with a ring on the tram. The panel lists the same five and a photos-by-hour chart.
- Open Edit: the tram fills the stage with the compare line at the left edge. Drag the line: the warm edit grows from the left, the histogram shifts and Light +18 and Warmth +12 light up.
- Open Memories and press Play on Port Alder, October 2026: the memory opens where its card was, the first segment fills, and the tram slides in as photo 2 of 32. Library in the sidebar puts everything back.

## Use it

Three files and a folder of photos, no build step, no dependencies:

```
index.html   markup: four sections in one app shell
style.css    styles and motion
script.js    logic: drag into an album, map group, compare line, memory player
assets/      photos and portraits
```

Download the repo and open `gallery/index.html`, or copy `gallery/` into your project.

## License

MIT
