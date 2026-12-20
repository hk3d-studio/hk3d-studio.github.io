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
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>' +
      '<path d="m3.3 7 8.7 5 8.7-5"/>' +
      '<path d="M12 22V12"/>' +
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
            '<div class="lang-sw" role="group" aria-label="語言">' +
              '<button type="button" data-lang="zh-HK">繁</button>' +
              '<button type="button" data-lang="zh-CN">简</button>' +
              '<button type="button" data-lang="en">EN</button>' +
            '</div>' +
            '<a href="contact.html" class="nav-cta">WhatsApp 查詢</a>' +
            '<button class="nav-burger" id="navBurger" aria-label="開啟選單" aria-expanded="false">' +
              '<span></span><span></span><span></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="nav-mobile" id="navMobile" hidden>' + mobile +
          '<div class="lang-sw lang-sw-m" role="group" aria-label="語言">' +
            '<button type="button" data-lang="zh-HK">繁體</button>' +
            '<button type="button" data-lang="zh-CN">简体</button>' +
            '<button type="button" data-lang="en">English</button>' +
          '</div>' +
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
            '<div class="brand">' + BRAND_SVG +
              '<span class="brand-txt">' + SHOP.name + '<em>' + SHOP.nameEn + '</em></span>' +
            '</div>' +
            '<p>' + SHOP.area + ' 3D 打印配件、訂製設計與逆向建模。按需求製作，讓配件更合用。</p>' +
          '</div>' +
          '<div class="f-col">' +
            '<h4>網站</h4>' +
            PAGES.map(function (p) { return '<a href="' + p.href + '">' + p.label + '</a>'; }).join('') +
          '</div>' +
          '<div class="f-col">' +
            '<h4>服務</h4>' +
            '<a href="services.html#reverse">逆向建模</a>' +
            '<a href="services.html#custom">客製設計</a>' +
            '<a href="services.html#print">代印服務</a>' +
            '<a href="contact.html">聯絡我們</a>' +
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
          '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.09c-.24.68-1.42 1.3-1.96 1.35-.5.05-.98.24-3.3-.69-2.78-1.1-4.55-3.94-4.69-4.12-.14-.18-1.12-1.49-1.12-2.84 0-1.35.71-2.02.96-2.29.25-.27.55-.34.73-.34.18 0 .37.002.53.01.17.008.4-.065.62.48.23.55.78 1.9.85 2.04.07.14.11.3.02.48-.09.18-.14.29-.27.45-.14.16-.29.36-.41.48-.14.14-.28.29-.12.57.16.28.72 1.18 1.54 1.91 1.06.94 1.95 1.23 2.23 1.37.28.14.44.12.6-.07.16-.19.69-.8.87-1.08.18-.28.37-.23.62-.14.25.09 1.59.75 1.86.89.28.14.46.21.53.32.07.12.07.68-.17 1.36z"/></svg>' +
        '</a>' +
      '</div>';
  }

  /* ---------------- 注入 ---------------- */
  function inject() {
    var navSlot = document.getElementById('siteNav');
    if (navSlot) navSlot.outerHTML = navHTML();
    else document.body.insertAdjacentHTML('afterbegin', navHTML());

    var footSlot = document.getElementById('siteFooter');
    if (footSlot) footSlot.outerHTML = footerHTML();
    else document.body.insertAdjacentHTML('beforeend', footerHTML());

    document.body.insertAdjacentHTML('beforeend', fabHTML());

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
