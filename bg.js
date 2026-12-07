/* Hírfigyelő – Scriptbe 1.0: a bővítménysor 📌 gombja (vagy Alt+Shift+P) a megnyitott cikket a szkript
   Elrakott listájába küldi. Ugyanazt csinálja, mint a „📌 Scriptbe” könyvjelző, csak gombként. */
const EXEC = "https://script.google.com/macros/s/AKfycbyfEArzFzg5ZGgTkmv4CWXSEh3S1gum6UwwLsudhsXIysnuOK249tX7WqYhTo8aHelKyg/exec";
const TOK = "5015a584050c4d6a";

/* az oldalon fut: kiolvassa a cikk címét és leadjét (kijelölés esetén azt) */
function kinyer() {
  var m = function (p) { var e = document.querySelector('meta[property="' + p + '"],meta[name="' + p + '"]'); return e ? e.content : ""; };
  var tx = function (e) { return e ? String(e.innerText || e.textContent || "").replace(/\s+/g, " ").trim() : ""; };
  var rossz = function (x) { return !x || x.length < 6 || /GMT[+-]\d|^\w{3} \w{3} \d{1,2} \d{4}|^\d{4}[.\-\/]|pressreader|digital newsstand/i.test(x); };
  var s = String(window.getSelection() || "").trim(), t = "", l = "";
  if (s) { var a = s.split(/\n+/); t = a.shift().trim(); l = a.join(" ").trim(); }
  var pa = document.querySelector("article.expanded p.article-text,p.article-text");
  var c = document.querySelector("article.expanded") || (pa && (pa.closest("article") || pa.parentNode)) || document.querySelector("article") || document.body;
  if (rossz(t)) {
    t = "";
    var hs = c.querySelectorAll("h1,h2,h3,[class*=title],[class*=headline],[class*=Title]");
    for (var i = 0; i < hs.length && !t; i++) { var x = tx(hs[i]); if (!rossz(x) && x.length < 300 && !/subtitle/i.test(hs[i].className)) t = x; }
    if (!t) { var o = m("og:title"); if (!rossz(o)) t = o; }
  }
  if (!l) {
    var ls = c.querySelectorAll("[class*=subtitle],[class*=Subtitle],[class*=lead],[class*=deck],[class*=summary]");
    for (var k = 0; k < ls.length && !l; k++) { var y = tx(ls[k]); if (y && y != t && !rossz(y)) l = y; }
    if (!l) { var ps = c.querySelectorAll("p.article-text,p"); for (var n = 0; n < ps.length && !l; n++) { var z = tx(ps[n]); if (z.length > 60 && !rossz(z)) l = z; } }
  }
  return { url: location.href, t: String(t).slice(0, 300), l: String(l).slice(0, 900) };
}

/* az oldalon fut: kék értesítés a jobb felső sarokban */
function jelez(szoveg, mp) {
  var id = "hf-scriptbe-jelzes", d = document.getElementById(id);
  if (!d) { d = document.createElement("div"); d.id = id; document.documentElement.appendChild(d); }
  d.style.cssText = "position:fixed;top:12px;right:12px;z-index:2147483647;background:#1565c0;color:#fff;font:15px system-ui,sans-serif;padding:10px 14px;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.3);max-width:380px";
  d.textContent = szoveg;
  clearTimeout(window.__hfJelzes);
  if (mp) window.__hfJelzes = setTimeout(function () { d.remove(); }, mp * 1000);
}

async function elrak(tabId) {
  const show = (s, mp) => chrome.scripting.executeScript({ target: { tabId }, func: jelez, args: [s, mp] }).catch(() => {});
  let adat;
  try { adat = (await chrome.scripting.executeScript({ target: { tabId }, func: kinyer }))[0].result; }
  catch (e) { return; }   // pl. chrome:// oldal – oda nem lehet írni
  if (!adat || !adat.t) { show("❌ Nem találom a cikk címét. Jelölje ki egérrel a címet (és a leadet), majd kattintson újra.", 8); return; }
  show("📌 Elrakás…", 0);
  try {
    const u = EXEC + "?json=bekuld&t=" + encodeURIComponent(TOK) + "&url=" + encodeURIComponent(adat.url) +
      "&title=" + encodeURIComponent(adat.t) + "&lead=" + encodeURIComponent(adat.l);
    const j = await (await fetch(u, { credentials: "omit", cache: "no-store" })).json();
    show(j.error ? "❌ " + j.error : "📌 Elrakva" + (j.mar ? " (már ott volt)" : "") + ": " + j.title + (j.online ? " · online: " + j.onlineHost : ""), 6);
  } catch (e) {
    show("❌ Nincs kapcsolat a szkripttel. Próbálja újra.", 6);
  }
}

chrome.action.onClicked.addListener(tab => { if (tab && tab.id != null) elrak(tab.id); });
self.elrak = elrak;   // teszteléshez
