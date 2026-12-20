/* ============================================================
   全站動畫引擎
   - 滾入淡現（data-rv，交錯延遲）
   - 首屏進場動畫（CSS 負責，此處只做計數跳動）
   - FAQ 平滑開合（高度過場）
   - 首頁跑馬燈無縫滾動
   - 數字跳動（data-countup）
   全部尊重 prefers-reduced-motion：減少動態時一律直出，不播動畫。
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 滾入淡現目標清單（此清單為唯一來源） — devv2 enhanced */
  var REVEAL_SEL = [
    '.sec-head',
    '.page-hero .wrap > *',
    '.svc',
    '.sg',
    '.step',
    '.work',
    '.callout',
    '.tbl-wrap',
    '.faq-item',
    '.prod',
    '.panel',
    '.contact-side',
    '.prose',
    '.marquee',
    '.cta-band .wrap > *'
  ].join(',');

  var EASE = 'cubic-bezier(.16,1,.3,1)';

  /* ---------------- 滾入淡現 ---------------- */
  var io = null;
  if ('IntersectionObserver' in window && !reduced) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        reveal(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }

  function reveal(el) {
    /* 同層交錯：第 n 個目標多延遲 n*55ms，最多 330ms */
    var delay = 0;
    var parent = el.parentElement;
    if (parent) {
      var sibs = parent.children;
      var idx = 0, seen = -1;
      for (var i = 0; i < sibs.length; i++) {
        if (sibs[i].hasAttribute && sibs[i].hasAttribute('data-rv')) {
          if (sibs[i] === el) { seen = idx; break; }
          idx++;
        }
      }
      if (seen > 0) delay = Math.min(seen * 70, 420);
    }
    el.style.transitionDelay = delay + 'ms';
    el.classList.add('in');
  }

  function scan() {
    var els = document.querySelectorAll(REVEAL_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.hasAttribute('data-rv')) continue;
      el.setAttribute('data-rv', '');
      if (io) io.observe(el);
      else el.classList.add('in'); /* 舊瀏覽器／減少動態：直出 */
    }
    /* 動態插入的計數元素 */
    var counts = document.querySelectorAll('[data-countup]:not([data-cu-done])');
    for (var j = 0; j < counts.length; j++) counts[j].setAttribute('data-cu-done', '');
  }

  /* ---------------- 數字跳動 ---------------- */
  function countUp(el) {
    var text = el.textContent || '';
    var m = text.match(/^(\D*?)(\d+)(\D*)$/);
    if (!m) return;
    var pre = m[1], end = parseInt(m[2], 10), suf = m[3];
    if (!end || reduced) return;
    var t0 = null, D = 900;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / D, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(end * e) + suf;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = pre + end + suf;
    }
    requestAnimationFrame(step);
  }

  function runCounts() {
    var els = document.querySelectorAll('[data-countup][data-cu-done]');
    for (var i = 0; i < els.length; i++) countUp(els[i]);
  }

  /* ---------------- FAQ 平滑開合 ---------------- */
  function toggleFaq(d, a) {
    if (d.dataset.anim) return;
    var open = d.hasAttribute('open');
    if (reduced) {
      if (open) d.removeAttribute('open'); else d.setAttribute('open', '');
      return;
    }
    d.dataset.anim = '1';
    if (open) {
      a.style.height = a.scrollHeight + 'px';
      requestAnimationFrame(function () { a.style.height = '0px'; });
      setTimeout(function () {
        d.removeAttribute('open'); a.style.height = '';
        delete d.dataset.anim;
      }, 340);
    } else {
      d.setAttribute('open', '');
      var h = a.scrollHeight;
      a.style.height = '0px';
      requestAnimationFrame(function () { a.style.height = h + 'px'; });
      setTimeout(function () {
        a.style.height = '';
        delete d.dataset.anim;
      }, 360);
    }
  }

  function initFaq() {
    var items = document.querySelectorAll('.faq-item');
    for (var i = 0; i < items.length; i++) {
      (function (d) {
        var a = d.querySelector('.faq-a');
        if (!a || a.dataset.wrap) return;
        var inner = document.createElement('div');
        inner.className = 'faq-a-in';
        while (a.firstChild) inner.appendChild(a.firstChild);
        a.appendChild(inner);
        a.dataset.wrap = '1';
        d.addEventListener('click', function (e) {
          if (!e.target.closest || !e.target.closest('summary')) return;
          e.preventDefault();
          toggleFaq(d, a);
        });
      })(items[i]);
    }
  }

  /* ---------------- 跑馬燈（首頁） ---------------- */
  function initMarquee() {
    var track = document.querySelector('.marquee-track');
    if (!track || track.dataset.run) return;
    track.dataset.run = '1';
    var group = document.createElement('div');
    group.className = 'marquee-group';
    while (track.firstChild) group.appendChild(track.firstChild);
    track.appendChild(group);
    /* 複製多份，保證任何屏寬都連貫 */
    var copies = [group.cloneNode(true), group.cloneNode(true), group.cloneNode(true)];
    for (var i = 0; i < copies.length; i++) track.appendChild(copies[i]);
    if (reduced) return;
    track.classList.add('marquee-run');
  }

  /* ---------------- 對外接口 ---------------- */
  window.motion = {
    refresh: function () {
      scan();
      var m = document.querySelector('.marquee-track');
      if (m && !m.dataset.run) initMarquee();
    },
    revealAll: function () {
      var els = document.querySelectorAll('[data-rv]');
      for (var i = 0; i < els.length; i++) els[i].classList.add('in');
    },
    reduced: reduced
  };

  /* ---------------- 啟動 ---------------- */
  function boot() {
    initMarquee();
    initFaq();
    scan();
    /* 計數跳動比進場動畫稍遲，等數字穩定喺原位 */
    if (document.querySelector('[data-countup]')) setTimeout(runCounts, 650);
    /* 錨點跳轉後新內容若已喺視口，補一次掃描 */
    window.addEventListener('hashchange', function () { setTimeout(scan, 350); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else { boot(); }
})();
