---
name: review
description: Check this dashboard project (index.html, style.css, script.js) for bugs, messy code and accessibility problems, then explain the findings in plain, simple language. Use when the user types /review or asks to review, check, audit or look over the dashboard for problems.
---

# Review the dashboard

Look over the project for **bugs**, **messy code** and **accessibility issues**, then report back in plain words that someone new to coding could follow. **Only report: don't change any files** unless the user then asks for fixes.

The project is plain HTML, CSS and JavaScript with no build step and no tests. Read `CLAUDE.md` first: it explains how the parts fit together and lists known gotchas. Things it describes as intentional, like the clock living in the header or the gear spokes using solid colours, are not findings.

## 1. Run the quick checks

- `node --check script.js` catches syntax errors.
- Take screenshots of the page in both themes and at a wide and a narrow width, using the headless Chrome command in `CLAUDE.md`. Then look at them yourself. To screenshot dark mode, make a copy of the page in the scratchpad with the theme forced to dark; never edit the real files for this.
- If the user has Chrome connected, you can also click through the page for real: add, tick off and delete tasks; reload; switch the theme; try "New quote". Only do this if it's quick.

## 2. Read every file and look for

**Bugs: things that break or behave wrongly**
- To-do: empty or whitespace-only tasks, saved data that's corrupted or missing, deleting or ticking the wrong item, the counter going out of step, "Clear completed" when nothing is done.
- Date and greeting: wrong at midnight or at the 12:00 and 18:00 changeovers.
- Quotes: repeats, or an endless loop if the list ever had only one quote.
- Clock: hands showing the wrong time (12 vs 0, the hour hand's smooth movement), gears out of mesh or overlapping, wasted work in the animation loop.
- Theme: a flash of the wrong theme on load, the choice not being saved, `localStorage` being unavailable (private mode).
- Any user-typed text reaching `innerHTML`.

**Messy code: harder to read or change than it needs to be**
- Duplicated logic, magic numbers with no explanation, unclear names, dead code, colours hard-coded instead of using the CSS variables, CSS rules that override each other for no reason, comments that no longer match the code.
- Only flag things that really matter for a project this small. Don't push frameworks, build tools or big rewrites.

**Accessibility: can everyone use it?**
- Keyboard: every control can be reached with Tab, has a visible focus outline and works with Enter or Space.
- Screen readers: inputs have labels, icon-only buttons have names, and things like `aria-pressed` and the clock's `aria-label` stay accurate as things change.
- Colour contrast in **both** themes: at least 4.5:1 for normal text and 3:1 for large text and control outlines. Work out real ratios for colour pairs you're unsure of. A tiny `node -e` script using the WCAG relative-luminance formula is enough, and gold buttons with white text are worth checking.
- Motion: `prefers-reduced-motion` is respected.
- Zoom and small screens: nothing is cut off or overlaps at 200% zoom or on a narrow screen.

Before reporting anything, check it in the code. If you're not sure something is a real problem, leave it out, or say plainly that it's a maybe.

## 3. Report back

Write for a beginner. Use no jargon, or explain each term in a few words the first time it comes up.

Use this shape:

```
## Review summary
One or two sentences: overall health and the single most important thing to fix.

## 🐞 Bugs
## 🧹 Messy code
## ♿ Accessibility
```

For each finding, write a short entry:
- **What's wrong**, in one plain sentence.
- **Why it matters**: what a person using the page would actually notice.
- **Where**, as a clickable `file:line`.
- **How to fix**, in one or two sentences. A tiny code snippet is fine only if it makes things clearer.

Put the most important finding first in each section and tag each one **Fix soon**, **Worth fixing** or **Minor**. If a section has nothing, say "Nothing found" rather than padding it out. Finish with one line offering to fix the problems, and mention the **Fix soon** ones by name.
