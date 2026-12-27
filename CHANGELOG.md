# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- **Pixi 8: the drawing calls of Pixi 4 to 7 draw what they draw there.** On Pixi 8, PixiDom gives
  `Graphics` the old calls (`beginFill`, `lineStyle`, `drawRect`, ...). Only rectangles, rounded
  rectangles, circles and single segments were drawn by them; `drawEllipse`, `drawPolygon`, `drawStar`,
  `arc`, the curves and every filled path were left to Pixi 8's own methods of those names, which wait
  for an `endFill` that PixiDom had replaced. Such a shape was not drawn, or was filled with the next
  rectangle in that rectangle's colour. All of them are drawn now, each in its own styles
  (`src/legacy-graphics.ts`): a shape at once, a line of several segments as one polygon with its
  joins, and a shape with neither a fill nor an outline not at all.
- **Pixi 8's own path calls are Pixi 8's again.** `moveTo` and `lineTo` were replaced for every
  `Graphics` on the page, so `moveTo().lineTo().fill()` drew nothing. The old calls now take over a
  `Graphics` at its first `beginFill` or `lineStyle` and give it back when it is cleared.
- A page that holds two copies of PixiDom (a library bundled with its own) gets these calls from the
  newer copy, whichever loads first.

### Added

- `example/LegacyGraphics` and `tests/e2e/legacy-graphics.example.spec.ts`: eighteen drawings by the old
  calls, drawn by every Pixi from 4 to 8 and laid over Pixi 4's picture cell by cell.

## [1.0.0] - 2026-07-15

First stable release.

### Components

- **PixiElement** — base display object with DOM-like event handling.
- **TextField** — text input with cursor, selection, keyboard handling, and
  cancelable `beforeinput` events for undo/redo.
- **TextArea** — multi-line text input with wrapping and wheel scrolling, built
  on a pure text-layout module.
- **Button** — customizable buttons with hover/pressed states.
- **Toggle** — animated toggle switches with optional labels.
- **Slider** — draggable value slider with customizable appearance.
- **ScrollList** / **ScrollBar** — virtualized scrollable lists with an optional
  draggable scrollbar and mouse-wheel support.
- **FontLoader** and first-class BitmapText support.

### Compatibility

- Works across PixiJS v4, v5, v6, v7, and v8 through a version-adaptive
  `PixiAdapter`, including a forced WebGPU renderer path on v8.
- Ships CommonJS, ESM, and UMD builds with correct `exports` conditions and
  per-format TypeScript declarations (`.d.mts` / `.d.cts`).
- No runtime dependencies beyond the `pixi.js` peer dependency.

### Tooling

- Cross-version end-to-end visual regression suite (Playwright) and a
  consumer-compatibility smoke test spanning Node 16–24.
- Interactive component demo published to
  [visgotti.github.io/PixiDom](https://visgotti.github.io/PixiDom).

[1.0.0]: https://github.com/visgotti/PixiDom/releases/tag/v1.0.0
