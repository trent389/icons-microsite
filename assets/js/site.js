/* ICONS microsite: artist photo placement, top scroller, name bands, bio pages. */
(function () {
  'use strict';

  var PALETTE = ['#A8F0DE', '#6CC8F5', '#D98CF0', '#F5C518', '#F59AC8', '#F040E0'];
  var BASE = window.ICONS_BASE || '';
  var ARTISTS = (window.ICONS_ARTISTS || []).filter(function (a) { return a && a.photo && a.people && a.people.length; });
  var phone = window.matchMedia('(max-width: 700px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function url(p) {
    if (!p) return '';
    if (/^(https?:)?\/\//.test(p)) return p;
    return BASE + (p.charAt(0) === '/' ? p : '/' + p);
  }
  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function nameOf(a) { return a.people.map(function (p) { return p.name; }).join(' and '); }
  function ratio(a) { return (a.width && a.height) ? a.width / a.height : 4 / 3; }

  /* ---------- Shuffle the artists for this visit ---------- */
  var order = ARTISTS.map(function (_, i) { return i; });
  for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
  var lead = ARTISTS.findIndex(function (a) { return a.always_first; });
  if (lead >= 0) { order.splice(order.indexOf(lead), 1); order.unshift(lead); }
  // The photo beside About National Sawdust (slot B) is always vertical or square.
  var aboutSlot = order.length - 4;
  var tall = function (k) { return ratio(ARTISTS[k]) <= 1.05; };
  if (aboutSlot > 0 && !tall(order[aboutSlot])) {
    var swap = order.findIndex(function (k, i) { return i > 0 && i !== aboutSlot && tall(k); });
    if (swap >= 0) { var tmp = order[aboutSlot]; order[aboutSlot] = order[swap]; order[swap] = tmp; }
  }
  // Card colors: any palette color except the site color.
  var accentIdx = typeof window.ICONS_ACCENT === 'number' ? window.ICONS_ACCENT : 1;
  var cardPalette = PALETTE.filter(function (_, i) { return i !== accentIdx; });
  var cardColor = ARTISTS.map(function () { return cardPalette[Math.floor(Math.random() * cardPalette.length)]; });

  // Photos added without a width and height take their shape once they load.
  function fitWhenLoaded(img, box, prop) {
    var apply = function () { if (img.naturalWidth) { var r = img.naturalWidth + ' / ' + img.naturalHeight; if (prop) box.style.setProperty(prop, r); else box.style.aspectRatio = r; } };
    if (img.complete) apply(); else img.addEventListener('load', apply);
  }

  /* ---------- Photos with name bands (slots A to E) ---------- */
  function card(k) {
    var a = ARTISTS[k], people = a.people;
    var maxLen = Math.max.apply(null, people.map(function (p) { return (p.name || '').length; })) || 10;
    var single = people.length === 1;
    var bhD = single ? 104 : 132;
    var bhM = single
      ? 28 + 26 + 5 + Math.ceil((people[0].description || '').length / 42) * 14 + 10
      : 28 + 19 + 4 + Math.max.apply(null, people.map(function (p) { return Math.ceil((p.description || '').length / 19); })) * 13 + 10;

    var fig = el('figure', 'card' + (a.lowercase ? ' lower' : ''), { tabindex: '0', 'aria-label': nameOf(a) });
    fig.style.setProperty('--bh-d', bhD + 'px');
    fig.style.setProperty('--bh-m', bhM + 'px');
    fig.style.setProperty('--len', String(maxLen));
    var front = el('div', 'card-front');
    var img = el('img', '', { src: url(a.photo), alt: nameOf(a), loading: 'lazy', decoding: 'async' });
    img.style.objectPosition = a.crop === 'top' ? '50% 0%' : '50% 50%';
    front.appendChild(img);
    var band = el('div', 'card-band ' + (single ? 'card-single' : 'card-multi'));
    band.style.background = cardColor[k];
    if (single) {
      var n = el('span', 'card-name'); n.textContent = people[0].name;
      var d = el('span', 'card-desc'); d.textContent = people[0].description || '';
      band.appendChild(n); band.appendChild(d);
    } else {
      var row = el('span', 'card-people');
      people.forEach(function (p) {
        var col = el('span', 'card-person');
        var pn = el('span', 'card-name'); pn.textContent = p.name;
        var pd = el('span', 'card-desc'); pd.textContent = p.description || '';
        col.appendChild(pn); col.appendChild(pd); row.appendChild(col);
      });
      band.appendChild(row);
    }
    fig.appendChild(front); fig.appendChild(band);
    fig.addEventListener('click', function () { if (phone.matches) fig.classList.toggle('on'); });
    return fig;
  }
  var n = order.length;
  var slotFor = { A: n - 5, B: n - 4, C: n - 3, D: n - 2, E: n - 1 };
  document.querySelectorAll('.slot').forEach(function (slot) {
    var idx = slotFor[slot.getAttribute('data-slot')];
    if (idx === undefined || idx < 0) { slot.style.display = 'none'; return; }
    var k = order[idx], a = ARTISTS[k];
    slot.style.setProperty('--ratio', (a.width || 4) + ' / ' + (a.height || 3));
    slot.appendChild(card(k));
    if (!(a.width && a.height)) fitWhenLoaded(slot.querySelector('img'), slot, '--ratio');
  });

  /* ---------- Top scroller ---------- */
  var sc = document.getElementById('reel');
  var track = document.getElementById('reel-track');
  var reelKeys = order.slice(0, Math.max(1, n - 5));
  function reelItem(k, copy) {
    var a = ARTISTS[k];
    var f = el('figure', 'reel-ph', { 'data-k': String(k) });
    f.style.aspectRatio = (a.width || 4) + ' / ' + (a.height || 3);
    var img = el('img', '', { src: url(a.photo), alt: copy ? '' : nameOf(a), decoding: 'async' });
    if (copy) img.setAttribute('loading', 'lazy');
    f.appendChild(img);
    if (!(a.width && a.height)) fitWhenLoaded(img, f, null);
    return f;
  }
  reelKeys.forEach(function (k) { track.appendChild(reelItem(k, false)); });
  reelKeys.forEach(function (k) { track.appendChild(reelItem(k, true)); });

  function focusOf(node) {
    var a = ARTISTS[+node.getAttribute('data-k')];
    var v = phone.matches && a.reel_focus_mobile != null ? a.reel_focus_mobile : a.reel_focus;
    v = parseFloat(v);
    return isNaN(v) ? 0.5 : Math.min(100, Math.max(0, v)) / 100;
  }

  (function startReel(dwellMs) {
    var pos = 0, last = performance.now(), drag = null, vel = 0;
    var mode = 'dwell', since = performance.now(), tw = null, wheelAt = 0, moved = false;
    var half = function () { return sc.scrollWidth / 2; };
    var stops = function () {
      var h = half(), out = [];
      for (var c = track.firstElementChild; c; c = c.nextElementSibling) {
        if (c.offsetLeft < h - 1) out.push(c.offsetLeft + Math.max(0, c.offsetWidth - sc.clientWidth) * focusOf(c));
      }
      return out.length ? out : [0];
    };
    var wrap = function (p) { var h = half(); if (h <= 0) return p; while (p >= h) p -= h; while (p < 0) p += h; return p; };
    var nextStop = function (p, dir) {
      var h = half(), xs = stops(), x, i;
      if (dir > 0) { for (i = 0; i < xs.length; i++) if (xs[i] > p + 2) return xs[i]; return xs[0] + h; }
      if (dir < 0) { for (i = xs.length - 1; i >= 0; i--) if (xs[i] < p - 2) return xs[i]; return xs[xs.length - 1] - h; }
      var best = xs[0], bd = Infinity, all = xs.concat([xs[0] + h]);
      for (i = 0; i < all.length; i++) { x = all[i]; var dd = Math.abs(x - p); if (dd < bd) { bd = dd; best = x; } }
      return best;
    };
    var glide = function (to, ms) { tw = { from: pos, to: to, t0: performance.now(), ms: ms }; mode = 'tween'; };
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

    sc.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      moved = true; e.preventDefault();
      pos += e.deltaX; vel = Math.max(-6, Math.min(6, e.deltaX / 16));
      mode = 'free'; tw = null; wheelAt = performance.now();
    }, { passive: false });
    sc.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      moved = true;
      drag = { x: e.clientX, y: e.clientY, start: pos, t: performance.now(), lx: e.clientX, v: 0, id: e.pointerId, on: e.pointerType === 'mouse' };
      if (drag.on) { mode = 'drag'; tw = null; sc.style.cursor = 'grabbing'; try { sc.setPointerCapture(e.pointerId); } catch (_) {} }
    });
    sc.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on) {
        var dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y);
        if (dx < 6 && dy < 6) return;
        if (dy > dx) { drag = null; return; }
        drag.on = true; drag.start = pos; drag.x = e.clientX; mode = 'drag'; tw = null;
        try { sc.setPointerCapture(e.pointerId); } catch (_) {}
      }
      var now = performance.now(), dt = Math.max(1, now - drag.t);
      drag.v = 0.7 * drag.v + 0.3 * (-(e.clientX - drag.lx) / dt);
      drag.t = now; drag.lx = e.clientX;
      pos = drag.start - (e.clientX - drag.x);
    });
    var up = function (e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      if (drag.on) {
        vel = performance.now() - drag.t > 80 ? 0 : Math.max(-10, Math.min(10, drag.v));
        if (Math.abs(vel) < 0.3) glide(nextStop(pos, vel > 0.05 ? 1 : vel < -0.05 ? -1 : 0), 600);
        else mode = 'free';
      }
      drag = null; sc.style.cursor = '';
    };
    sc.addEventListener('pointerup', up);
    sc.addEventListener('pointercancel', up);

    function step(now) {
      var dt = Math.min(64, now - last); last = now;
      if (mode === 'free') {
        pos += vel * dt; vel *= Math.pow(0.95, dt / 16);
        if (Math.abs(vel) < 0.35 && now - wheelAt > 160) glide(nextStop(pos, vel > 0 ? 1 : vel < 0 ? -1 : 0), 520);
      } else if (mode === 'tween' && tw) {
        var t = Math.min(1, (now - tw.t0) / tw.ms);
        pos = tw.from + (tw.to - tw.from) * ease(t);
        if (t >= 1) { mode = 'dwell'; since = now; tw = null; }
      } else if (mode === 'dwell' && !moved) {
        // Hold on the first photo (Measha) for an extra second before the first swipe.
        pos = stops()[0];
        if (!reduce && now - since > dwellMs + 1000) { moved = true; glide(nextStop(pos, 1), 900); }
      } else if (mode === 'dwell' && !reduce) {
        var w0 = wrap(pos), atFirst = Math.min(Math.abs(w0 - stops()[0]), Math.abs(half() + stops()[0] - w0)) < 4;
        if (now - since > dwellMs + (atFirst ? 1000 : 0)) glide(nextStop(pos, 1), 900);
      }
      var w = wrap(pos);
      if (w !== pos) { var d = w - pos; pos = w; if (tw) { tw.from += d; tw.to += d; } if (drag) drag.start += d; }
      sc.scrollLeft = pos;
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  })(1500);

  /* ---------- "ICONS" button scrolls to the dates ---------- */
  var enter = document.getElementById('enter');
  if (enter) enter.addEventListener('click', function () {
    var d = document.getElementById('details');
    if (d) d.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- Two-page bio ---------- */
  var p1 = document.getElementById('bio-1'), p2 = document.getElementById('bio-2');
  var next = document.getElementById('bio-next'), prev = document.getElementById('bio-prev');
  function showBio(second) {
    p1.setAttribute('aria-hidden', second ? 'true' : 'false');
    p2.setAttribute('aria-hidden', second ? 'false' : 'true');
    next.tabIndex = second ? -1 : 0;
    prev.tabIndex = second ? 0 : -1;
    (second ? prev : next).focus({ preventScroll: true });
  }
  if (p1 && p2 && next && prev) {
    next.addEventListener('click', function () { showBio(true); });
    prev.addEventListener('click', function () { showBio(false); });
  }
})();
