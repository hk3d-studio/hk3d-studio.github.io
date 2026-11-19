/* ============================================================
   報價引擎 — 3D 列印代印即時估價（香港 · HKD）
   所有費率皆可調整，存在 localStorage，可從「費率設定」面板修改。
   ============================================================ */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'hk_rates_v1';

  /* 材料參數
     density       g/cm³
     pricePerGram  HK$/g（已含線材損耗）
     speedFactor   相對列印速度（PLA = 1.0，越大越快）
     kind          fdm | resin */
  var MATERIALS = {
    pla:   { name: 'PLA',        density: 1.24, pricePerGram: 0.30, speedFactor: 1.00, kind: 'fdm'   },
    petg:  { name: 'PETG',       density: 1.27, pricePerGram: 0.45, speedFactor: 0.95, kind: 'fdm'   },
    abs:   { name: 'ABS',        density: 1.04, pricePerGram: 0.38, speedFactor: 0.90, kind: 'fdm'   },
    tpu:   { name: 'TPU 軟料',   density: 1.21, pricePerGram: 0.85, speedFactor: 0.45, kind: 'fdm'   },
    resin: { name: '光固化樹脂', density: 1.10, pricePerGram: 1.10, speedFactor: 3.20, kind: 'resin' }
  };

  /* 預設費率（香港行情：代印 HK$1/g 起，小件以最低消費計） */
  var DEFAULT_RATES = {
    shellThickness: 0.12,   // cm — 外殼厚度（1.2mm，約 3 圈外壁）
    flowRate:       6.0,    // mm³/s — 有效體積流量（0.4 噴嘴 / 0.2 層高的保守值）
    refLayer:       0.2,    // mm — 層高基準值
    machineRate:    10,     // HK$/hr — 機器折舊 + 電費
    laborBase:      18,     // HK$ — 每張單的基本工時（拆支撐、後處理、包裝）
    laborPer100g:   20,     // HK$ — 每 100g 再加收的工時
    markup:         1.75,   // 利潤倍率
    minCharge:      80,     // HK$ — 單件最低消費
    failureRate:    1.08    // 失敗率補償（8%）
  };

  var RATE_FIELDS = [
    { key: 'shellThickness', label: '外殼厚度',   unit: 'cm',     step: 0.01, min: 0.04, max: 0.3  },
    { key: 'flowRate',       label: '體積流量',   unit: 'mm³/s',  step: 0.5,  min: 1,    max: 20   },
    { key: 'machineRate',    label: '機器費率',   unit: 'HK$/hr', step: 5,    min: 0,    max: 200  },
    { key: 'laborBase',      label: '基本工時',   unit: 'HK$',    step: 10,   min: 0,    max: 500  },
    { key: 'laborPer100g',   label: '每100g工時', unit: 'HK$',    step: 5,    min: 0,    max: 300  },
    { key: 'markup',         label: '利潤倍率',   unit: '×',      step: 0.1,  min: 1,    max: 5    },
    { key: 'minCharge',      label: '最低消費',   unit: 'HK$',    step: 10,   min: 0,    max: 2000 },
    { key: 'failureRate',    label: '失敗率補償', unit: '×',      step: 0.01, min: 1,    max: 1.5  }
  ];

  function loadRates() {
    var r = {};
    for (var k in DEFAULT_RATES) r[k] = DEFAULT_RATES[k];
    try {
      var saved = JSON.parse(global.localStorage.getItem(STORAGE_KEY) || '{}');
      for (var k2 in saved) {
        if (typeof r[k2] === 'number' && isFinite(saved[k2])) r[k2] = saved[k2];
      }
    } catch (e) { /* 忽略 */ }
    return r;
  }

  function saveRates(rates) {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(rates)); } catch (e) {}
  }

  function resetRates() {
    try { global.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  /* 從長寬高粗估體積與表面積（客戶手上沒檔案時用） */
  function estimateFromBox(l, w, h, solidity) {
    // l, w, h 單位 cm；solidity = 相對於實心長方體的體積占比
    var s = solidity == null ? 0.35 : solidity;
    var vol = l * w * h * s;
    var area = 2 * (l * w + l * h + w * h) * 0.75;
    return { volumeCm3: vol, areaCm2: area };
  }

  /* 主計算 */
  function estimate(input) {
    var m    = MATERIALS[input.material] || MATERIALS.pla;
    var R    = input.rates || loadRates();
    var qty  = Math.max(1, Math.round(input.qty || 1));
    var vol  = Math.max(0, input.volumeCm3 || 0);
    var area = Math.max(0, input.areaCm2 || 0);
    var infill = input.infill == null ? 0.20 : input.infill;
    var layer  = input.layerHeight || 0.2;

    // 1. 材料體積 = 外殼 + 內部 × 填充率
    var shellVol = Math.min(area * R.shellThickness, vol);
    var coreVol  = Math.max(vol - shellVol, 0);
    var usedVol  = shellVol + coreVol * infill;

    // 2. 重量
    var weightG = usedVol * m.density * R.failureRate;

    // 3. 列印時間
    var layerFactor = R.refLayer / layer;
    var timeHr = (usedVol * 1000) / R.flowRate / 3600 * layerFactor / m.speedFactor;

    // 4. 成本拆解
    var matCost     = weightG * m.pricePerGram;
    var machineCost = timeHr * R.machineRate;
    var laborCost   = R.laborBase + (weightG / 100) * R.laborPer100g;
    var cost        = matCost + machineCost + laborCost;

    // 5. 單件售價（含最低消費）
    var unitRaw = cost * R.markup;
    var unit    = Math.max(unitRaw, R.minCharge);
    var floorApplied = unitRaw < R.minCharge;

    // 6. 數量折扣
    var disc = qty >= 10 ? 0.82 : qty >= 5 ? 0.88 : qty >= 3 ? 0.94 : 1;
    var unitFinal = unit * disc;
    var total     = unitFinal * qty;

    return {
      material: m,
      qty: qty,
      weightG: weightG,
      timeHr: timeHr,
      usedVol: usedVol,
      volumeCm3: vol,
      areaCm2: area,
      breakdown: {
        material: matCost,
        machine:  machineCost,
        labor:    laborCost,
        cost:     cost
      },
      unit: unit,
      unitFinal: unitFinal,
      discount: disc,
      total: total,
      floorApplied: floorApplied,
      marginPct: total > 0 ? ((total - cost * qty) / total) * 100 : 0
    };
  }

  global.QuoteEngine = {
    MATERIALS: MATERIALS,
    DEFAULT_RATES: DEFAULT_RATES,
    RATE_FIELDS: RATE_FIELDS,
    loadRates: loadRates,
    saveRates: saveRates,
    resetRates: resetRates,
    estimateFromBox: estimateFromBox,
    estimate: estimate
  };
})(window);
