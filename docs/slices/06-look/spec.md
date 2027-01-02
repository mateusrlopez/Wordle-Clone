# Slice 06: Look

**Goal:** colors, font, icon, header, board, pieces, keys, button and window exist as approved, in every state.

**Criteria:** none. It follows the numbers of the requirements for accessibility, width and browsers.

## Risk

```yaml
risk:
  level: medium
  reasons:
    - "Every later screen uses these components."
    - "No rule, saved data or contract changes, and a revert undoes it."
```

## Scope

**Modules:** `src/shared/`, `src/game/`, `src/i18n/`, `src/app/` and `src/play/`.

**Shared files:** `tests/`, `stryker.config.json` and `public/licenses/`.

**Read:** `docs/design.md`, `docs/design/` (the approved look: no other mockup), `docs/architecture.md` (Modules, Security and data, Tests), `AGENTS.md`.

## Decisions already made

- **`/pt` and `/en`** show the opening of the design: header, empty board with the first attempt outlined and in progress, and keyboard not working, with `aria-disabled` and no other sign. The language links work. Statistics and help are normal buttons that do nothing until slices 12 and 14.
- **Page of examples**, chosen by the user: `/pt/examples` and `/en/examples` show every state below with the real components, at the sizes of the game in that screen, each under a short title in the language of the page. The content is in `play/`, and `app/` has only the route. No page links to it, and search engines are told not to index it. Each later slice removes what the game already shows, and slice 14 deletes what is left.
- **Examples:** the board at the opening, in the middle and finished, with the words of the reference screens. The keyboard unused, with the three marks, and waiting for a reply. The main button. A short window and one taller than the screen.
- **Changes the user asks for** after seeing the examples go first to `docs/design.md`, and then to the code.
- **Components receive their state.**
- **The side of a piece** is calculated in CSS, by the rule of the design.
- **Font:** one variable file, only with the axis of weight, 500 to 800, Latin subset of Google Fonts, in the repository, loaded with `next/font/local`. Its license, OFL 1.1, goes complete in `public/licenses/`. No new package.
- **Icon:** `favicon.svg` for the tabs, and a PNG of 180 px, without round corners, for the home screen.
- **Window:** the `<dialog>` of the browser, opened as modal. Who opens it can choose another element for the first focus, for slice 13.
- **Mutation** in CI also covers `src/shared/model/`.

## Risky cases

| Case | Result |
|---|---|
| `/pt` at 320 x 568, 375 x 667, 768 x 1024, 1024 x 768 and 1280 x 800 | Board and whole keyboard visible without scrolling. Side of the piece: 42, 48, 72, 64 and 64 px |
| 320 x 480, and 844 x 390 | Side of 36 px, and the page scrolls only down |
| A width of 359, 360, 599 and 600 px, and 600 px of width with 999 and 1000 px of height | The measures of each row of the table of the design |
| The send key in Portuguese and English, at 320 px | The whole text is visible. With the spacing of WCAG it may pass the key by about 1 px, without touching the next one |
| Text at 200%, and the text spacing of WCAG 1.4.12 | Nothing is cut or covered. Pieces, keys and header keep their size |
| High contrast of the system | The border of each mark, as in quality rule 10 |
| Reduced motion | A pressed key does not move. The present piece stays crooked |
| `Á` and `Ç` in a piece | Whole, inside the piece |
| The same letter with two marks in different attempts | Its key shows the best one |
| Keyboard waiting | Three dots in the send key, announced as sending, and all keys with `aria-disabled` |
| A screen reader in the board | Each attempt with its number and if it is empty or in progress. Each piece with its letter, and its mark if it has one. Each key already used with its mark |
| Focus by keyboard on a key, a link, a button and the window | The white ring, whole, and on a key also the dark one |
| The window: its button, Esc, and a click that begins and ends outside | It closes, and the focus returns to the control that opened it |
| A click that begins inside the window and ends outside, or the opposite | It stays open |
| The window taller than the screen | Only its content scrolls, and it takes the focus, with the name of the window. The short one does not |
| `/`, `/pt`, `/en` and the two pages of examples, in the built game | No request to another site, no error in the console, no style blocked |
| `/fr/examples` | Status 404 |

## How to verify

- `npm run check`. The five sizes, reduced motion, larger text, text spacing and high contrast, in Chromium. The window and axe, in the three browsers, in both languages.
- `pages.spec.ts` expects that `/pt` and `/en` show nothing and accepts a missing icon. Both give place to the new behavior. No other case leaves.
- **Captures** of `/pt` in the five sizes, and of the examples in both languages at 375 and 1280 px.
- **Mutation by hand:** not needed: no rule changes.
- **Before the merge**, the user sees the examples running.
- **Going back:** revert the pull request.

## Not in this slice

- Playing, messages and result: slice 07. The space of the message is already reserved
- Movements: slice 08. A pressed key goes down here
- The windows of statistics and help: slices 12 and 14. The look of `/`: slice 10
