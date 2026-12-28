(function () {
"use strict";
if (window._ktupnc) return;
window._ktupnc = 1;
var cfg = {"units":{"728x90":{"key":"4eee5bcf938df9d5054d00a2f05f7287","src":"https://bauval.org/22/4eee5bcf938df9d5054d00a2f05f7287","width":728,"height":90},"300x250":{"key":"2dddf95f963aed264c5ee21a88792111","src":"https://bauval.org/22/2dddf95f963aed264c5ee21a88792111","width":300,"height":250}}};
var MIN_GAP = 350;
var path = location.pathname.toLowerCase();
if (/(^|\/)(go|404|privacy|about|terms|contact|thanks?)(\.html)?$/.test(path)) return;
if (/download/.test(path.split("/").pop())) return;
if (document.querySelector('meta[name="robots"][content*="noindex"]')) return;
var isHome = /^\/([a-z]{2}(-[a-z]{2})?\/)?(index\.html)?$/.test(path);
var CTA = 'a[href*="go.html"],[data-captcha-trigger],[data-captcha-widget],[data-captcha-keyword],#cta,.cta,a[download],' +
'a[href$=".exe"],a[href$=".msi"],a[href$=".dmg"],a[href$=".zip"],iframe[src*="recaptcha"],.g-recaptcha,.captcha';
function ready(fn) {
if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn);
}
function absTop(el) { var r = el.getBoundingClientRect(); return r.top + window.pageYOffset; }
function absBottom(el) { var r = el.getBoundingClientRect(); return r.bottom + window.pageYOffset; }
function container() {
var root = document.querySelector("main") || document.querySelector("article") || document.body;
var best = root, bn = blocks(root).length, level = [root];
for (var d = 0; d < 4; d++) {
var nxt = [];
level.forEach(function (el) {
for (var i = 0; i < el.children.length; i++) {
var k = el.children[i];
if (/^(ASIDE|NAV|HEADER|FOOTER|SCRIPT|STYLE|FORM|UL|OL|TABLE|DETAILS)$/.test(k.tagName)) continue;
var n = blocks(k).length;
if (n > bn && k.offsetHeight >= root.offsetHeight * 0.5) { best = k; bn = n; }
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
var DL = /download|herunterladen|t[ée]l[ée]charger|descargar|scarica|baixar|pobierz|indir|ダウンロード|下载|скачать/i;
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
var SVC = /footer|cookie|consent|header|navbar|site-nav|banner|modal|popup|toast/i;
var svc = function (e) { return /^(FOOTER|HEADER|NAV|ASIDE|DIALOG)$/.test(e.tagName) || SVC.test((e.id || "") + " " + (e.className || "").toString()); };
var foot = document.querySelector("footer, .site-footer, #footer");
var footTop = foot && foot.offsetHeight ? absTop(foot) : Infinity;
for (var i = 0; i < kids.length - 1; i++) {
var y = absBottom(kids[i]);
if (y < vh * 1.2) continue;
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
s.textContent = ".w0j{clear:both;margin:28px auto;text-align:center;max-width:100%;overflow:hidden}" +
".f7zts{display:block;font:11px/1.4 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;letter-spacing:.06em;" +
"text-transform:uppercase;color:#888;margin-bottom:6px}.mbbe{margin:0 auto;display:flex;align-items:center;justify-content:center}";
document.head.appendChild(s);
}
var q = [], busy = false;
function next() {
if (busy || !q.length) return;
busy = true;
var job = q.shift(), u = job.u;
window.atOptions = {key: u.key, format: "iframe", height: u.height, width: u.width, params: {}};
var s = document.createElement("script");
s.setAttribute("data-cfasync", "false");
s.src = u.src;
var size = u.width + "x" + u.height;
var done = function () {
setTimeout(function () { busy = false; next(); }, 400);
setTimeout(function () { check(job.box, size); }, 6000);
};
s.onload = done;
s.onerror = function () { busy = false; next(); check(job.box, size); };
job.box.appendChild(s);
ev("ad_slot_view", size);
}
function ev(name, size) {
try { if (window.gtag) window.gtag("event", name, {ad_size: size}); } catch (e) {}
}
function check(box, size) {
var filled = Array.prototype.some.call(box.querySelectorAll("*"), function (e) {
return e.tagName !== "SCRIPT" && e.tagName !== "NOSCRIPT" && e.offsetHeight > 10;
});
if (filled) { ev("ad_filled", size); return; }
ev("ad_no_fill", size);
var w = box.parentNode;
var hide = function () { w.style.display = "none"; };
var r = w.getBoundingClientRect();
if (r.bottom < 0 || r.top > (window.innerHeight || 800)) { hide(); return; }
if ("IntersectionObserver" in window) {
var io = new IntersectionObserver(function (es) {
es.forEach(function (e) { if (!e.isIntersecting) { io.disconnect(); hide(); } });
});
io.observe(w);
}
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
w.className = "w0j";
w.setAttribute("aria-label", "Advertisement");
w.innerHTML = '<span class="f7zts">Advertisement</span>';
var b = document.createElement("div");
b.className = "mbbe";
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
if (!cfg || !cfg.units) return;
setTimeout(function () { place(cfg); }, 600);
});
})();
