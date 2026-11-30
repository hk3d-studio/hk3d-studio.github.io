# -*- coding: utf-8 -*-
import re, json

# ============ index.html ============
p='index.html'; s=open(p,encoding='utf-8').read(); orig=s

# SEO descriptions — 刪陀螺，改帶檔代印/訂製/逆向
new_desc = '香港本地 3D 打印服務：帶檔代印、訂製設計、逆向建模。$50 起單，自選顏色材質，全數付款後開工，順豐寄出。高性能材料碳纖／玻纖可選。'
s = re.sub(r'(<meta name="description" content=")[^"]*(")', lambda m:m.group(1)+new_desc+m.group(2), s)
s = re.sub(r'(<meta property="og:description" content=")[^"]*(")', lambda m:m.group(1)+new_desc+m.group(2), s)
s = re.sub(r'("description": ")[^"]*("(,\s*"areaServed")?)', lambda m:m.group(1)+'香港 3D 打印服務：帶檔代印、訂製設計、逆向建模。$50 起單，自選顏色材質，順豐寄出。'+m.group(2), s, count=1)

# makesOffer — 改為描述性，去掉 price 300/500
s = re.sub(
    r'"makesOffer": \[.*?\]\s*,',
    '"makesOffer": [\n'
    '    {\n'
    '      "@type": "Offer",\n'
    '      "name": "帶檔代印（STL / 3MF）",\n'
    '      "priceCurrency": "HKD",\n'
    '      "description": "$50 起單，按尺寸、材料與數量報價"\n'
    '    },\n'
    '    {\n'
    '      "@type": "Offer",\n'
    '      "name": "訂製設計 / 逆向建模",\n'
    '      "priceCurrency": "HKD",\n'
    '      "description": "另行報價，視乎尺寸、結構與數量"\n'
    '    }\n'
    '  ],\n',
    s, flags=re.S)

# H1 + eyebrow + lead
s = s.replace(
  '<h1>爆旋陀螺配件<br><span class="hl">接單生產</span></h1>\n      <p class="lead">收納盒、發射器固定器、手把及改裝零件，全部自家生產。收到訂單才開始印，顏色與材質由你決定，香港順豐寄出。</p>',
  '<h1>有檔就直接印<br><span class="hl">無檔都幫你做</span></h1>\n      <p class="lead">帶檔代印 $50 起單；要改尺寸、刻名或整返壞件都做得。全部接單先印，自選顏色材質，做好順豐寄出。</p>')
s = s.replace('<div class="eyebrow"><span class="dot"></span>香港3D打印服務 · 接單生產</div>',
              '<div class="eyebrow"><span class="dot"></span>香港3D打印 · 帶檔代印 · 訂製 · 逆向建模</div>')

# hero actions
s = s.replace('<a href="products.html" class="btn btn-primary">瀏覽產品</a>',
              '<a href="services.html" class="btn btn-primary">服務同報價</a>')

# hero-specs: 款式/售價/訂製 → 帶檔代印/訂製/逆向
s = re.sub(
  r'<dl class="hero-specs">.*?</dl>',
  '<dl class="hero-specs">\n'
  '        <div><dt>帶檔代印</dt><dd>$50 起單</dd></div>\n'
  '        <div><dt>訂製設計</dt><dd>另行報價</dd></div>\n'
  '        <div><dt>逆向建模</dt><dd>另行報價</dd></div>\n'
  '      </dl>', s, flags=re.S)

# hero 主視覺 alt — 唔好再用陀螺做 SEO 主關鍵字
s = s.replace('alt="3D 打印爆旋陀螺發射器"','alt="3D 打印成品 · 接單生產"')
s = s.replace('alt="爆旋陀螺同發射器收納盒"','alt="自選顏色 3D 打印件"')
s = s.replace('alt="爆旋陀螺 3 格層收納盒"','alt="3D 打印客製零件"')

# visual-cap
s = s.replace('<span class="mono">18 款可選</span>','<span class="mono">帶檔即印</span>')
s = s.replace('<span class="mono dim">自選顏色 · 最快即日發貨</span>','<span class="mono dim">自選顏色 · 順豐寄出</span>')

# print-stage copy — 去掉「配件」主視覺
s = s.replace('<h2>一層一層，<br>印出你要的配件。</h2><p>畫面為打印過程示意。實際成品以你確認的款式、顏色及材質為準。</p>',
              '<h2>一層一層，<br>印出你要的嘢。</h2><p>畫面為打印過程示意。實際成品以你確認的設計、顏色及材質為準。</p>')

# marquee
s = s.replace('<span>18 款配件</span><span class="sep">/</span><span>自選顏色與材質</span><span class="sep">/</span><span>全數付款後製作</span><span class="sep">/</span><span>順豐寄出</span>',
              '<span>帶檔代印 $50 起單</span><span class="sep">/</span><span>訂製 · 逆向另行報價</span><span class="sep">/</span><span>高性能碳纖／玻纖可選</span><span class="sep">/</span><span>全數付款後開工 · 順豐寄出</span>')

# 產品目錄 section 標題 — 保留分類但唔做主視覺
s = s.replace('<h2>產品目錄</h2>\n      <p>18 款現成款式，涵蓋收納盒、發射器配件及改裝零件。選好款式再挑顏色和材質，我們收到訂單後開始印。</p>',
              '<h2>現成款式</h2>\n      <p>以下係現有款式例子，全部接單後印，可自選顏色材質。如果想改尺寸、刻名或者由零設計，直接 WhatsApp 講就得。</p>')
s = s.replace('<a href="products.html" class="btn btn-sm" style="margin-top:18px">查看全部 18 款產品 →</a>',
              '<a href="products.html" class="btn btn-sm" style="margin-top:18px">查看現有款式 →</a>')

open(p,'w',encoding='utf-8').write(s)
print('index.html:', 'changed' if s!=orig else 'NO CHANGE')

# 驗證 JSON-LD 有效
m=re.search(r'<script type="application/ld\+json">(.*?)</script>', open(p,encoding='utf-8').read(), re.S)
json.loads(m.group(1)); print('index JSON-LD: valid')
