/* Tillo help: the search on the front page (it looks through the page's own list, nothing is sent), and the language menu. */
(function () {
  "use strict";
  var lang = document.querySelector("details.lang");
  if (lang) {
    document.addEventListener("click", function (e) { if (lang.open && !lang.contains(e.target)) lang.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lang.open) { lang.open = false; lang.querySelector("summary").focus(); } });
  }
  var q = document.getElementById("q"), hits = document.getElementById("hits"), browse = document.getElementById("browse");
  if (!q || !hits || !browse) return;
  var box = q.closest(".search"), clear = box.querySelector("button");
  /* What this page's language calls a phone, for someone who types "mobile". */
  var PHONE = { ps: "\u062a\u0644\u06cc\u0641\u0648\u0646", ar: "\u06c1\u0627\u062a\u0641" }[document.documentElement.lang] || "\u0641\u0648\u0646";
  /* One spelling for letters that look the same and are typed differently (Urdu, Sindhi, Pashto and Arabic keyboards). */
  function plain(s) {
    s = String(s || "").toLowerCase();
    if (s.normalize) s = s.normalize("NFKD");
    return s.replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u200b-\u200f\u2066-\u2069]/g, "")
      .replace(/[\u064a\u0649\u06d0\u06cd\u06d2]/g, "\u06cc").replace(/[\u0643\u06aa]/g, "\u06a9").replace(/[\u0647\u0629\u06be\u06c0\u06d5]/g, "\u06c1")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      /* Roman Urdu is spelled in many ways: udhar and udhaar, qeemat and keemat, wasool and vasool. Arabic with and without "al-". */
      .replace(/ee/g, "i").replace(/oo/g, "u").replace(/ph/g, "f").replace(/q/g, "k").replace(/w/g, "v").replace(/([a-z])\1+/g, "$1")
      .replace(/(^| )\u0627\u0644(?=\p{L}{3})/gu, "$1")
      /* A mobile is a phone. */
      .replace(/(^| )(mobile|cel)(?= |$)/g, "$1fon").replace(/(^| )\u0645\u0648\u0628\u0627\u06cc\u0644(?= |$)/g, "$1" + PHONE).trim();
  }
  var seen = {}, rows = [];
  browse.querySelectorAll("a[data-s]").forEach(function (a) {
    if (seen[a.pathname]) return;
    seen[a.pathname] = 1;
    var s = a.getAttribute("data-s"), cut = s.indexOf("|");
    rows.push({ a: a, title: " " + plain(a.textContent), all: " " + s.slice(0, cut), asked: s.slice(cut) });
  });
  var none = document.getElementById("none");
  function fill(a, text) { a.href = a.getAttribute("data-u").replace("QQ", encodeURIComponent(text)); }
  function look() {
    var typed = q.value.trim(), words = plain(typed).split(" ").filter(Boolean);
    box.classList.toggle("on", typed !== "");
    browse.hidden = words.length > 0;
    hits.hidden = !words.length;
    if (!words.length) return;
    var found = rows.map(function (r) {
      var score = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (r.title.indexOf(" " + w) >= 0) score += 6;
        else if (r.title.indexOf(w) >= 0) score += 4;
        else if (r.all.indexOf(" " + w) >= 0) score += 2;
        else if (w.length > 2 && r.all.indexOf(w) >= 0) score += 1;
        else if (words.length < 3 || w.length > 3) score -= 3;
      }
      if (words.length > 1 && r.asked.indexOf("|" + words.join(" ")) >= 0) score += 5;
      return { r: r, score: score };
    }).filter(function (x) { return x.score > 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 12);
    var ul = hits.querySelector("ul");
    ul.textContent = "";
    found.forEach(function (x) {
      var li = document.createElement("li"), a = x.r.a.cloneNode(true);
      a.removeAttribute("data-s");
      li.appendChild(a);
      ul.appendChild(li);
    });
    ul.hidden = !found.length;
    none.hidden = found.length > 0;
    if (!found.length) none.querySelectorAll("a[data-u]").forEach(function (a) { fill(a, typed); });
  }
  q.addEventListener("input", look);
  clear.addEventListener("click", function () { q.value = ""; look(); q.focus(); });
  q.form.addEventListener("submit", function (e) {
    e.preventDefault();
    var first = hits.querySelector("ul a");
    if (first && !hits.hidden) location.href = first.href; else q.blur();
  });
  try {
    var given = new URLSearchParams(location.search).get("q");
    if (given) { q.value = given; look(); }
  } catch (e) { }
  if (location.hash === "#q") q.focus();
  if (q.value) look();
})();
