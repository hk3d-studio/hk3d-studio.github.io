/* ============================================================
   動態 SEO — canonical / og:url 永遠跟住實際網域
   因為本平台每次發布都會換網域，靜態寫死一定會過期。
   ============================================================ */
(function () {
  'use strict';
  var origin = location.origin;
  var path = location.pathname;
  // 首頁統一寫成根路徑，其餘保留原檔名（唔加尾部斜線）
  if (/\/index\.html$/.test(path)) path = '/';
  var url = origin + path;

  function setLink(rel, href) {
    var el = document.querySelector('link[rel="' + rel + '"]');
    if (!el) {
      el = document.createElement('link');
      el.rel = rel;
      document.head.appendChild(el);
    }
    el.href = href;
  }
  function setMeta(prop, content) {
    var el = document.querySelector('meta[property="' + prop + '"]');
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('property', prop);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  }

  // 修复结构化资料中的过期站点域名；不改外部服务及 schema.org 链接。
  document.querySelectorAll('script[type="application/ld+json"]').forEach(function (el) {
    try {
      var data = JSON.parse(el.textContent);
      function update(value) {
        if (typeof value === 'string' && /^https:\/\/[a-z0-9-]+\.sg\.agentos-app\.run(?:\/|$)/i.test(value)) {
          var parsed = new URL(value);
          return origin + parsed.pathname + parsed.search + parsed.hash;
        }
        if (Array.isArray(value)) return value.map(update);
        if (value && typeof value === 'object') Object.keys(value).forEach(function (key) { value[key] = update(value[key]); });
        return value;
      }
      el.textContent = JSON.stringify(update(data));
    } catch (e) { /* 非法结构化资料保留原文供检查。 */ }
  });

  // 如果頁面已經寫死咗正式域嘅絕對 canonical / og:url / og:image，就唔好覆寫
  // （避免喺預覽域或本地渲染時，把 canonical 改錯域，分散權重）
  function isOfficial(href) {
    return typeof href === 'string' && href.indexOf('https://hk3d-studio.github.io') === 0;
  }
  var curCanon = document.querySelector('link[rel="canonical"]');
  var curOgUrl = document.querySelector('meta[property="og:url"]');
  var curOgImg = document.querySelector('meta[property="og:image"]');
  if (!curCanon || !isOfficial(curCanon.getAttribute('href'))) setLink('canonical', url);
  if (!curOgUrl || !isOfficial(curOgUrl.getAttribute('content'))) setMeta('og:url', url);
  if (!curOgImg || !isOfficial(curOgImg.getAttribute('content'))) setMeta('og:image', origin + '/assets/og-preview.jpg');
})();
