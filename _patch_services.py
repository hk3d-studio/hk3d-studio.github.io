# -*- coding: utf-8 -*-
import re
p='services.html'; s=open(p,encoding='utf-8').read(); orig=s

# SEO description 加 $50 起單
s = s.replace('香港 3D 打印服務：零件逆向建模、客製設計、代印服務。材料比較、列印公差、交期與價格一次看清楚。',
              '香港 3D 打印服務：帶檔代印 $50 起單、訂製設計、逆向建模，均另行報價。基本材料與高性能碳纖／玻纖、交期與做法一次看清楚。')

# 開頭段落
s = s.replace('<p>三項服務：逆向建模、客製設計、代印。訂製類 HK$300 起，逆向建模 HK$500 起，實際價錢視乎尺寸、結構和數量。</p>',
              '<p>帶檔代印 $50 起單；訂製同逆向要睇過尺寸、結構同數量先報價。自選顏色材質，全部接單先印，做好順豐寄出。</p>')

# 卡片價格：HK$500 起 / HK$300 起 → 另行報價
s = s.replace('<div class="sg"><div class="k">價錢</div><div class="v">HK$500 起</div><div class="d">按需求報價</div></div>',
              '<div class="sg"><div class="k">價錢</div><div class="v">另行報價</div><div class="d">視乎尺寸、結構與數量</div></div>')
s = s.replace('<div class="sg"><div class="k">價錢</div><div class="v">HK$300 起</div><div class="d">按需求報價</div></div>',
              '<div class="sg"><div class="k">價錢</div><div class="v">另行報價</div><div class="d">視乎改動幅度與尺寸</div></div>')

# 逆向 / 訂製 sec-head p 補做法
s = s.replace('<p>把零件相片、尺寸和用途給我們，先評估能不能重建。需要看實物的話，我們再約交收方式。</p>',
              '<p>把零件相片、尺寸同用途畀我哋，先睇下能唔能重建。要睇實物的話再約交收。報價確認後付全數先開工。</p>')
s = s.replace('<p>現成款式不合用？可以改尺寸、加刻字，或者由零開始設計。我們先評估可行性，再報價。</p>',
              '<p>現成款唔啻用？可以改尺寸、加刻字，或者由零設計。我哋先睇下得唔得，再報價；設計圖確認後先開印。</p>')

# 代印卡片：$50 起單 + 基本色唔加錢
s = s.replace('<div class="sg"><div class="k">價錢</div><div class="v">按件報價</div><div class="d">視乎尺寸、材料與數量</div></div>',
              '<div class="sg"><div class="k">價錢</div><div class="v">$50 起單</div><div class="d">按尺寸、材料與數量計</div></div>')
s = s.replace('<div class="sg"><div class="k">材料</div><div class="v">四種可選</div><div class="d">PLA / PETG / ABS / TPU</div></div>',
              '<div class="sg"><div class="k">材料</div><div class="v">基本四種</div><div class="d">PLA / PETG / ABS / TPU · 基本色唔加錢</div></div>')

# 材料段：加高性能材料表（放喺 prose 之後）
high_perf = '''
    <div class="prose" style="margin-top:26px">
      <h3>高性能材料（只有黑色）</h3>
      <p>如果想要更耐磨、耐熱或者防曬，可以揀高性能材料。注意：高性能材料目前只有黑色。</p>
      <div class="tbl-wrap" style="margin-top:14px"><table class="tbl">
        <thead><tr><th>材料</th><th>特性</th><th>加價</th></tr></thead>
        <tbody>
          <tr><td>碳纖 PLA</td><td>夠用、入門高性能</td><td class="num">+30%</td></tr>
          <tr><td>碳纖 PETG</td><td>耐高溫</td><td class="num">+38%</td></tr>
          <tr><td>玻璃纖維 ASA</td><td>防紫外線 + 更耐高溫</td><td class="num">+60%</td></tr>
          <tr><td>碳纖 + 玻纖 PETG</td><td>耐高溫（雙纖維）</td><td class="num">+80%</td></tr>
        </tbody>
      </table></div>
      <p>加價係喺基本價上面計。唔確定邊款啱用，WhatsApp 講下用途我哋幫你揀。</p>
    </div>
'''
anchor = '<div style="margin-top:26px;display:flex;gap:12px;flex-wrap:wrap">\n      <a href="contact.html" class="btn btn-primary">WhatsApp 查詢</a>\n      <a href="products.html" class="btn">瀏覽產品</a>'
s = s.replace(anchor, high_perf + '\n' + anchor, 1)

# 做法補充：改服務流程 step 2 + 加 callout
s = s.replace('<div class="step-b"><h3>確認報價與付款</h3><p>報價確認後付全數，我們就開始排製作。</p></div>',
              '<div class="step-b"><h3>確認報價與付款</h3><p>全部訂單都要全數付款後先開工。確認報價同付款資料，核對清楚先付款。</p></div>')
s = s.replace('<div class="step-b"><h3>完成後寄出</h3><p>完成後以順豐寄出，運費和預計到貨時間會預先告訴你。</p></div>',
              '<div class="step-b"><h3>完成後寄出</h3><p>順豐寄出，住宅、公司、順豐站或智能櫃都得。運費同預計到貨時間會預先講清楚。</p></div>')
s = s.replace('<div class="callout warn">有機會當天寄出，但要視乎訂單排期。「當天發貨」不等於當天送到。</div>',
              '<div class="callout">全部接單先印，無庫存。基本色唔加錢；急件記得預先講所需日期。有機會當天寄出，但要視乎排期，「當天發貨」唔等於當天送到。</div>')

open(p,'w',encoding='utf-8').write(s)
print('services.html:', 'changed' if s!=orig else 'NO CHANGE')
