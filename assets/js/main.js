/* 노진영 포트폴리오 – 스크롤 연출 (의존성 없는 순수 JS) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1) 스르륵 나타나기 ---------- */
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 2) 스크롤하면 모양이 변하는 마스코트 ---------- */
  var mascot = document.getElementById('mascot');
  if (!mascot) return;
  var pathA = document.getElementById('m-shape');
  var pathB = document.getElementById('m-shadow');
  var body = document.getElementById('m-body');
  var face = document.getElementById('m-face');

  var N = 180, TAU = Math.PI * 2, R0 = 82;

  function superformula(t, m, n1, n2, n3) {
    var u = m * t / 4;
    return Math.pow(Math.pow(Math.abs(Math.cos(u)), n2) + Math.pow(Math.abs(Math.sin(u)), n3), -1 / n1);
  }
  function heartSamples() {
    var pts = [], cx = 0, cy = 2, i;
    for (i = 0; i < 720; i++) {
      var t = i / 720 * TAU;
      var x = 16 * Math.pow(Math.sin(t), 3);
      var y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      var a = Math.atan2(y - cy, x - cx); if (a < 0) a += TAU;
      pts.push({ a: a, r: Math.hypot(x - cx, y - cy) });
    }
    pts.sort(function (p, q) { return p.a - q.a; });
    var out = [];
    for (var k = 0; k < N; k++) {
      var th = k / N * TAU, lo = 0, hi = pts.length - 1;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (pts[mid].a <= th) lo = mid; else hi = mid; }
      var A = pts[lo], B = pts[hi], f = (th - A.a) / ((B.a - A.a) || 1e-6);
      f = Math.max(0, Math.min(1, f));
      out.push(A.r + (B.r - A.r) * f);
    }
    return out;
  }

  /* 각도(θ)마다 반지름 r을 정의 → 모양끼리 r을 섞으면 부드럽게 변신 */
  var defs = {
    circle:   { f: function () { return 1; }, k: 1 },
    squircle: { f: function (t) { return Math.pow(Math.pow(Math.abs(Math.cos(t)), 4) + Math.pow(Math.abs(Math.sin(t)), 4), -0.25); }, k: 1 },
    star:     { f: function (t) { return 0.46 + 0.54 * Math.pow(Math.abs(Math.cos(2.5 * (t + Math.PI / 2))), 1.35); }, k: 1 },
    sparkle:  { f: function (t) { return 0.26 + 0.74 * Math.pow(Math.abs(Math.cos(2 * t)), 2.2); }, k: 0.85 },
    flower:   { f: function (t) { return 0.84 + 0.16 * Math.cos(7 * (t + Math.PI / 2)); }, k: 1 },
    triangle: { f: function (t) { return superformula(t + Math.PI, 3, 4.5, 9, 9); }, k: 1 },
    heart:    { arr: heartSamples(), k: 1 }
  };
  var shapes = {}, cosT = [], sinT = [], k;
  for (k = 0; k < N; k++) { cosT.push(Math.cos(k / N * TAU)); sinT.push(Math.sin(k / N * TAU)); }
  Object.keys(defs).forEach(function (name) {
    var d = defs[name], arr = d.arr || [], i;
    if (!d.arr) for (i = 0; i < N; i++) arr.push(d.f(i / N * TAU));
    var area = 0; for (i = 0; i < N; i++) area += 0.5 * arr[i] * arr[i] * (TAU / N);
    var s = Math.sqrt(Math.PI * R0 * R0 / area) * d.k;
    shapes[name] = arr.map(function (r) { return r * s; });
  });

  function hex(h) {
    h = h.replace('#', '');
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  var anchors = [], vw = 0, vh = 0, geo = {};

  function collect() {
    anchors = [].slice.call(document.querySelectorAll('[data-shape]')).map(function (el) {
      return { el: el, shape: el.getAttribute('data-shape'), rgb: hex(el.getAttribute('data-fill') || '#ecff5c'), c: 0 };
    });
  }
  function measure() {
    vw = window.innerWidth; vh = window.innerHeight;
    var sy = window.pageYOffset;
    anchors.forEach(function (a) {
      var r = a.el.getBoundingClientRect();
      a.c = r.top + sy + r.height / 2;
    });
    var mobile = vw < 720;
    var S = mobile ? Math.min(vw * 0.62, 300) : Math.min(vw * 0.34, 460, vh * 0.78);
    geo.S = S;
    geo.hx = mobile ? vw * 0.68 : vw - Math.max(vw * 0.06, 24) - S / 2 - 10;
    geo.hy = mobile ? vh * 0.62 : vh * 0.54;
    geo.D = mobile ? 84 : 118;
    geo.dx = vw - 12 - geo.D / 2;
    geo.dy = vh - 12 - geo.D / 2;
    mascot.style.width = mascot.style.height = S + 'px';
    needFrame();
  }

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smooth(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function targetPos(y) {
    var n = anchors.length;
    if (!n || y <= anchors[0].c) return 0;
    for (var i = 0; i < n - 1; i++) {
      if (y < anchors[i + 1].c) {
        var raw = (y - anchors[i].c) / ((anchors[i + 1].c - anchors[i].c) || 1);
        return i + smooth(0.3, 0.7, raw);
      }
    }
    return n - 1;
  }

  var pos = 0, tgt = 0, lastY = window.pageYOffset, speed = 0, raf = 0, frames = 0;
  var rArr = new Array(N);

  function render(y) {
    var n = anchors.length;
    if (!n) return;
    var i = Math.min(n - 1, Math.max(0, Math.floor(pos)));
    var j = Math.min(n - 1, i + 1);
    var t = i === j ? 0 : pos - i;
    var A = shapes[anchors[i].shape] || shapes.circle, B = shapes[anchors[j].shape] || shapes.circle;
    var d = '', x, yy;
    for (var q = 0; q < N; q++) {
      var r = A[q] + (B[q] - A[q]) * t;
      x = (r * cosT[q]).toFixed(1); yy = (r * sinT[q]).toFixed(1);
      d += (q ? 'L' : 'M') + x + ' ' + yy;
    }
    d += 'Z';
    pathA.setAttribute('d', d); pathB.setAttribute('d', d);
    var ca = anchors[i].rgb, cb = anchors[j].rgb;
    pathA.style.fill = 'rgb(' + Math.round(lerp(ca[0], cb[0], t)) + ',' + Math.round(lerp(ca[1], cb[1], t)) + ',' + Math.round(lerp(ca[2], cb[2], t)) + ')';

    /* 히어로 → 오른쪽 아래 구석으로 작아지며 이동 */
    var q0 = reduce ? 1 : clamp01(y / (vh * 0.8));
    q0 = q0 * q0 * (3 - 2 * q0);
    var s = lerp(1, geo.D / geo.S, q0);
    var cx = lerp(geo.hx, geo.dx, q0), cy = lerp(geo.hy, geo.dy, q0);
    mascot.style.transform = 'translate(' + (cx - geo.S * s / 2).toFixed(1) + 'px,' + (cy - geo.S * s / 2).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';

    var wob = reduce ? 0 : Math.sin(y * 0.004) * 9;
    body.setAttribute('transform', 'rotate(' + wob.toFixed(2) + ')');
    face.setAttribute('transform', 'translate(0 ' + (reduce ? 0 : Math.sin(y * 0.012) * 2.5).toFixed(2) + ')');
    mascot.classList.toggle('happy', speed > 7);
  }

  function frame() {
    raf = 0;
    var y = window.pageYOffset;
    speed = speed * 0.86 + Math.abs(y - lastY) * 0.14;
    lastY = y;
    tgt = targetPos(y + vh * 0.5);
    pos += (tgt - pos) * (reduce ? 1 : 0.17);
    if (Math.abs(tgt - pos) < 0.001) pos = tgt;
    render(y);
    if (pos !== tgt || speed > 0.4) raf = requestAnimationFrame(frame);
  }
  function needFrame() { if (!raf) raf = requestAnimationFrame(frame); }

  collect();
  measure();
  pos = tgt = targetPos(window.pageYOffset + vh * 0.5);
  render(window.pageYOffset);

  window.addEventListener('scroll', needFrame, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
})();
