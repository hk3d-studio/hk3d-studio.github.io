/* ============================================================
   商品卡 + 站內商品彈窗
   商品卡不會跳去外部平台，只會開彈窗；只有 WhatsApp 掣先會離開本站。
   ============================================================ */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var cur = null;
  var qty = 1;
  var returnFocus = null;

  function money(n) { return 'HK$' + Number(n).toLocaleString('en-US'); }

  function findProduct(id) {
    var list = window.PRODUCTS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  /* ---------------- 商品卡 ---------------- */
  function cardHTML(p) {
    var cat = (window.PRODUCT_CATS || {})[p.c] || '';
    return '' +
      '<button class="prod" type="button" data-id="' + p.id + '" data-cat="' + p.c + '">' +
        '<div class="prod-img">' +
          '<img src="assets/products/' + p.id + '.jpg" alt="' + p.n + '｜香港 3D 打印" loading="lazy" width="420" height="400">' +
        '</div>' +
        '<div class="prod-body">' +
          '<div class="prod-cat">' + cat + '</div>' +
          '<div class="prod-name">' + p.n + '</div>' +
          '<div class="prod-foot">' +
            '<span class="prod-price">' + money(p.p) + '</span>' +
            '<span class="prod-badge">接單生產</span>' +
          '</div>' +
        '</div>' +
      '</button>';
  }

  function renderGrid(el, list) {
    el.innerHTML = list.map(cardHTML).join('');
    if (window.motion && window.motion.refresh) window.motion.refresh();
  }

  /* ---------------- 彈窗 ---------------- */
  function modalHTML() {
    return '' +
      '<div class="modal" id="prodModal" hidden>' +
        '<div class="modal-bg" data-close></div>' +
        '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="mName">' +
          '<button class="modal-x" data-close aria-label="關閉">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ' +
              'stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' +
          '</button>' +
          '<div class="modal-img"><img id="mImg" src="" alt="商品圖片"></div>' +
          '<div class="modal-body">' +
            '<div class="prod-cat" id="mCat"></div>' +
            '<h3 id="mName"></h3>' +
            '<div class="modal-price" id="mPrice"></div>' +
            '<p class="modal-desc" id="mDesc"></p>' +

            '<div class="modal-row">' +
              '<span class="modal-lbl">數量</span>' +
              '<div class="qty-box">' +
                '<button type="button" data-d="-1" aria-label="減">−</button>' +
                '<span id="mQty">1</span>' +
                '<button type="button" data-d="1" aria-label="加">+</button>' +
              '</div>' +
              '<span class="modal-total">合計 <b id="mTotal">HK$0</b></span>' +
            '</div>' +

            '<div class="modal-opts">' +
              '<div class="mo-row"><span class="mo-k">顏色</span>' +
                '<select id="mColor" aria-label="顏色">' +
                  '<option value="">請選擇（或於 WhatsApp 說明）</option>' +
                  '<option>黑</option><option>白</option><option>灰</option>' +
                  '<option>紅</option><option>藍</option><option>綠</option>' +
                  '<option>黃</option><option>紫</option><option>橙</option>' +
                  '<option>透明</option><option>其他（WhatsApp 講）</option>' +
                '</select></div>' +
              '<div class="mo-row"><span class="mo-k">材質</span>' +
                '<select id="mMat" aria-label="材質">' +
                  '<option value="">請選擇（預設 PLA）</option>' +
                  '<option value="PLA">PLA（最便宜、易印）</option>' +
                  '<option value="PETG">PETG（韌、防水）</option>' +
                  '<option value="ABS">ABS（耐熱）</option>' +
                  '<option value="TPU">TPU（軟、避震）</option>' +
                '</select></div>' +
            '</div>' +

            '<a class="btn btn-primary modal-cta" id="mWa" href="#">以 WhatsApp 訂購</a>' +
            '<button class="btn btn-sm modal-copy" id="mCopy" type="button">複製訂單訊息</button>' +

            '<div class="modal-note">' +
              '顯示金額供選購參考，選項與順豐運費以確認報價為準。全數付款後製作，最快即日發貨不代表即日送達。' +
              '點擊 WhatsApp 會自動帶入商品名稱、數量、顏色及材質。' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function buildMsg() {
    if (!cur) return '';
    var col = $('mColor') ? $('mColor').value : '';
    var mat = $('mMat') ? $('mMat').value : '';
    var s = '你好，我想訂購：\n' +
            '・' + cur.n + '\n' +
            '數量：' + qty + ' 件\n';
    if (col) s += '顏色：' + col + '\n';
    if (mat) s += '材質：' + mat + '\n';
    s += '商品金額參考：' + money(cur.p * qty) + '\n\n' +
         '請確認選項、最終報價、發貨時間及順豐運費。確認後我會全數付款再安排製作。';
    return s;
  }

  function refresh() {
    if (!cur) return;
    $('mQty').textContent = qty;
    $('mTotal').textContent = money(cur.p * qty);

    var msg = buildMsg();
    var wa = $('mWa');
    wa.dataset.msg = msg;

    if (window.SHOP && window.SHOP.whatsapp && window.waLink) {
      wa.href = window.waLink(msg);
      wa.setAttribute('target', '_blank');
      wa.setAttribute('rel', 'noopener');
      wa.textContent = '以 WhatsApp 訂購';
      wa.onclick = null;
    } else {
      wa.removeAttribute('target');
      wa.href = '#';
      wa.textContent = '複製訂單訊息（WhatsApp 未設定）';
      wa.onclick = function (e) { e.preventDefault(); copyMsg(); };
    }

    // 呢啲文字係動態寫入，寫完要即刻跟返目前語言
    if (window.i18n && window.i18n.refresh) window.i18n.refresh();
  }

  function openModal(id, push) {
    var p = findProduct(id);
    if (!p) return;
    returnFocus = document.activeElement;
    cur = p;
    qty = 1;
    $('mColor').value = '';
    $('mMat').value = '';

    $('mImg').src = 'assets/products/' + p.id + '.jpg';
    $('mImg').alt = p.n;
    $('mCat').textContent = (window.PRODUCT_CATS || {})[p.c] || '';
    $('mName').textContent = p.n;
    $('mPrice').textContent = money(p.p);
    $('mDesc').textContent = p.d || '';

    // 商品名／描述／分類係即時寫入，清走舊譯文令 i18n 重新翻譯
    ['mCat', 'mName', 'mDesc'].forEach(function (id) {
      var el = $(id);
      if (el && el.firstChild) el.firstChild.__zh = null;
    });

    refresh();
    var md = $('prodModal');
    md.classList.remove('closing');
    $('prodModal').hidden = false;
    document.body.classList.add('modal-open');
    $('prodModal').querySelector('.modal-x').focus();

    if (push !== false) {
      try { history.replaceState(null, '', '?p=' + p.id); } catch (e) {}
    }
  }

  function closeModal() {
    var m = $('prodModal');
    if (m.hidden || m.classList.contains('closing')) return;
    m.classList.add('closing');
    document.body.classList.remove('modal-open');
    cur = null;
    if (returnFocus && returnFocus.isConnected) returnFocus.focus();
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    setTimeout(function () {
      m.hidden = true;
      m.classList.remove('closing');
    }, (window.motion && window.motion.reduced) ? 0 : 170);
  }

  function copyMsg() {
    var msg = (cur ? buildMsg() : '') ||
              ($('mWa') && $('mWa').dataset.msg) || '';
    if (!msg) return;
    var btn = $('mCopy');
    var done = function () {
      btn.textContent = '已複製 ✓';
      setTimeout(function () { btn.textContent = '複製訂單訊息'; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(done, function () { fallback(msg, done); });
    } else { fallback(msg, done); }
  }

  function fallback(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    var grid = $('prodGrid');
    if (!grid || !window.PRODUCTS) return;

    // 渲染（可限制數量）
    var limit = parseInt(grid.getAttribute('data-limit'), 10) || 0;
    var list = limit > 0 ? window.PRODUCTS.slice(0, limit) : window.PRODUCTS.slice();
    renderGrid(grid, list);

    // 掛彈窗
    if (!$('prodModal')) {
      document.body.insertAdjacentHTML('beforeend', modalHTML());
    }

    // 商品卡點擊（不會跳走）
    grid.addEventListener('click', function (e) {
      var card = e.target.closest('.prod');
      if (!card) return;
      openModal(card.getAttribute('data-id'));
    });

    // 閂彈窗
    $('prodModal').addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('prodModal').hidden) closeModal();
      if (e.key === 'Tab' && !$('prodModal').hidden) {
        var nodes = $('prodModal').querySelectorAll('button,select,a[href]');
        var first = nodes[0], last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // 數量
    $('prodModal').addEventListener('click', function (e) {
      var b = e.target.closest('[data-d]');
      if (!b) return;
      qty = Math.min(99, Math.max(1, qty + parseInt(b.getAttribute('data-d'), 10)));
      refresh();
    });

    $('mCopy').addEventListener('click', copyMsg);

    // 顏色／材質改變時更新訂單訊息
    ['mColor', 'mMat'].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener('change', refresh);
    });

    // 篩選（商品頁）＋ 動態填充各分類數量
    var bar = $('filterBar');
    if (bar) {
      Array.prototype.forEach.call(bar.querySelectorAll('[data-count]'), function (el) {
        var k = el.getAttribute('data-count');
        var n = (k === 'all')
          ? window.PRODUCTS.length
          : window.PRODUCTS.filter(function (p) { return p.c === k; }).length;
        el.textContent = n;
      });
    }
    if (bar) {
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        var cat = b.getAttribute('data-cat');
        Array.prototype.forEach.call(bar.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        Array.prototype.forEach.call(grid.querySelectorAll('.prod'), function (el) {
          el.classList.toggle('hide', !(cat === 'all' || el.getAttribute('data-cat') === cat));
        });
      });
    }

    // Search combines category and multilingual rendered names.
    var search = $('productSearch');
    if (search) {
      var filter = function () {
        var active = bar && bar.querySelector('.on');
        var cat = active ? active.getAttribute('data-cat') : 'all';
        var query = search.value.trim().toLowerCase(), count = 0;
        Array.prototype.forEach.call(grid.querySelectorAll('.prod'), function (card) {
          var product = findProduct(card.getAttribute('data-id'));
          var haystack = (card.textContent + ' ' + product.n + ' ' + product.d).toLowerCase();
          var show = (cat === 'all' || product.c === cat) && haystack.indexOf(query) !== -1;
          card.classList.toggle('hide', !show); if (show) count++;
        });
        if ($('searchEmpty')) $('searchEmpty').hidden = count !== 0;
      };
      search.addEventListener('input', filter);
      if (bar) bar.addEventListener('click', filter);
    }

    // 深連結：?p=p05 直接開該商品
    var m = location.search.match(/[?&]p=([a-z0-9]+)/i);
    if (m) openModal(m[1], false);

    // 商品卡係動態生成，要叫 i18n 重新套用一次目前語言
    if (window.i18n && window.i18n.refresh) window.i18n.refresh();
  }

  window.Shop = { open: openModal, close: closeModal, money: money };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
