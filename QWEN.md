# CyberChibi — Qwen Code Context

CyberChibi is a static educational website (no build step) that introduces
K-12 students to cybersecurity through a four-level roadmap: Digital Citizen,
Cyber Explorer, Cyber Defender, and Cyber Professional.

## Project Layout

- `index.html` — the entire page content (header, sections, roadmap, footer).
- `index.css` — all styling; kid-friendly, fun colors.
- `book.js` — turns the page into an interactive "flip book" reader; it
  queries DOM nodes from `index.html` directly (no framework, no bundler).
- Images: logo + penguin photos used in the README header.

## Conventions for Qwen Bot

- Keep it simple: vanilla HTML/CSS/JS only. No frameworks or build tools.
- Audience is kids — language must stay age-appropriate, fun, and educational.
- When touching `book.js`, remember it depends on exact selectors in
  `index.html` (`main > section:nth-child(-n+2)`, `.roadmap-item`, etc.).
  Update both files together if you change the page structure.
- Follow existing checklist items in `TODO.txt`; mark them done as they land.

## Running Locally

No install needed to view the site — open `index.html` in a browser, or:

```bash
npx serve .
```

## Qwen Code Setup

Qwen Code (`@qwen-code/qwen-code`) is installed as a dev dependency.
See `docs/QWEN-BOT.md` for full setup instructions.
