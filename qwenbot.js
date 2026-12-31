/* ============================================================
   QwenBot — the Qwen-powered AI assistant for CyberChibi
   ------------------------------------------------------------
   THIS IS THE QWEN BOT, NOT CoinBot.

   Key differences vs coinbot.js:
   - coinbot.js  = offline, rule-based crypto FAQ (no network).
   - qwenbot.js  = real AI chatbot talking to a Qwen model
                   (qwen3-coder-plus / qwen-plus) through an
                   OpenAI-compatible API endpoint.

   Design notes (matches repo conventions):
   - Vanilla JS, no dependencies, no build step.
   - Self-contained widget: injects its own markup + styles so
     index.html only needs <script src="qwenbot.js"></script>.
   - The user supplies their OWN DashScope API key in the chat
     header settings; it is stored only in localStorage and is
     sent ONLY to the configured Qwen endpoint. Nothing else.

   NOTE FOR A PUBLIC SITE: browser-side calls expose the key to
   anyone who inspects the page. For production, put a tiny
   proxy in front of DashScope and set QWENBOT_CONFIG.endpoint
   to your proxy URL instead. See docs/QWEN-BOT-WEBSITE.md.
   ============================================================ */

(function () {
  "use strict";

  /* -------------------- configuration -------------------- */
  var QWENBOT_CONFIG = {
    // OpenAI-compatible Qwen endpoint (Alibaba Cloud DashScope).
    endpoint: "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
    model: "qwen-plus",
    name: "QwenBot",
    tagline: "Powered by Qwen",
    systemPrompt:
      "You are QwenBot, the friendly AI assistant on CyberChibi, a cybersecurity " +
      "learning site for K-12 kids. Answer questions about computers, internet " +
      "safety, cybersecurity, crypto and programming. Keep answers short " +
      "(2-4 sentences), simple, and age-appropriate. Never give instructions for " +
      "hacking, cheating, or anything unsafe. If asked about money/investing, " +
      "educate only — never recommend buying anything.",
    maxHistory: 8
  };

  /* Expose config + a programmatic API for tinkering in DevTools */
  window.QwenBot = {
    config: QWENBOT_CONFIG,
    ask: function (text) { return sendQuestion(text); }
  };

  var KEY_STORAGE = "cyberchibi_qwenbot_apikey";

  /* -------------------- widget markup -------------------- */
  var css = [
    ".qb-btn{position:fixed;bottom:20px;right:20px;z-index:9998;width:56px;height:56px;",
    "border-radius:50%;border:none;cursor:pointer;font-size:26px;background:#615aff;color:#fff;",
    "box-shadow:0 4px 14px rgba(0,0,0,.3)}",
    ".qb-btn:hover{transform:scale(1.06)}",
    ".qb-panel{position:fixed;bottom:88px;right:20px;z-index:9999;width:min(340px,92vw);",
    "height:440px;max-height:70vh;display:none;flex-direction:column;background:#101223;",
    "color:#e8eaf6;border:1px solid #615aff;border-radius:14px;overflow:hidden;",
    "font-family:system-ui,Segoe UI,Roboto,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)}",
    ".qb-panel.qb-open{display:flex}",
    ".qb-head{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#1a1d3a;",
    "border-bottom:1px solid #2c2f55}",
    ".qb-title{font-weight:700;font-size:15px;flex:1}",
    ".qb-sub{font-size:10px;color:#9fa8da;font-weight:400;display:block}",
    ".qb-gear{background:none;border:none;color:#9fa8da;cursor:pointer;font-size:16px}",
    ".qb-log{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}",
    ".qb-msg{max-width:85%;padding:8px 10px;border-radius:10px;font-size:13px;line-height:1.45;",
    "white-space:pre-wrap;word-wrap:break-word}",
    ".qb-user{align-self:flex-end;background:#615aff;color:#fff;border-bottom-right-radius:3px}",
    ".qb-bot{align-self:flex-start;background:#23264a;border-bottom-left-radius:3px}",
    ".qb-err{align-self:flex-start;background:#5b1f2e;color:#ffd7dd}",
    ".qb-set{padding:8px 12px;background:#151833;border-bottom:1px solid #2c2f55;display:none}",
    ".qb-set.qb-show{display:block}",
    ".qb-set input{width:100%;box-sizing:border-box;padding:6px 8px;border-radius:6px;",
    "border:1px solid #2c2f55;background:#0c0e1c;color:#e8eaf6;font-size:12px}",
    ".qb-set small{display:block;margin-top:4px;color:#9fa8da;font-size:10px}",
    ".qb-in{display:flex;gap:6px;padding:10px;border-top:1px solid #2c2f55}",
    ".qb-in input{flex:1;padding:8px 10px;border-radius:8px;border:1px solid #2c2f55;",
    "background:#0c0e1c;color:#e8eaf6;font-size:13px}",
    ".qb-in button{padding:8px 14px;border-radius:8px;border:none;background:#615aff;color:#fff;",
    "cursor:pointer;font-weight:600}",
    ".qb-in button:disabled{opacity:.5;cursor:wait}",
    ".qb-stop{background:#8a2b3a !important}",
    ".qb-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 10px 8px}",
    ".qb-chip{border:1px solid #2c2f55;background:#1a1d3a;color:#9fa8da;border-radius:999px;",
    "padding:4px 10px;font-size:11px;cursor:pointer}",
    ".qb-chip:hover{background:#615aff;color:#fff;border-color:#615aff}",
    ".qb-typing span{display:inline-block;width:6px;height:6px;margin-right:3px;border-radius:50%;",
    "background:#9fa8da;animation:qbBlink 1.2s infinite}",
    ".qb-typing span:nth-child(2){animation-delay:.2s}",
    ".qb-typing span:nth-child(3){animation-delay:.4s}",
    "@keyframes qbBlink{0%,80%,100%{opacity:.25}40%{opacity:1}}",
    "@media (max-width:480px){.qb-panel{width:calc(100vw - 24px);right:12px}.qb-btn{right:12px;bottom:12px}}",
    "@media (prefers-reduced-motion: reduce){.qb-typing span{animation:none}}"
  ].join("");

  var html = [
    '<button class="qb-btn" id="qbToggle" title="Chat with QwenBot" aria-label="Open QwenBot chat">🤖</button>',
    '<div class="qb-panel" id="qbPanel" role="dialog" aria-label="QwenBot chat">',
    '  <div class="qb-head"><span class="qb-title">QwenBot',
    '    <span class="qb-sub">Powered by Qwen (' + QWENBOT_CONFIG.model + ')</span></span>',
    '    <button class="qb-gear" id="qbGear" title="API key settings">⚙️</button></div>',
    '  <div class="qb-set" id="qbSet">',
    '    <input type="password" id="qbKey" placeholder="Paste your DashScope API key (sk-...)" />',
    '    <small>Stored only in this browser (localStorage) and sent only to the Qwen endpoint.</small></div>',
    '  <div class="qb-log" id="qbLog"></div>',
    '  <div class="qb-chips" id="qbChips">',
    '    <button class="qb-chip">What is a password?</button>',
    '    <button class="qb-chip">How do I spot a scam link?</button>',
    '    <button class="qb-chip">What is Bitcoin?</button>',
    '    <button class="qb-chip">How do hackers get in?</button></div>',
    '  <div class="qb-in">',
    '    <input id="qbInput" placeholder="Ask me about cyber safety…" />',
    '    <button id="qbSend">Send</button></div>',
    "</div>"
  ].join("\n");

  /* -------------------- state -------------------- */
  var history = []; // {role:'user'|'assistant', content:string}
  var busy = false;
  var controller = null; // AbortController for the in-flight request

  function apiKey() {
    try { return localStorage.getItem(KEY_STORAGE) || ""; } catch (e) { return ""; }
  }

  function addBubble(cls, text) {
    var log = document.getElementById("qbLog");
    var d = document.createElement("div");
    d.className = "qb-msg " + cls;
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  /* -------------------- Qwen API call -------------------- */
  function askQwen(userText, signal) {
    var messages = [{ role: "system", content: QWENBOT_CONFIG.systemPrompt }]
      .concat(history.slice(-QWENBOT_CONFIG.maxHistory))
      .concat([{ role: "user", content: userText }]);

    return fetch(QWENBOT_CONFIG.endpoint, {
      method: "POST",
      signal: signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + apiKey()
      },
      body: JSON.stringify({
        model: QWENBOT_CONFIG.model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 300
      })
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          throw new Error("HTTP " + r.status + ": " + t.slice(0, 180));
        });
      }
      return r.json();
    }).then(function (j) {
      var choice = j && j.choices && j.choices[0];
      if (!choice || !choice.message) throw new Error("Unexpected API response shape.");
      return choice.message.content.trim();
    });
  }

  function setSendMode(sending) {
    var btn = document.getElementById("qbSend");
    btn.textContent = sending ? "Stop" : "Send";
    btn.classList.toggle("qb-stop", sending);
    btn.disabled = false;
  }

  function stopRequest() {
    if (controller) controller.abort();
  }

  function sendQuestion(text) {
    if (!text) return;
    if (busy) { stopRequest(); return; } // Send button doubles as Stop while busy
    if (!apiKey()) {
      document.getElementById("qbSet").classList.add("qb-show");
      addBubble("qb-err", "I need a Qwen API key first! Click ⚙️ above and paste your DashScope key (starts with sk-).");
      return;
    }
    busy = true;
    setSendMode(true);
    addBubble("qb-user", text);
    // Animated three-dot typing indicator instead of plain "…thinking"
    var thinking = addBubble("qb-bot qb-typing", "");
    for (var i = 0; i < 3; i++) thinking.appendChild(document.createElement("span"));
    controller = new AbortController();
    askQwen(text, controller.signal)
      .then(function (answer) {
        thinking.classList.remove("qb-typing");
        thinking.textContent = answer;
        history.push({ role: "user", content: text });
        history.push({ role: "assistant", content: answer });
      })
      .catch(function (err) {
        thinking.remove();
        if (err && err.name === "AbortError") {
          addBubble("qb-bot", "(stopped)");
        } else {
          addBubble("qb-err", "Oops, the Qwen API said: " + err.message);
        }
      })
      .finally(function () {
        busy = false;
        controller = null;
        setSendMode(false);
        document.getElementById("qbLog").scrollTop = 1e9;
      });
  }

  /* -------------------- boot -------------------- */
  function init() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var wrap = document.createElement("div");
    wrap.innerHTML = html;
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);

    var panel = document.getElementById("qbPanel");
    document.getElementById("qbToggle").addEventListener("click", function () {
      panel.classList.toggle("qb-open");
      if (panel.classList.contains("qb-open")) document.getElementById("qbInput").focus();
    });
    document.getElementById("qbGear").addEventListener("click", function () {
      var s = document.getElementById("qbSet");
      s.classList.toggle("qb-show");
      var inp = document.getElementById("qbKey");
      inp.value = apiKey();
      inp.onchange = inp.onblur = function () {
        try { localStorage.setItem(KEY_STORAGE, inp.value.trim()); } catch (e) {}
      };
    });
    document.getElementById("qbSend").addEventListener("click", function () {
      var i = document.getElementById("qbInput");
      sendQuestion(i.value.trim());
      i.value = "";
    });
    document.getElementById("qbInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter") document.getElementById("qbSend").click();
    });
    // Quick-question starter chips
    document.getElementById("qbChips").addEventListener("click", function (e) {
      var chip = e.target.closest(".qb-chip");
      if (!chip) return;
      sendQuestion(chip.textContent);
      this.style.display = "none"; // hide starters after first question
    });

    addBubble("qb-bot", "Hi! I'm QwenBot 🤖 — a real AI powered by Qwen. Ask me anything about staying safe online, hacking careers, Bitcoin, or code!");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
