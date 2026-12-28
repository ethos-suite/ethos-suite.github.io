/* zb-ads.js — рекламные блоки (Adsterra Banner) на лендинге. 28 дек 2026.
   Правила (пользователь: «не попандеры, а ненагромождённый блок или пару на страницу»):
   • настройки и выключатель — ads.json рядом со скриптом; {"on": false} или файл не прочитался → рекламы нет;
   • главная — 1 блок, внутренняя страница — до 2; страницы загрузки/капчи/служебные — без рекламы;
   • место — граница разделов ниже первого экрана и не ближе MIN_GAP px к кнопкам скачивания и капче;
   • баннер грузится, когда до блока докрутили; место под него зарезервировано (вёрстка не прыгает);
   • подпись «Advertisement»; капчу и кнопки не трогаем. */
(function () {
  "use strict";
  if (window.__zbAds) return;
  window.__zbAds = 1;
  var MIN_GAP = 350;
  var me = document.currentScript;
  var base = me && me.src ? me.src.replace(/[^\/]*$/, "") : "/";
  var path = location.pathname.toLowerCase();
  if (/(^|\/)(go|download|404|privacy|about|terms|contact|thanks?)(\.html)?$/.test(path)) return;
  if (document.querySelector('meta[name="zb-ads"][content="off"]')) return;
  var isHome = /^\/([a-z]{2}(-[a-z]{2})?\/)?(index\.html)?$/.test(path);       // главная, в т.ч. языковая /de/

  var CTA = 'a[href*="go.html"],[data-captcha-trigger],[data-captcha-widget],[data-captcha-keyword],#cta,.cta,a[download],' +
            'a[href$=".exe"],a[href$=".msi"],a[href$=".dmg"],a[href$=".zip"],iframe[src*="recaptcha"],.g-recaptcha,.captcha';

  function ready(fn) {
    if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn);
  }
  function absTop(el) { var r = el.getBoundingClientRect(); return r.top + window.pageYOffset; }
  function absBottom(el) { var r = el.getBoundingClientRect(); return r.bottom + window.pageYOffset; }

  function container() {
    // контейнер с наибольшим числом разделов внутри main (до 4 уровней вглубь): статья бывает обёрнута в сетку
    // с боковой колонкой той же высоты — по высоте не выбирать; aside/nav/header/footer не берём
    var root = document.querySelector("main") || document.querySelector("article") || document.body;
    var best = root, bn = blocks(root).length, level = [root];
    for (var d = 0; d < 4; d++) {
      var nxt = [];
      level.forEach(function (el) {
        for (var i = 0; i < el.children.length; i++) {
          var k = el.children[i];
          if (/^(ASIDE|NAV|HEADER|FOOTER|SCRIPT|STYLE|FORM|UL|OL|TABLE|DETAILS)$/.test(k.tagName)) continue;
          var n = blocks(k).length;
          if (n > bn && k.offsetHeight >= root.offsetHeight * 0.5) { best = k; bn = n; }   // не сетка карточек внутри раздела
          nxt.push(k);
        }
      });
      level = nxt;
    }
    return best;
  }
  function blocks(c) {
    var out = [];
    for (var i = 0; i < c.children.length; i++) {
      var e = c.children[i];
      if (/^(SCRIPT|STYLE|LINK|META|NOSCRIPT|TEMPLATE)$/.test(e.tagName)) continue;
      if (e.offsetHeight < 1) continue;
      out.push(e);
    }
    return out;
  }

  function points() {
    var c = container(), kids = blocks(c);
    var ctas = Array.prototype.slice.call(document.querySelectorAll(CTA)).filter(function (e) { return e.offsetHeight > 0; });
    // любая ссылка/кнопка «скачать» (в т.ч. на внутреннюю страницу загрузки) — баннер с похожей кнопкой рядом путает людей
    var DL = /download|herunterladen|t[ée]l[ée]charger|descargar|scarica|baixar|pobierz|indir|ダウンロード|下载|скачать/i;
    // только то, что выглядит кнопкой (ссылка в тексте абзаца — нет: иначе вычеркнутся почти все места)
    var btnLike = function (e) {
      if (e.tagName === "BUTTON" || e.getAttribute("role") === "button") return true;
      if (/btn|button|cta|download/i.test((e.className || "").toString())) return true;
      var s = getComputedStyle(e);
      return s.display !== "inline" && (parseFloat(s.borderTopWidth) > 0 || (s.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor)));
    };
    Array.prototype.forEach.call(document.querySelectorAll('a,button,[role=button]'), function (e) {
      if (e.offsetHeight > 0 && (DL.test(e.textContent || "") || /download/i.test(e.getAttribute("href") || "")) && btnLike(e)) ctas.push(e);
    });
    var ctaY = ctas.map(function (e) { return [absTop(e), absBottom(e)]; });
    var vh = window.innerHeight || 800, pts = [];
    // ниже подвала и рядом с шапкой/подвалом/плашками cookies — никогда
    var SVC = /footer|cookie|consent|header|navbar|site-nav|banner|modal|popup|toast/i;
    var svc = function (e) { return /^(FOOTER|HEADER|NAV|ASIDE|DIALOG)$/.test(e.tagName) || SVC.test((e.id || "") + " " + (e.className || "").toString()); };
    var foot = document.querySelector("footer, .site-footer, #footer");
    var footTop = foot && foot.offsetHeight ? absTop(foot) : Infinity;
    for (var i = 0; i < kids.length - 1; i++) {
      var y = absBottom(kids[i]);
      if (y < vh * 1.2) continue;                                  // ниже первого экрана
      if (y > footTop - 40 || svc(kids[i]) || svc(kids[i + 1])) continue;
      var ok = true;
      for (var j = 0; j < ctaY.length; j++) {
        if (y > ctaY[j][0] - MIN_GAP && y < ctaY[j][1] + MIN_GAP) { ok = false; break; }
      }
      if (kids[i].matches && (kids[i].matches(CTA) || kids[i + 1].matches(CTA))) ok = false;
      if (ok) pts.push({after: kids[i], y: y});
    }
    return {pts: pts, h: absBottom(c) - absTop(c), top: absTop(c)};
  }

  function pick(p) {
    var want = isHome ? [0.72] : [0.4, 0.82], used = [], out = [];
    want.forEach(function (f) {
      var target = p.top + p.h * f, best = null;
      p.pts.forEach(function (q) {
        if (used.indexOf(q) >= 0) return;
        if (out.some(function (o) { return Math.abs(o.y - q.y) < 1200; })) return;
        if (!best || Math.abs(q.y - target) < Math.abs(best.y - target)) best = q;
      });
      if (best) { used.push(best); out.push(best); }
    });
    return out;
  }

  function css() {
    var s = document.createElement("style");
    s.textContent = ".zb-ad{clear:both;margin:32px auto;text-align:center;max-width:100%;overflow:hidden}" +
      ".zb-ad-l{display:block;font:11px/1.4 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;letter-spacing:.06em;" +
      "text-transform:uppercase;color:#8a8f98;margin-bottom:6px}.zb-ad-b{margin:0 auto;display:flex;align-items:center;justify-content:center}";
    document.head.appendChild(s);
  }

  // баннеры по очереди: у Adsterra общий window.atOptions — второй не ставим, пока не загрузился первый
  var q = [], busy = false;
  function next() {
    if (busy || !q.length) return;
    busy = true;
    var job = q.shift(), u = job.u;
    window.atOptions = {key: u.key, format: "iframe", height: u.height, width: u.width, params: {}};
    var s = document.createElement("script");
    s.setAttribute("data-cfasync", "false");
    s.src = u.src;
    var done = function () { setTimeout(function () { busy = false; next(); }, 400); };
    s.onload = done; s.onerror = done;
    job.box.appendChild(s);
    try { if (window.gtag) window.gtag("event", "ad_slot_view", {ad_size: u.width + "x" + u.height}); } catch (e) {}
  }

  function place(cfg) {
    var p = points(), chosen = pick(p);
    if (!chosen.length) return;
    css();
    var wide = (document.documentElement.clientWidth || window.innerWidth) >= 760;
    var u = wide ? cfg.units["728x90"] : cfg.units["300x250"];
    if (!u) return;
    chosen.forEach(function (c) {
      var w = document.createElement("div");
      w.className = "zb-ad";
      w.setAttribute("aria-label", "Advertisement");
      w.innerHTML = '<span class="zb-ad-l">Advertisement</span>';
      var b = document.createElement("div");
      b.className = "zb-ad-b";
      b.style.minHeight = u.height + "px";
      b.style.width = u.width + "px";
      b.style.maxWidth = "100%";
      w.appendChild(b);
      c.after.parentNode.insertBefore(w, c.after.nextSibling);
      var load = function () { q.push({box: b, u: u}); next(); };
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); load(); } });
        }, {rootMargin: "300px 0px"});
        io.observe(w);
      } else {
        load();
      }
    });
  }

  ready(function () {
    var x = new XMLHttpRequest();
    x.open("GET", base + "ads.json?v=" + Math.floor(Date.now() / 600000), true);
    x.timeout = 5000;
    x.onload = function () {
      if (x.status !== 200) return;
      var cfg;
      try { cfg = JSON.parse(x.responseText); } catch (e) { return; }
      if (!cfg || cfg.on !== true || !cfg.units) return;
      // дать странице дорисоваться (шрифты, картинки), чтобы позиции были верными
      setTimeout(function () { place(cfg); }, 600);
    };
    x.send();
  });
})();
