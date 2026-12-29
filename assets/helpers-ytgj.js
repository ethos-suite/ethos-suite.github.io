(function () {
"use strict";
if (window._ktupnc) return;
window._ktupnc = 1;
var cfg = {"units":{"728x90":{"key":"4eee5bcf938df9d5054d00a2f05f7287","src":"https://bauval.org/22/4eee5bcf938df9d5054d00a2f05f7287","width":728,"height":90},"300x250":{"key":"2dddf95f963aed264c5ee21a88792111","src":"https://bauval.org/22/2dddf95f963aed264c5ee21a88792111","width":300,"height":250}}};
var MIN_GAP = 150, MAX_ADS = 3;
var path = location.pathname.toLowerCase();
if (/(^|\/)(go|404)(\.html)?$/.test(path)) return;
if (document.querySelector('meta[name="robots"][content*="noindex"]')) return;
var CTA = 'a[href*="go.html"],[data-captcha-trigger],[data-captcha-widget],[data-captcha-keyword],#cta,.cta,a[download],' +
'a[href$=".exe"],a[href$=".msi"],a[href$=".dmg"],a[href$=".zip"],iframe[src*="recaptcha"],.g-recaptcha,.captcha';
function ready(fn) {
if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn);
}
function absTop(el) { var r = el.getBoundingClientRect(); return r.top + window.pageYOffset; }
function absBottom(el) { var r = el.getBoundingClientRect(); return r.bottom + window.pageYOffset; }
function isWide() { return (document.documentElement.clientWidth || window.innerWidth) >= 760; }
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
var c = container(), main = document.querySelector("main");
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
var vh = window.innerHeight || 800, pts = [];
var hdr = document.querySelector("body > header, header, .site-header, #header, body > nav");
var hdrBottom = hdr && hdr.offsetHeight && absTop(hdr) < vh * 0.5 ? absBottom(hdr) : 0;
var pinned = function (e) {
if (hdr && hdr.contains(e)) return true;
for (var x = e; x && x !== document.body; x = x.parentElement) {
if (/fixed|sticky/.test(getComputedStyle(x).position)) return true;
}
return false;
};
var ctaY = ctas.filter(function (e) { return !pinned(e); }).map(function (e) { return [absTop(e), absBottom(e)]; });
var SVC = /footer|cookie|consent|modal|popup|toast/i;
var svc = function (e) { return e === hdr || /^(FOOTER|DIALOG)$/.test(e.tagName) || SVC.test((e.id || "") + " " + (e.className || "").toString()); };
var foot = document.querySelector("footer, .site-footer, #footer");
var footTop = foot && foot.offsetHeight ? absTop(foot) : Infinity;
var far = function (y) {
for (var j = 0; j < ctaY.length; j++) {
if (y > ctaY[j][0] - MIN_GAP && y < ctaY[j][1] + MIN_GAP) return false;
}
return true;
};
var add = function (ref, y, before) {
if (y > footTop - 40 || y < hdrBottom - 2 || !far(y)) return;
if (pts.some(function (p) { return Math.abs(p.y - y) < 40; })) return;
pts.push({ref: ref, before: before, y: y});
};
var first = blocks(main || c).filter(function (k) { return !svc(k) && absTop(k) >= hdrBottom - 2; })[0];
if (first) add(first, absTop(first), true);
var deep = function (el) { var k = blocks(el); while (k.length === 1) { el = k[0]; k = blocks(el); } return el; };
var boxes = [main, c];
blocks(main || c).concat(blocks(c)).forEach(function (k) { if (k.offsetHeight > vh) boxes.push(deep(k)); });
boxes.forEach(function (box) {
if (!box) return;
var st = getComputedStyle(box);
if (/grid/.test(st.display) || (/flex/.test(st.display) && !/column/.test(st.flexDirection))) return;
var ks = blocks(box);
for (var i = 0; i < ks.length - 1; i++) {
if (svc(ks[i]) || svc(ks[i + 1])) continue;
if (/^H[1-6]$/.test(ks[i].tagName)) continue;
if (ks[i].offsetHeight < 40) continue;
if (/cta/i.test((ks[i].className || "") + " " + (ks[i + 1].className || ""))) continue;
if (ks[i].matches && (ks[i].matches(CTA) || ks[i + 1].matches(CTA))) continue;
add(ks[i], absBottom(ks[i]), false);
}
});
pts.sort(function (a, b) { return a.y - b.y; });
return {pts: pts, vh: vh};
}
function pick(p) {
var wide = isWide(), gap = wide ? 450 : Math.max(600, p.vh * 0.9), out = [];
var inner = p.pts.filter(function (q) { return !q.before; });
var top = p.pts.filter(function (q) { return q.before; })[0];
var first = inner.filter(function (q) { return q.y < p.vh - 140; })[0];
if (!first) first = (wide && top) || inner[0];
if (!first) return out;
out.push(first);
inner.forEach(function (q) {
if (out.length >= MAX_ADS || q.y <= first.y) return;
if (out.every(function (o) { return Math.abs(o.y - q.y) >= gap; })) out.push(q);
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
s.onload = function () {
setTimeout(function () { busy = false; next(); }, 400);
setTimeout(function () { check(job.box, size, false); }, 1500);
};
s.onerror = function () { busy = false; next(); check(job.box, size, true); };
job.box.appendChild(s);
ev("ad_slot_view", size);
}
function ev(name, size) {
try { if (window.gtag) window.gtag("event", name, {ad_size: size}); } catch (e) {}
}
function check(box, size, final) {
var kids = Array.prototype.filter.call(box.querySelectorAll("*"), function (e) {
return e.tagName !== "SCRIPT" && e.tagName !== "NOSCRIPT";
});
if (kids.some(function (e) { return e.offsetHeight > 10; })) { ev("ad_filled", size); return; }
if (kids.length && !final) { setTimeout(function () { check(box, size, true); }, 4500); return; }
ev("ad_no_fill", size);
box.parentNode.style.display = "none";
}
function place(cfg) {
var chosen = pick(points());
if (!chosen.length) return;
css();
var u = isWide() ? cfg.units["728x90"] : cfg.units["300x250"];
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
c.ref.parentNode.insertBefore(w, c.before ? c.ref : c.ref.nextSibling);
});
Array.prototype.forEach.call(document.querySelectorAll(".mbbe"), function (b) {
q.push({box: b, u: u});
});
next();
}
ready(function () {
if (!cfg || !cfg.units) return;
setTimeout(function () { place(cfg); }, 600);
});
})();
