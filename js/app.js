/* ============================================================
   主邏輯 — 作品集 / 即時估價 / 費率設定 / 詢價表單
   ============================================================ */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  /* ---------------- 作品集資料 ---------------- */
  var WORKS = [
    {
      name: '正齒輪 m2 / 12 齒',
      desc: '標準漸開線齒形，有 4mm 鍵槽。外徑 28mm，啱用在小型傳動同減速機構。',
      url: 'assets/gear_m2_z12.stl',
      tags: ['m=2', 'z=12', 'Ø28', '厚 10mm']
    },
    {
      name: '正齒輪 m2 / 20 齒',
      desc: '通用規格，齒頂圓 44mm。很多時候用於修復吸塵機、玩具同小型機械的驅動齒輪。',
      url: 'assets/gear_m2_z20.stl',
      tags: ['m=2', 'z=20', 'Ø44', '厚 10mm']
    },
    {
      name: '正齒輪 m2 / 30 齒',
      desc: '大齒輪，齒頂圓 64mm。同 12 齒拍埋一齊可以有 2.5:1 減速比。',
      url: 'assets/gear_m2_z30.stl',
      tags: ['m=2', 'z=30', 'Ø64', '厚 10mm']
    },
    {
      name: '正齒輪 m3 / 16 齒',
      desc: '大模數重載規格，齒頂圓 54mm、厚 14mm，啱用在大扭矩的場合。',
      url: 'assets/gear_m3_z16.stl',
      tags: ['m=3', 'z=16', 'Ø54', '厚 14mm']
    }
  ];

  /* ---------------- 狀態 ---------------- */
  var state = {
    mode: 'file',
    volumeCm3: 0,
    areaCm2: 0,
    hasModel: false,
    material: 'pla',
    infill: 0.20,
    layer: 0.2,
    qty: 1,
    previewViewer: null
  };

  var rates = QuoteEngine.loadRates();

  /* ============================================================
     作品集
     ============================================================ */
  function buildWorks() {
    var grid = $('worksGrid');
    if (!grid) return;

    WORKS.forEach(function (w, i) {
      var card = document.createElement('div');
      card.className = 'work';
      card.innerHTML =
        '<div class="viewport" data-idx="' + i + '">' +
          '<div class="loading">載入中…</div>' +
        '</div>' +
        '<div class="meta">' +
          '<h3>' + w.name + '</h3>' +
          '<p>' + w.desc + '</p>' +
          '<div class="tags">' + w.tags.map(function (t) {
            return '<span class="tag">' + t + '</span>';
          }).join('') + '</div>' +
        '</div>';
      grid.appendChild(card);
    });

    // 逐一建立 3D 場景（延遲到進入視窗才載入，省資源）
    var cards = grid.querySelectorAll('.viewport');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          mountViewer(e.target);
        });
      }, { rootMargin: '160px' });
      Array.prototype.forEach.call(cards, function (c) { io.observe(c); });
    } else {
      Array.prototype.forEach.call(cards, function (c) { mountViewer(c); });
    }
  }

  function mountViewer(el) {
    var idx = parseInt(el.getAttribute('data-idx'), 10);
    var w = WORKS[idx];
    if (!w) return;

    var v = PPViewer.create(el, { autoRotate: true, speed: 0.0038 + idx * 0.0006 });
    if (!v) { el.querySelector('.loading').textContent = '無法載入 3D 元件'; return; }

    PPViewer.load(v, w.url, function (stats, size, err) {
      var ld = el.querySelector('.loading');
      if (err) { if (ld) ld.textContent = '載入失敗'; return; }
      if (ld) ld.remove();
    });
  }

  /* ============================================================
     估價工具
     ============================================================ */
  function buildMaterials() {
    var sel = $('material');
    Object.keys(QuoteEngine.MATERIALS).forEach(function (k) {
      var m = QuoteEngine.MATERIALS[k];
      var opt = document.createElement('option');
      opt.value = k;
      opt.textContent = m.name;
      sel.appendChild(opt);
    });
    sel.value = 'pla';
  }

  function fmt(n) { return Math.round(n).toLocaleString('zh-HK'); }
  function fmt1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function fmt2(n) { return (Math.round(n * 100) / 100).toFixed(2); }

  function compute() {
    var hasData = state.hasModel || state.mode === 'manual';
    if (!hasData) {
      $('rTotal').textContent = '—';
      $('rWeight').innerHTML = '—<small>g</small>';
      $('rTime').innerHTML = '—<small>hr</small>';
      $('rUnit').innerHTML = '—<small>元</small>';
      $('rQty').innerHTML = state.qty + '<small>件</small>';
      $('rNote').textContent = '請先提供模型或尺寸';
      ['bMat', 'bMach', 'bLabor', 'bTotal'].forEach(function (id) { $(id).textContent = '—'; });
      $('rBadge').innerHTML = '';
      return;
    }

    var q = QuoteEngine.estimate({
      volumeCm3: state.volumeCm3,
      areaCm2: state.areaCm2,
      material: state.material,
      infill: state.infill,
      layerHeight: state.layer,
      qty: state.qty,
      rates: rates
    });

    $('rTotal').textContent = fmt(q.total);
    $('rWeight').innerHTML = fmt1(q.weightG) + '<small>g</small>';
    $('rTime').innerHTML = fmt1(q.timeHr) + '<small>hr</small>';
    $('rUnit').innerHTML = fmt(q.unitFinal) + '<small>元</small>';
    $('rQty').innerHTML = q.qty + '<small>件</small>';

    $('bMat').textContent = 'HK$ ' + fmt(q.breakdown.material);
    $('bMach').textContent = 'HK$ ' + fmt(q.breakdown.machine);
    $('bLabor').textContent = 'HK$ ' + fmt(q.breakdown.labor);
    $('bTotal').textContent = 'HK$ ' + fmt(q.total);

    var notes = [];
    if (q.qty > 1 && q.discount < 1) {
      notes.push('批量 ' + q.qty + ' 件，已折 ' + Math.round((1 - q.discount) * 100) + '%');
    }
    if (q.floorApplied) notes.push('未達最低消費，以最低價計算');
    $('rNote').textContent = notes.length ? notes.join(' · ') : '單件價格 × 數量';

    var marginOk = q.marginPct >= 40;
    $('rBadge').innerHTML = '<span class="badge ' + (marginOk ? 'ok' : '') + '">' +
      '毛利率約 ' + Math.round(q.marginPct) + '%' +
      (marginOk ? '' : ' · 偏低，可考慮調高倍率') + '</span>';
  }

  function setModel(volumeCm3, areaCm2) {
    state.volumeCm3 = volumeCm3;
    state.areaCm2 = areaCm2;
    state.hasModel = true;
    compute();
  }

  /* --- 檔案上傳 --- */
  function initUpload() {
    var drop = $('drop');
    var input = $('fileInput');

    drop.addEventListener('click', function () { input.click(); });

    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) {
        e.preventDefault(); drop.classList.add('over');
      });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) {
        e.preventDefault(); drop.classList.remove('over');
      });
    });

    drop.addEventListener('drop', function (e) {
      var f = e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleFile(f);
    });

    input.addEventListener('change', function () {
      if (input.files && input.files[0]) handleFile(input.files[0]);
    });

    // 範例模型：客戶手上沒檔案時也能先看到估價結果
    var demo = $('demoLink');
    if (demo) {
      demo.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        loadDemo('assets/gear_m2_z20.stl', '範例：正齒輪 m2 / 20齒');
      });
    }
  }

  function loadDemo(url, label) {
    var drop = $('drop');
    var box = $('previewBox');

    if (!state.previewViewer && box) {
      state.previewViewer = PPViewer.create(box, { autoRotate: true, speed: 0.005 });
    }

    PPViewer.load(state.previewViewer, url, function (stats, size, err) {
      if (err || !stats) return;

      drop.classList.add('has-file');
      drop.querySelector('.big').textContent = '✓ ' + label;
      drop.querySelector('.sub').textContent = '此為範例模型，點擊可上傳你的檔案';

      $('fileInfo').classList.add('on');
      $('fiName').textContent = label;
      $('fiSize').textContent = fmt1(size.x) + ' × ' + fmt1(size.y) + ' × ' + fmt1(size.z) + ' mm';
      $('fiVol').textContent = fmt2(stats.volume / 1000) + ' cm³';
      $('fiArea').textContent = fmt2(stats.area / 100) + ' cm²';
      $('fiTris').textContent = Math.round(stats.tris).toLocaleString('zh-HK');

      if (box) box.style.display = 'block';
      if (state.previewViewer && state.previewViewer.resize) state.previewViewer.resize();

      setModel(stats.volume / 1000, stats.area / 100);
    });
  }

  function handleFile(file) {
    if (!/\.stl$/i.test(file.name)) {
      alert('請選擇 .stl 檔案');
      return;
    }
    if (file.size > 60 * 1024 * 1024) {
      alert('檔案過大（超過 60MB），請先簡化模型');
      return;
    }

    var url = URL.createObjectURL(file);
    var drop = $('drop');
    var box = $('previewBox');

    if (!state.previewViewer && box) {
      state.previewViewer = PPViewer.create(box, { autoRotate: true, speed: 0.005 });
    }

    PPViewer.load(state.previewViewer, url, function (stats, size, err) {
      URL.revokeObjectURL(url);
      if (err || !stats) {
        drop.querySelector('.big').textContent = '讀取失敗，請確認是有效的 STL 檔案';
        return;
      }

      drop.classList.add('has-file');
      drop.querySelector('.big').textContent = '✓ ' + file.name;
      drop.querySelector('.sub').textContent = '點擊此處可重新選擇';

      $('fileInfo').classList.add('on');
      $('fiName').textContent = file.name;
      $('fiSize').textContent = fmt1(size.x) + ' × ' + fmt1(size.y) + ' × ' + fmt1(size.z) + ' mm';
      $('fiVol').textContent = fmt2(stats.volume / 1000) + ' cm³';
      $('fiArea').textContent = fmt2(stats.area / 100) + ' cm²';
      $('fiTris').textContent = Math.round(stats.tris).toLocaleString('zh-HK');

      if (box) box.style.display = 'block';
      if (state.previewViewer && state.previewViewer.resize) state.previewViewer.resize();

      setModel(stats.volume / 1000, stats.area / 100);
    });
  }

  /* --- 模式切換 --- */
  function initMode() {
    var seg = $('modeSeg');
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('on'); });
      b.classList.add('on');
      state.mode = b.getAttribute('data-mode');
      $('fileMode').style.display = state.mode === 'file' ? '' : 'none';
      $('manualMode').style.display = state.mode === 'manual' ? '' : 'none';

      var box = $('previewBox');
      if (state.mode === 'manual') {
        if (box) box.style.display = 'none';
        applyManual();
      } else {
        if (box) box.style.display = state.hasModel ? 'block' : 'none';
        compute();
      }
    });
  }

  function applyManual() {
    var l = parseFloat($('dimL').value);
    var w = parseFloat($('dimW').value);
    var h = parseFloat($('dimH').value);
    var s = parseFloat($('dimS').value) / 100;

    $('lbL').textContent = l.toFixed(1) + ' cm';
    $('lbW').textContent = w.toFixed(1) + ' cm';
    $('lbH').textContent = h.toFixed(1) + ' cm';
    $('lbS').textContent = Math.round(s * 100) + '%';

    var est = QuoteEngine.estimateFromBox(l, w, h, s);
    setModel(est.volumeCm3, est.areaCm2);
  }

  function initManual() {
    ['dimL', 'dimW', 'dimH', 'dimS'].forEach(function (id) {
      $(id).addEventListener('input', applyManual);
    });
  }

  /* --- 參數 --- */
  function initParams() {
    $('material').addEventListener('change', function () {
      state.material = this.value;
      compute();
    });

    $('infill').addEventListener('input', function () {
      state.infill = parseInt(this.value, 10) / 100;
      $('lbInfill').textContent = this.value + '%';
      compute();
    });

    var seg = $('layerSeg');
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('on'); });
      b.classList.add('on');
      state.layer = parseFloat(b.getAttribute('data-layer'));
      compute();
    });

    $('qty').addEventListener('input', function () {
      state.qty = parseInt(this.value, 10);
      $('lbQty').textContent = this.value + ' 件';
      compute();
    });
  }

  /* --- 費率設定 --- */
  function buildRates() {
    var grid = $('rateGrid');
    QuoteEngine.RATE_FIELDS.forEach(function (f) {
      var d = document.createElement('div');
      d.className = 'field';
      d.innerHTML =
        '<label>' + f.label + ' <span class="val">' + f.unit + '</span></label>' +
        '<input type="number" data-key="' + f.key + '" step="' + f.step +
        '" min="' + f.min + '" max="' + f.max + '" value="' + rates[f.key] + '">';
      grid.appendChild(d);
    });

    grid.addEventListener('input', function (e) {
      var inp = e.target.closest('input[data-key]');
      if (!inp) return;
      var k = inp.getAttribute('data-key');
      var v = parseFloat(inp.value);
      if (isFinite(v)) {
        rates[k] = v;
        QuoteEngine.saveRates(rates);
        compute();
      }
    });

    $('rateReset').addEventListener('click', function () {
      QuoteEngine.resetRates();
      rates = QuoteEngine.loadRates();
      QuoteEngine.RATE_FIELDS.forEach(function (f) {
        var inp = grid.querySelector('input[data-key="' + f.key + '"]');
        if (inp) inp.value = rates[f.key];
      });
      compute();
    });
  }

  /* ============================================================
     詢價表單
     ============================================================ */
  function initContact() {
    $('genBtn').addEventListener('click', function () {
      var name = $('cName').value.trim() || '（未填）';
      var contact = $('cContact').value.trim() || '（未填）';
      var type = $('cType').value;
      var desc = $('cDesc').value.trim() || '（未填）';

      var extra = '';
      if (state.mode === 'file' && state.hasModel) {
        extra = '\n【模型資訊】\n體積 ' + fmt2(state.volumeCm3) + ' cm³ · 表面積 ' +
                fmt2(state.areaCm2) + ' cm²';
      }

      var msg =
        '【3D 打印查詢】\n' +
        '稱呼：' + name + '\n' +
        '聯絡：' + contact + '\n' +
        '類型：' + type + '\n' +
        '需求：' + desc + extra;

      var box = $('genMsg');
      box.textContent = msg;
      box.classList.add('on');
      $('copyRow').style.display = 'flex';

      // WhatsApp 一鍵傳送（號碼未設定時退回複製）
      var wa = $('waSend');
      if (wa) {
        if (window.waLink && window.SHOP && window.SHOP.whatsapp) {
          wa.href = window.waLink(msg);
          wa.textContent = '以 WhatsApp 傳送';
          wa.setAttribute('target', '_blank');
          wa.onclick = null;
        } else {
          wa.textContent = '複製訊息（WhatsApp 未設定）';
          wa.removeAttribute('target');
          wa.href = '#';
          wa.onclick = function (e) { e.preventDefault(); $('copyBtn').click(); };
        }
      }
    });

    $('copyBtn').addEventListener('click', function () {
      var t = $('genMsg').textContent;
      var done = function () {
        $('copyBtn').textContent = '已複製 ✓';
        setTimeout(function () { $('copyBtn').textContent = '複製訊息'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(done, function () { fallbackCopy(t, done); });
      } else {
        fallbackCopy(t, done);
      }
    });
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ============================================================
     報價分享連結 — 將目前參數寫入 URL，可以 send 給人開回同一個報價
     ============================================================ */
  function quoteURL() {
    var p = new URLSearchParams();
    if (state.mode === 'manual') {
      p.set('l', $('dimL').value);
      p.set('w', $('dimW').value);
      p.set('h', $('dimH').value);
      p.set('s', $('dimS').value);
    } else if (state.hasModel) {
      p.set('vol', state.volumeCm3.toFixed(2));
      p.set('area', state.areaCm2.toFixed(2));
    }
    p.set('mat', state.material);
    p.set('inf', Math.round(state.infill * 100));
    p.set('lay', state.layer);
    p.set('qty', state.qty);
    return location.origin + location.pathname + '?' + p.toString() + '#quote';
  }

  function initShare() {
    var btn = $('shareBtn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var url = quoteURL();
      var done = function () {
        btn.textContent = '連結已複製 ✓';
        setTimeout(function () { btn.textContent = '複製報價連結'; }, 1900);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { fallbackCopy(url, done); });
      } else {
        fallbackCopy(url, done);
      }
    });
  }

  /* 由 URL 還原報價（收到分享連結時） */
  function restoreFromURL() {
    var p = new URLSearchParams(location.search);
    if (!p.toString()) return;

    if (p.has('mat')) {
      state.material = p.get('mat');
      var sel = $('material');
      if (sel) sel.value = state.material;
    }
    if (p.has('inf')) {
      state.infill = parseInt(p.get('inf'), 10) / 100;
      $('infill').value = p.get('inf');
      $('lbInfill').textContent = p.get('inf') + '%';
    }
    if (p.has('lay')) {
      state.layer = parseFloat(p.get('lay'));
      Array.prototype.forEach.call($('layerSeg').children, function (b) {
        b.classList.toggle('on', parseFloat(b.getAttribute('data-layer')) === state.layer);
      });
    }
    if (p.has('qty')) {
      state.qty = parseInt(p.get('qty'), 10);
      $('qty').value = state.qty;
      $('lbQty').textContent = state.qty + ' 件';
    }

    if (p.has('l')) {
      $('dimL').value = p.get('l');
      $('dimW').value = p.get('w');
      $('dimH').value = p.get('h');
      $('dimS').value = p.get('s');
      Array.prototype.forEach.call($('modeSeg').children, function (b) {
        b.classList.toggle('on', b.getAttribute('data-mode') === 'manual');
      });
      state.mode = 'manual';
      $('fileMode').style.display = 'none';
      $('manualMode').style.display = '';
      applyManual();
    } else if (p.has('vol')) {
      setModel(parseFloat(p.get('vol')), parseFloat(p.get('area') || 0));
    }
  }

  /* ============================================================
     初始化
     ============================================================ */
  function init() {
    // 3D 預覽容器（放在檔案資訊下方），要先於任何上傳動作建立
    var pb = document.createElement('div');
    pb.id = 'previewBox';
    pb.style.cssText = 'height:220px;margin-top:14px;border-radius:3px;' +
                       'background:#070707;display:none;overflow:hidden';
    var fi = $('fileInfo');
    fi.parentNode.insertBefore(pb, fi.nextSibling);

    buildMaterials();
    initMode();
    initUpload();
    initManual();
    initParams();
    buildRates();
    initContact();
    initShare();
    compute();
    restoreFromURL();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
