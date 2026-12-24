# CaseWell Free: design

Warm linen pages, serif headlines and a deep espresso brown. Senior and calm, made for a boutique law firm.

## Color roles

Sections read roles, never colors. Dark panels (`theme-dark`) swap the values of the same roles.

| Role | Light | Dark panel | Use |
|---|---|---|---|
| `--role-page` | #faf7f5 | #1c1d1a | Page background |
| `--role-surface` | #f2ece9 | #262723 | Cards, sand bands |
| `--role-surface-2` | #ebe5e2 | #2e2f2a | Quiet cards and chips |
| `--role-ink` | #2c2e29 | #faf7f5 | Headlines and text |
| `--role-ink-muted` | #736863 | #b0a7a1 | Second half of a headline, longer text |
| `--role-line` | #dbd6d4 | #3a3b36 | Borders and thin lines |
| `--role-accent` | #3e2a1f | a pale shade of the accent | Main buttons, the brown panels, the logo |
| `--role-accent-deep` | #2e1f17 | a pale shade of the accent | Hover of the main button |

One accent color. `npm run recolor -- "#1f3d63"` sets your own, and the deep and pale shades follow it. Do not add a second one. Dark, quiet colors suit this page best: navy, bottle green, oxblood.

## Type

- Source Serif 4 for headlines (weight 500 for `h1` and `h2`, 400 on cards), Geist for text, Geist Mono in capitals for the small label above a headline.
- `h1` and `h2` have their size without a class. On cards use `heading-style-h2` to `heading-style-h6`.
- The second half of a headline can be quieter: put it in a `span` with the class `text-900`.
- One `h1` on the page. Section headlines are `h2`.

## Shape and space

- Cards and photos have soft 12 px corners, buttons are full pills. Almost no shadows.
- A thin line (`Divider`) stands between two sections.
- One main button and one secondary button at most in a group.

## Pictures

- Real people at work in soft window light: tables, papers, wood, plain clothes, warm browns. No gavels, no columns, no handshakes.
- White text on a photo needs the dark overlay the template puts there.

## Writing

- Speak like a senior partner: short, exact, calm. Say who does the work and what happens next.
- Headlines up to 8 words, lead texts up to 25.
- Names, admissions, results and awards come only from the firm. No number is better than an invented one.
- Never promise a result, and never compare the firm with others by name. Rules for attorney advertising differ by state.
