/* ============================================================
   CoinBot — dedicated crypto-education chatbot for CyberChibi
   ------------------------------------------------------------
   Purpose: answer kids' questions about cryptocurrency & the
   blockchain in an age-appropriate, safety-first way.

   Design notes (matches repo conventions):
   - Vanilla JS, no dependencies, no build step.
   - Self-contained widget: injects its own markup + styles so
     index.html only needs <script src="coinbot.js"></script>.
   - Fully offline / deterministic rule-based responses (no API
     keys, nothing leaves the browser — important for a site
     aimed at minors).
   ============================================================ */

(function () {
  "use strict";

  /* -------------------- knowledge base -------------------- */
  /* Each entry: keywords -> kid-friendly answer.
     First match wins; entries are checked top to bottom. */
  var KB = [
    {
      keys: ["bitcoin", "btc"],
      a: "Bitcoin is the first and most famous cryptocurrency. It's digital money that runs on a public ledger called a blockchain — no bank needed. New bitcoins are created slowly (about every 10 minutes a 'block' is added), which is why people say it's scarce, like digital gold."
    },
    {
      keys: ["ethereum", "eth", "ether", "smart contract"],
      a: "Ethereum is a blockchain that can run tiny programs called smart contracts — like vending machines made of code: if you put X in, it automatically gives you Y out, with nobody to cheat the machine."
    },
    {
      keys: ["blockchain", "ledger", "distributed"],
      a: "A blockchain is a chain of 'blocks' of information that everyone can read but nobody can erase or rewrite. Think of a classroom notebook where every page is photocopied to every student — cheating one copy doesn't work because everyone else has the same pages."
    },
    {
      keys: ["mining", "miner"],
      a: "Mining is how some blockchains check transactions and add new blocks. Computers race to solve a hard puzzle, and the winner earns a small reward in crypto. It takes a LOT of electricity, which is why newer blockchains use greener methods."
    },
    {
      keys: ["wallet", "private key", "seed phrase", "public key", "address"],
      a: "A crypto wallet holds your keys, not coins. Your public address is like your mailbox (anyone can drop things in). Your private key / seed phrase is the ONLY key to that mailbox — never share it with anyone, ever. Anyone who asks for your seed phrase is trying to scam you."
    },
    {
      keys: ["scam", "fraud", "fake", "phishing", "stolen", "hack"],
      a: "Crypto scams to watch for: 'send me 1 BTC and I'll send back 2', fake celebrity giveaways, and tech-support scammers asking for your seed phrase. Rule of thumb: if someone promises free money or begs for your secret words, it's a scam. Tell a trusted adult!"
    },
    {
      keys: ["price", "worth", "value", "how much", "market"],
      a: "Crypto prices change constantly based on supply and demand — Bitcoin has doubled AND dropped by 80% more than once. This bot doesn't show live prices on purpose (privacy first!). Never invest money you can't afford to lose, and always talk to a parent or guardian first."
    },
    {
      keys: ["buy", "sell", "exchange", "invest", "trade"],
      a: "People buy and sell crypto on exchanges (like a stock market for crypto). But it's very risky and usually requires you to be 18+. The best 'investment' right now is learning how it works — that knowledge keeps you safe no matter what prices do."
    },
    {
      keys: ["stablecoin", "usdt", "usdc", "dollar"],
      a: "Stablecoins are cryptocurrencies designed to stay worth exactly $1, by being backed by real dollars or other assets. They give you the fast transfers of crypto without the wild price swings."
    },
    {
      keys: ["nft", "token", "mint"],
      a: "An NFT (non-fungible token) is a unique certificate on a blockchain that proves who owns a digital thing — like artwork or a game item. 'Non-fungible' means each one is unique; unlike a dollar bill, which you can swap for any other dollar."
    },
    {
      keys: ["halving"],
      a: "About every 4 years, Bitcoin's mining reward gets cut in half. It makes new bitcoins scarcer over time. The last halving was in 2024; the next one is expected around 2028."
    },
    {
      keys: ["crypto", "cryptocurrency", "coin", "digital money", "what is"],
      a: "Cryptocurrency is digital money secured by math (cryptography) instead of banks or governments. Transactions are recorded on a shared public ledger called a blockchain. Ask me about Bitcoin, wallets, mining, scams, or NFTs!"
    }
  ];

  var FALLBACK =
    "Hmm, I'm CoinBot and I know about Bitcoin, Ethereum, blockchains, wallets, mining, NFTs, stablecoins, and how to spot scams. Try asking me one of those! 🔎";

  /* ---------------------- matching ------------------------ */
  function findAnswer(text) {
    var t = text.toLowerCase();
    // score each KB entry by number of keyword hits; best score wins
    var best = null, bestScore = 0;
    for (var i = 0; i < KB.length; i++) {
      var score = 0;
      for (var j = 0; j < KB[i].keys.length; j++) {
        if (t.indexOf(KB[i].keys[j]) !== -1) score++;
      }
      if (score > bestScore) { bestScore = score; best = KB[i]; }
    }
    return best ? best.a : FALLBACK;
  }

  /* --------------------- widget UI ------------------------ */
  var CSS = [
    ".cb-fab{position:fixed;bottom:20px;right:88px;z-index:9999;border:none;",
    "border-radius:50%;width:60px;height:60px;font-size:28px;cursor:pointer;",
    "background:#00e5ff;color:#002b33;box-shadow:0 4px 14px rgba(0,0,0,.35)}",
    ".cb-fab:hover{transform:scale(1.07)}",
    ".cb-panel{position:fixed;bottom:90px;right:88px;z-index:9999;width:320px;",
    "max-width:calc(100vw - 40px);height:420px;max-height:calc(100vh - 120px);",
    "display:none;flex-direction:column;background:#0d1b2a;color:#e0f7fa;",
    "border:2px solid #00e5ff;border-radius:12px;overflow:hidden;",
    "font-family:system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5)}",
    ".cb-panel.open{display:flex}",
    ".cb-head{padding:10px 14px;background:#00e5ff;color:#002b33;font-weight:700}",
    ".cb-log{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}",
    ".cb-msg{max-width:85%;padding:8px 10px;border-radius:10px;font-size:14px;line-height:1.4}",
    ".cb-bot{background:#1b263b;align-self:flex-start}",
    ".cb-user{background:#00695c;align-self:flex-end}",
    ".cb-row{display:flex;border-top:1px solid #1b263b}",
    ".cb-input{flex:1;border:none;padding:10px;background:#0d1b2a;color:#e0f7fa;font-size:14px}",
    ".cb-input:focus{outline:2px solid #00e5ff}",
    ".cb-send{border:none;background:#00e5ff;color:#002b33;font-weight:700;padding:0 14px;cursor:pointer}"
  ].join("");

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function addMsg(text, who) {
    var m = el("div", "cb-msg " + who, text);
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }

  function build() {
    var style = el("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    fab = el("button", "cb-fab", "🪙");
    fab.setAttribute("aria-label", "Open CoinBot crypto helper");
    fab.title = "Ask CoinBot about crypto!";

    panel = el("div", "cb-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "CoinBot");
    panel.appendChild(el("div", "cb-head", "🪙 CoinBot — your crypto guide"));

    log = el("div", "cb-log");
    panel.appendChild(log);

    var row = el("div", "cb-row");
    input = el("input", "cb-input");
    input.placeholder = "Ask about Bitcoin, wallets, scams…";
    input.setAttribute("aria-label", "Ask CoinBot a question");
    var send = el("button", "cb-send", "Send");

    function ask() {
      var q = input.value.trim();
      if (!q) return;
      addMsg(q, "cb-user");
      input.value = "";
      setTimeout(function () { addMsg(findAnswer(q), "cb-bot"); }, 250);
    }
    send.addEventListener("click", ask);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") ask();
    });

    row.appendChild(input);
    row.appendChild(send);
    panel.appendChild(row);

    fab.addEventListener("click", function () {
      panel.classList.toggle("open");
      if (panel.classList.contains("open") && !log.hasChildNodes()) {
        addMsg("Hi! I'm CoinBot 🪙 — I explain crypto for future cyber analysts. What do you want to know?", "cb-bot");
      }
      input.focus();
    });

    document.body.appendChild(fab);
    document.body.appendChild(panel);
  }

  var fab, panel, log, input;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
