# Setting Up the Qwen Bot (Qwen Code) for CyberChibi Research

This repo is configured to use [Qwen Code](https://github.com/QwenLM/qwen-code),
the terminal AI coding agent from the Qwen team, as a research/build helper.

## 1. Install

Already done in this branch — Qwen Code is a local dependency:

```bash
npm install
npx qwen --version   # should print e.g. 0.15.x
```

## 2. Authenticate

Pick ONE of these options:

### Option A — Qwen OAuth (free, recommended)

```bash
npx qwen
```

On first launch, choose **Login with Qwen OAuth** and follow the browser prompt.
Credentials are stored under `~/.qwen/oauth_creds.json`.

### Option B — API key (OpenAI-compatible / DashScope / other providers)

1. Copy the example settings file:

   ```bash
   cp .qwen/settings.json.example .qwen/settings.json
   ```

2. Put your key in a `.env` file at the repo root (git-ignored):

   ```bash
   echo 'QWEN_API_KEY=sk-your-key-here' >> .env
   ```

3. Launch `npx qwen` — it will pick up `.qwen/settings.json` automatically.

## 3. Project Context

`QWEN.md` at the repo root is loaded automatically every session and tells the
bot about the project layout, conventions (vanilla HTML/CSS/JS, kid-friendly
content), and gotchas (e.g. `book.js` selector coupling with `index.html`).
Keep it updated as the site grows.

## 4. Usage Tips for Research Tasks

- Ask for plans before code: `/summary`, or just say "propose an approach".
- Use `@index.html` in prompts to pull specific files into context.
- Approve edits review-by-review; nothing is committed without you running git.
- Branch per task (like this one: `feat/setup-qwen-bot`) and keep `main` clean.

## Notes

- `.qwen/settings.json` and `.env` are git-ignored so secrets never get pushed.
- To update the bot: `npm update @qwen-code/qwen-code`.
