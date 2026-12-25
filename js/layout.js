/* ============================================================
   共用版型 — 店家資料 / 導覽 / 頁尾 / 浮動按鈕
   ★ 改下面 SHOP 這個 object，全站（含 WhatsApp 連結）即時生效
   ============================================================ */
(function () {
  'use strict';

  /* ================= 店家資料：改此處就得 ================= */
  var SHOP = {
    name:      '香港 3D 打印工作室',
    nameEn:    'HONG KONG 3D PRINT STUDIO',
    area:      '香港',

    /* ★ WhatsApp 號碼：國際格式但不要 + 同空格，例如香港 9123 4567 → '85291234567' */
    whatsapp:  '85251048767',
    /* ★ Instagram 用戶名，不要 @ */
    instagram: '',
    /* ★ 電郵 */
    email:     '',

    /* 交收方式 */
    meetup:    '順豐速運',
    hours:     ''
  };

  /* 俾其他 script 用 */
  window.SHOP = SHOP;

  var PAGES = [
    { href: 'index.html',     no: '01', label: '首頁' },
    { href: 'products.html',  no: '02', label: '產品' },
    { href: 'services.html',  no: '03', label: '服務' },
    { href: 'portfolio.html', no: '04', label: '訂製' },
    { href: 'faq.html',       no: '05', label: '常見問題' },
    { href: 'about.html',     no: '06', label: '關於' },
    { href: 'contact.html',   no: '07', label: '聯絡' }
  ];

  var BRAND_SVG =
    '<img src="assets/icon-round.png" alt="HK3D" style="width:48px;height:48px;border-radius:50%;object-fit:cover">';

  // Official WhatsApp logo (filled)
  var WA_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M20.52 3.48A11.93 11.93 0 0 0 12.04 0C5.4 0 .07 5.33.07 11.97c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.63a11.94 11.94 0 0 0 5.84 1.49h.01c6.64 0 12.04-5.4 12.04-12.04 0-3.22-1.25-6.24-3.53-8.51zM12.05 21.8c-1.83 0-3.63-.49-5.2-1.42l-.37-.22-3.68.97.98-3.59-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.46 4.44-9.9 9.9-9.9 2.65 0 5.14 1.03 7.01 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.9 9.9zm5.44-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01s-.52.07-.8.37c-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z"/>' +
    '</svg>';

  function currentFile() {
    var f = location.pathname.split('/').pop();
    return (!f || f === '') ? 'index.html' : f;
  }

  /* WhatsApp 連結（未填號碼時退回聯絡頁） */
  function waLink(text) {
    if (!SHOP.whatsapp) return 'contact.html';
    var base = 'https://wa.me/' + SHOP.whatsapp;
    return text ? base + '?text=' + encodeURIComponent(text) : base;
  }
  window.waLink = waLink;

  function igLink() {
    return SHOP.instagram ? 'https://instagram.com/' + SHOP.instagram : 'contact.html';
  }

  /* ---------------- 導覽 ---------------- */
  function navHTML() {
    var cur = currentFile();
    var links = PAGES.map(function (p) {
      return '<a href="' + p.href + '"' + (p.href === cur ? ' class="on"' : '') + '>' +
               '<i>' + p.no + '</i>' + p.label +
             '</a>';
    }).join('');

    var mobile = PAGES.map(function (p) {
      return '<a href="' + p.href + '"' + (p.href === cur ? ' class="on"' : '') + '>' +
               '<i>' + p.no + '</i>' + p.label +
             '</a>';
    }).join('');

    return '' +
      '<nav class="nav">' +
        '<div class="nav-inner">' +
          '<a href="index.html" class="brand">' + BRAND_SVG +
            '<span class="brand-txt">' + SHOP.name + '<em>' + SHOP.nameEn + '</em></span>' +
          '</a>' +
          '<div class="nav-links">' + links + '</div>' +
          '<div class="nav-right">' +
            '<button type="button" class="lang-cycle" id="langCycle" aria-label="切換語言">' +
              '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>' +
              '<span class="lang-label">繁</span>' +
            '</button>' +
            '<a href="contact.html" class="nav-cta">WhatsApp 查詢</a>' +
            '<button class="nav-burger" id="navBurger" aria-label="開啟選單" aria-expanded="false">' +
              '<span></span><span></span><span></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="nav-mobile" id="navMobile" hidden>' + mobile +
          '<button type="button" class="lang-cycle lang-cycle-m" id="langCycleM" aria-label="切換語言">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>' +
            '<span class="lang-label">繁</span>' +
          '</button>' +
          '<a href="contact.html" class="nm-cta">WhatsApp 查詢</a>' +
        '</div>' +
      '</nav>';
  }

  /* ---------------- 頁尾 ---------------- */
  function footerHTML() {
    var wa = waLink();
    var contactLines = [
      '<div class="f-line"><b>WhatsApp</b><span>' +
        (SHOP.whatsapp ? '+' + SHOP.whatsapp : '點擊右下角按鈕查詢') + '</span></div>',
      (SHOP.instagram ? '<div class="f-line"><b>Instagram</b><span>@' + SHOP.instagram + '</span></div>' : ''),
      (SHOP.email ? '<div class="f-line"><b>Email</b><span>' + SHOP.email + '</span></div>' : ''),
      (SHOP.hours ? '<div class="f-line"><b>服務時間</b><span>' + SHOP.hours + '</span></div>' : '')
    ].join('');

    return '' +
      '<footer class="footer">' +
        '<div class="wrap footer-grid">' +
          '<div class="f-col f-brand">' +
            '<a href="index.html" class="brand">' + BRAND_SVG +
              '<span class="brand-txt">' + SHOP.name + '<em>' + SHOP.nameEn + '</em></span>' +
            '</a>' +
            '<p>香港 3D 打印配件及訂製服務。帶檔代印、逆向建模、客製設計。全數付款後開工，順豐寄出。</p>' +
          '</div>' +
          '<div class="f-col">' +
            '<h4>導覽</h4>' +
            '<a href="products.html">產品</a>' +
            '<a href="services.html">服務</a>' +
            '<a href="portfolio.html">訂製</a>' +
            '<a href="faq.html">常見問題</a>' +
          '</div>' +
          '<div class="f-col">' +
            '<h4>更多</h4>' +
            '<a href="about.html">關於</a>' +
            '<a href="contact.html">聯絡</a>' +
            '<a href="terms.html">條款及細則</a>' +
          '</div>' +
          '<div class="f-col">' +
            '<h4>聯絡</h4>' + contactLines +
          '</div>' +
        '</div>' +
        '<div class="wrap footer-bottom">' +
          '<div>© ' + new Date().getFullYear() + ' ' + SHOP.name +
            '<span> · 3D 打印配件及訂製服務</span></div>' +
          '<div class="f-links">' +
            '<a href="terms.html">條款及細則</a>' +
            '<a href="terms.html#privacy">資料處理</a>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  /* ---------------- 浮動按鈕 ---------------- */
  function fabHTML() {
    var wa = waLink('你好，我想查詢 3D 打印服務。');
    return '' +
      '<div class="fabs">' +
        '<button class="fab fab-top" id="fabTop" aria-label="回去頂部" hidden>' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ' +
            'stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>' +
        '</button>' +
        '<a class="fab fab-wa" href="' + wa + '"' +
          (SHOP.whatsapp ? ' target="_blank" rel="noopener"' : '') +
          ' aria-label="WhatsApp 聯絡我">' +
          WA_SVG +
        '</a>' +
      '</div>';
  }

  /* ---------------- 注入 ---------------- */
  /* 靜態外殼（SEO）已經有 <nav> / <footer> / 浮動按鈕 → 唔好重複注入，
     只補齊 nav 入面動態嘅部分（語言切換、手機選單）同綁行為。 */
  function enhanceStatic() {
    var nav = document.querySelector('nav.nav');
    if (nav) {
      var right = nav.querySelector('.nav-right');
      if (right && !right.querySelector('.lang-cycle')) {
        var lb = document.createElement('button');
        lb.type = 'button';
        lb.className = 'lang-cycle';
        lb.id = 'langCycle';
        lb.setAttribute('aria-label', '切換語言');
        lb.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" ' +
          'stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/>' +
          '<path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>' +
          '<span class="lang-label">繁</span>';
        right.insertBefore(lb, right.firstChild);
      }
      if (right && !right.querySelector('.nav-burger')) {
        var burger = document.createElement('button');
        burger.className = 'nav-burger';
        burger.id = 'navBurger';
        burger.type = 'button';
        burger.setAttribute('aria-label', '開啟選單');
        burger.setAttribute('aria-expanded', 'false');
        burger.innerHTML = '<span></span><span></span><span></span>';
        right.appendChild(burger);
      }
      if (!nav.querySelector('.nav-mobile')) {
        var mob = document.createElement('div');
        mob.className = 'nav-mobile';
        mob.id = 'navMobile';
        mob.hidden = true;
        var html = '';
        Array.prototype.forEach.call(nav.querySelectorAll('.nav-links a'), function (a) {
          html += '<a href="' + a.getAttribute('href') + '"' +
            (a.classList.contains('on') ? ' class="on"' : '') + '>' + a.textContent + '</a>';
        });
        html += '<button type="button" class="lang-cycle lang-cycle-m" id="langCycleM" aria-label="切換語言">' +
          '<span class="lang-label">繁</span></button>' +
          '<a href="contact.html" class="nm-cta">WhatsApp 查詢</a>';
        mob.innerHTML = html;
        nav.appendChild(mob);
      }
    }
    if (!document.querySelector('.fabs')) {
      document.body.insertAdjacentHTML('beforeend', fabHTML());
    }
  }

  function inject() {
    var hasStatic = !!(document.querySelector('nav.nav') && document.querySelector('footer.footer'));

    if (hasStatic) {
      enhanceStatic();
    } else {
      var navSlot = document.getElementById('siteNav');
      if (navSlot) navSlot.outerHTML = navHTML();
      else document.body.insertAdjacentHTML('afterbegin', navHTML());

      var footSlot = document.getElementById('siteFooter');
      if (footSlot) footSlot.outerHTML = footerHTML();
      else document.body.insertAdjacentHTML('beforeend', footerHTML());

      document.body.insertAdjacentHTML('beforeend', fabHTML());
    }

    // 手機選單
    var burger = document.getElementById('navBurger');
    var mob = document.getElementById('navMobile');
    if (burger && mob) {
      burger.addEventListener('click', function () {
        var open = mob.hidden;
        mob.hidden = !open;
        burger.classList.toggle('on', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    // 注入完成後，如果 i18n 已載入就套用目前語言
    if (window.i18n && window.i18n.refresh) window.i18n.refresh();

    // 回去頂部
    var top = document.getElementById('fabTop');
    if (top) {
      var onScroll = function () {
        top.hidden = window.scrollY < 500;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      top.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }
})();
