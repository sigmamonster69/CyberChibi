# 🪙 CoinBot — Dedicated Crypto Helper

CoinBot is a self-contained, offline chatbot widget that answers kid-friendly
questions about cryptocurrency and the blockchain. It lives in `coinbot.js`
and attaches itself to any page that loads it with:

```html
<script src="coinbot.js"></script>
```

## What it does

- Adds a floating 🪙 button (bottom-right). Clicking opens a chat panel.
- Answers questions about: Bitcoin, Ethereum, blockchains, wallets & seed
  phrases, mining, scams/phishing, prices/investing, stablecoins, NFTs, and
  the halving.
- Safety-first: never asks for personal info, warns about seed-phrase scams,
  and points kids to a trusted adult.

## Privacy & safety design

- **100% client-side.** No network requests, no API keys, no analytics.
  Nothing the child types ever leaves their browser.
- **Deterministic rule matching** (keyword scoring against a built-in
  knowledge base) rather than an LLM call — appropriate for a site aimed at
  minors under COPPA-style caution.

## Customizing

All content lives in the `KB` array near the top of `coinbot.js`. Each entry:

```js
{ keys: ["keyword1", "keyword2"], a: "Kid-friendly answer..." }
```

To add a topic, append an entry. Matching picks the entry with the most
keyword hits; edit `FALLBACK` to change the "I don't know" reply.

## Future ideas

- Swap the rule engine for a Qwen-powered backend later (see `docs/QWEN-BOT.md`)
  once there's a privacy policy + parental consent flow.
- Add a mini quiz mode tied to roadmap levels.
- Localize answers.
