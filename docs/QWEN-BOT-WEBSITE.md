# QwenBot — the Qwen-powered AI chatbot on the website

> **This is NOT CoinBot.** Two bots now live on the site, side by side:
>
> | | 🪙 CoinBot (`coinbot.js`) | 🤖 QwenBot (`qwenbot.js`) |
> |---|---|---|
> | Brains | Hardcoded rule-based FAQ | Real Qwen LLM via API |
> | Network | None — 100% offline | Calls DashScope (Qwen endpoint) |
> | Topics | Crypto only | Anything (cyber safety, code, crypto…) with a kid-safe system prompt |
> | Needs a key? | No | Yes — user's own DashScope key, entered in ⚙️ settings |
>
> Both are loaded from `index.html`, so you can compare them directly.

## What it is

`qwenbot.js` adds a floating 🤖 chat widget to the CyberChibi page. It talks
to a real Qwen model (`qwen-plus` by default) through Alibaba Cloud
DashScope's OpenAI-compatible chat-completions endpoint, keeping short
conversation history and a kid-safe system prompt.

## Using it

1. Open `index.html` in a browser.
2. Click the 🤖 button (bottom-right).
3. Click ⚙️ and paste a DashScope API key (starts with `sk-`). Get one free-tier
   key at https://dashscope.console.aliyun.com/ (international: https://bailian.console.aliyun.com/).
4. Ask questions!

Tweak live from DevTools:

```js
QwenBot.config.model = "qwen-turbo";   // swap model
QwenBot.config.systemPrompt = "...";   // change personality
QwenBot.ask("what is phishing?");      // send programmatically
```

## Security / privacy notes (important)

- The API key is stored only in that visitor's `localStorage` and sent only to
  the configured endpoint. Nothing is typed anywhere else.
- **Do not hardcode your own key into this file** if the site is public —
  anyone viewing source could steal it. For production, front DashScope with a
  tiny serverless proxy and point `QwenBot.config.endpoint` at it.
- Because a real LLM answers, always keep the kid-safe system prompt; consider
  content filtering on the proxy for a K-12 audience.

## Files touched by this PR

- `qwenbot.js` — new bot widget (the actual Qwen integration)
- `index.html` — loads `qwenbot.js` alongside `coinbot.js`
- `docs/QWEN-BOT-WEBSITE.md` — this guide
