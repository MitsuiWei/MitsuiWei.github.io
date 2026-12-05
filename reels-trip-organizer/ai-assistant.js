(function () {
  "use strict";
  var cfg = window.TRIPSHELF_AI || {};
  var btn = document.getElementById("ai-classify");
  var status = document.getElementById("ai-status");
  var captcha = document.getElementById("ai-turnstile");
  var resultBox = document.getElementById("ai-result");
  if (!btn || !status || !captcha || !resultBox) return;
  var siteKey = typeof cfg.turnstileSiteKey === "string" ? cfg.turnstileSiteKey.trim() : "";
  var base = typeof cfg.apiBase === "string" ? cfg.apiBase.trim().replace(/\/+$/, "") : "";
  var validBase = false;
  try {
    var u = new URL(base);
    validBase = u.protocol === "https:" && !u.username && !u.password && u.origin === base && !u.search && !u.hash;
  } catch (e) { validBase = false; }
  if (!validBase || !siteKey) {
    btn.disabled = true;
    btn.title = "Gemini 後端尚未部署，現有收藏功能不受影響";
    status.textContent = "Gemini 串接程式已準備，但尚未啟用雲端後端與金鑰。你仍可手動整理收藏。";
    return;
  }
  btn.disabled = true;
  status.textContent = "正在載入真人驗證…";
  captcha.style.display = "block";
  var widgetId = null;
  var cancel = null;
  var onTurnstileReady = function () {
    if (!window.turnstile || widgetId !== null) return;
    widgetId = window.turnstile.render(captcha, {
      sitekey: siteKey,
      action: "classify",
      callback: function () {
        btn.disabled = false;
        status.textContent = "真人驗證完成，可以使用 Gemini 分類。";
      },
      "expired-callback": function () {
        btn.disabled = true;
        status.textContent = "驗證已過期，請重新完成驗證。";
      },
      "error-callback": function () {
        btn.disabled = true;
        status.textContent = "驗證無法使用，請重新整理頁面。";
      }
    });
  };
  window.tripShelfTurnstileReady = onTurnstileReady;
  if (window.turnstile) onTurnstileReady();
  else {
    var script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=tripShelfTurnstileReady";
    script.async = true;
    script.defer = true;
    script.onerror = function () {
      status.textContent = "無法載入驗證元件，暫時不能使用 Gemini。";
    };
    document.head.appendChild(script);
  }
  btn.addEventListener("click", async function () {
    if (!window.turnstile || widgetId === null) return;
    var token = window.turnstile.getResponse(widgetId);
    if (!token) {
      status.textContent = "請先通過真人驗證。";
      return;
    }
    var get = function (id) { return document.getElementById(id).value.trim(); };
    var data = {
      title: get("title"),
      description: get("description"),
      city: get("city"),
      place: get("place"),
      notes: get("notes"),
      turnstileToken: token
    };
    if ((data.title + data.description + data.notes + data.place).length < 5) {
      status.textContent = "請先貼上影片介紹文字、字幕或備註，AI 無法只靠網址判斷內容。";
      return;
    }
    btn.disabled = true;
    btn.textContent = "Gemini 分析中…";
    status.textContent = "只分析你填寫的文字，不會抓取 Instagram 影片。";
    resultBox.textContent = "";
    resultBox.style.display = "none";
    cancel = new AbortController();
    var timeout = setTimeout(function () { cancel.abort(); }, 33000);
    try {
      var res = await fetch(base + "/api/classify", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data),
        signal: cancel.signal
      });
      var payload = await res.json();
      if (!res.ok || !payload.ok || !payload.result) {
        throw new Error(payload.message || (res.status === 429 ? "免費額度暫時用完" : "Gemini 分類失敗"));
      }
      var output = payload.result;
      var known = ["restaurant", "sight", "shopping", "stay", "other"];
      if (known.indexOf(output.category) >= 0) document.getElementById("category").value = output.category;
      ["title", "city", "place", "notes"].forEach(function (key) {
        var field = document.getElementById(key);
        if (!field.value.trim() && typeof output[key] === "string") field.value = output[key];
      });
      resultBox.textContent = "已根據你提供的文字建議分類（信心：" +
        ({"high":"高", "medium":"中", "low":"低"}[output.confidence] || "未標示") +
        "）。請確認再按「儲存收藏」；Gemini 並未觀看 Reels 影片。";
      resultBox.style.display = "block";
      status.textContent = "AI 分類完成。";
    } catch (err) {
      status.textContent = err && err.name === "AbortError" ? "AI 回應逾時，請稍後重試。" : "AI 暫時無法分類：" + (err.message || "未知錯誤");
    } finally {
      clearTimeout(timeout);
      btn.textContent = "✦ 使用 Gemini 整理文字";
      try { window.turnstile.reset(widgetId); } catch (e) {}
      btn.disabled = true;
    }
  });
})();
