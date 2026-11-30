# -*- coding: utf-8 -*-
import re
files = ['about.html','faq.html','portfolio.html','terms.html','products.html',
         'js/content-en.js','js/experience-en.js','js/i18n.js','js/rewrite-en.js']
for p in files:
    s=open(p,encoding='utf-8').read(); orig=s
    # 價格：所有 HK$500 起 / HK$300 起 → 另行報價（保留 $50 起單）
    s=s.replace('全新設計 HK$300 起，逆向建模 HK$500 起。標示的起價並非固定收費，實際金額視乎尺寸、結構、材料及數量。',
                '帶檔代印 $50 起單；訂製同逆向另行報價，實際金額視乎尺寸、結構、材料及數量。')
    s=s.replace('逆向建模 HK$500 起，度身訂造 HK$300 起。',
                '帶檔代印 $50 起單；逆向同訂製另行報價。')
    s=s.replace('全新設計 HK$300 起，逆向建模 HK$500 起。把相片或尺寸發給我們，會給你一個實價。',
                '帶檔代印 $50 起單；訂製同逆向另行報價。把相片或尺寸發給我們，會給你一個實價。')
    s=s.replace('全新設計 HK$300 起，逆向建模 HK$500 起。',
                '帶檔代印 $50 起單，訂製／逆向另行報價。')
    s=s.replace('訂製和逆向建模則視乎尺寸、結構、材料及數量：全新設計 HK$300 起，逆向建模 HK$500 起。',
                '帶檔代印 $50 起單；訂製同逆向另行報價，視乎尺寸、結構、材料及數量。')
    s=s.replace('<td class="num">HK$300 起</td>','<td class="num">另行報價</td>')
    s=s.replace('<td class="num">HK$500 起</td>','<td class="num">另行報價</td>')
    # portfolio/about 零散剩餘
    s=s.replace('逆向建模 HK$500 起，度身訂造 HK$300 起','帶檔代印 $50 起單，逆向同訂製另行報價')
    s=s.replace('HK$500 起','另行報價').replace('HK$300 起','另行報價')

    # SEO description — 陀螺唔做 SEO 主關鍵字
    s=s.replace('香港 3D 打印訂製服務：爆旋陀螺配件改尺寸、換特殊色、刻名加 Logo，或由零設計新零件。WhatsApp 洽談，先報價後開工。',
                '香港 3D 打印訂製服務：改尺寸、換色、刻名加 Logo，或由零設計新零件。帶檔代印 $50 起單，訂製同逆向另行報價。')
    s=s.replace('香港 3D 打印配件：Beyblade X 爆旋陀螺收納盒、發射器固定器、握把、平衡軸承柱。接單生產，可自選顏色材質，最快即日發貨。',
                '香港 3D 打印服務：帶檔代印 $50 起單、訂製設計、逆向建模。自選顏色材質，接單先印，順豐寄出。')

    # EN dict 更新
    s=s.replace('"New designs start at HK$300 and reverse engineering at HK$500. The actual quote depends on dimensions, materials, quantity and design requirements; these are starting prices, not fixed fees."',
                '"File-based printing from HK$50. Custom design and reverse engineering quoted separately depending on dimensions, materials and quantity."')
    s=s.replace('"HK$300 起": "From HK$300",','"HK$300 起": "Quoted separately",')
    s=s.replace('"HK$500 起": "From HK$500",','"HK$500 起": "Quoted separately",')
    s=s.replace("'HK$10 起': 'From HK$10', 'HK$300 起': 'From HK$300',","'HK$10 起': 'From HK$10', 'HK$300 起': 'Quoted separately',")
    s=s.replace("'HK$10 起': 'From HK$10', 'HK$500 起': 'From HK$500', 'HK$300 起': 'From HK$300',","'HK$10 起': 'From HK$10', 'HK$500 起': 'Quoted separately', 'HK$300 起': 'Quoted separately',")
    s=s.replace("'全新設計 HK$300 起，逆向建模 HK$500 起。':", "'帶檔代印 $50 起單，訂製／逆向另行報價。':")

    if s!=orig:
        open(p,'w',encoding='utf-8').write(s)
        print('updated',p)
