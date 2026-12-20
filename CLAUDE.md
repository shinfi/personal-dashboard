# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A personal dashboard page in plain HTML, CSS and JavaScript. There is no framework, no build step, no package manager and no test suite, so don't add any of them unless asked. It shows a greeting and the date, a to-do list, a random quote, and an analog clock with turning gears in the top right of the header.

## Running and checking

- Open the page: `open index.html`. It runs straight from `file://`, so no server is needed.
- Syntax-check the script: `node --check script.js`
- Take a visual check without a browser window (wide, then narrow):
  ```sh
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --window-size=1280,800 --screenshot=/path/to/out.png "file://$PWD/index.html"
  ```
  Headless Chrome has a minimum window width of about 500px. Below that, screenshots look cut off even though the layout is fine, so use 560 or more to test the narrow layout.

## Architecture

`script.js` is one file in five independent sections: dark-mode toggle, date/greeting, to-do, quotes, gear clock. They share no state.

- **Theme:** colours come from CSS custom properties. `:root` holds the light values and `:root[data-theme="dark"]` overrides them, so new styles should use the variables rather than hard-coded colours. The first theme is set by an inline script in `<head>` before the page draws, so it never flashes the wrong theme. It uses the saved choice in `localStorage` key `dashboard.theme`, or the OS dark-mode setting if nothing is saved. The toggle code in `script.js` only handles clicks. The clock keeps the same colours in both themes.

- **To-do:** state is the `todos` array, saved as JSON in `localStorage` under the key `dashboard.todos`. Every change calls `save()` and then `renderTodos()`, which rebuilds the whole list. Task text must always be inserted with `textContent`, never `innerHTML`.
- **Quotes:** the `QUOTES` array holds `[text, author]` pairs. `showQuote()` never picks the same quote twice in a row.
- **Gear clock:** this part spans both files.
  - `index.html` holds the static SVG (viewBox 0–200, centre 100,100): the dial plate, an empty `#gears` group clipped to radius 82, the bezel ring, an empty `#marks` group, and the three hand groups. Drawing order matters: gears go under the bezel, and the hands go on top.
  - `script.js` generates the gears and hour marks into those empty groups. One `requestAnimationFrame` loop (`tick()`) rotates the hands and the gears.
  - **Gear meshing:** each gear in `GEARS` names a `parent` and an `angle`. Its position, spin direction, speed ratio and phase `offset` are all worked out from the parent. Every gear's pitch radius is `teeth * TOOTH`, so gears only mesh if they all use the same `TOOTH`. The phase `offset` puts a gap in the child exactly where the parent has a tooth, along the line between their centres. When adding a gear, check that it doesn't overlap gears it isn't meshed with.
  - The main gear turns 6° per second. If `prefers-reduced-motion` is set, the gears stand still but the hands still update.

## Gotchas

- Gear spokes are SVG `<line>`s coloured with solid colours (`solid` in `GEARS`), not gradients. A horizontal or vertical line has a zero-height or zero-width bounding box, so a gradient stroke on it doesn't draw at all.
- The dial plate is dark, so the hour and minute hands are light cream (`#f4ead2`). Dark hands become nearly invisible.
- Gear angles are `(seconds * 6 * ratio) % 360`. Multiply by the ratio *before* wrapping to 360°: wrapping first makes the faster gears jump once a minute.
- `renderTodos(focus)` rebuilds the whole list, so any action that re-renders must pass `{ index, part }` to put keyboard focus back.
- The theme colours were picked to meet WCAG contrast in both themes: text 4.5:1, borders and focus ring 3:1. Gold buttons use dark text (`--on-accent`). Check the ratios again when changing a colour.
- The theme button's visible label is always "Dark mode", with `aria-pressed` showing its state. Don't add an `aria-label` or swap the text, because the spoken name must match the visible one.
- The clock is part of the header's flex row, not fixed-position, so it can't cover the cards. Keep it that way.
