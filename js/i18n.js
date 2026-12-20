/* ============================================================
   三語支援 — 繁體中文（原文） / 简体中文 / English
   繁體係 HTML 原文；簡體用字符映射轉換；英文用字典查表。
   語言選擇存喺 localStorage，全站共用。
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'pf_lang';
  var cur = 'zh-HK';
  var ready = false;   // init 完成前，refresh() 唔應該覆寫語言

  /* ================= 繁 → 簡 字符映射 ================= */
  var T2S = {
    '這':'这','個':'个','們':'们','來':'来','時':'时','間':'间','對':'对','開':'开','關':'关',
    '產':'产','業':'业','務':'务','價':'价','錢':'钱','買':'买','賣':'卖','貨':'货','訂':'订',
    '單':'单','數':'数','質':'质','選':'选','擇':'择','顏':'颜','發':'发','運':'运','費':'费',
    '順':'顺','豐':'丰','遞':'递','郵':'邮','轉':'转','帳':'帐','銀':'银','機':'机','電':'电',
    '腦':'脑','網':'网','頁':'页','圖':'图','檔':'档','設':'设','計':'计','製':'制','層':'层',
    '紋':'纹','強':'强','溫':'温','熱':'热','軟':'软','彈':'弹','軸':'轴','齒':'齿','輪':'轮',
    '壓':'压','徑':'径','鍵':'键','殼':'壳','構':'构','掛':'挂','夾':'夹','納':'纳','倉':'仓',
    '華':'华','標':'标','準':'准','錦':'锦','賽':'赛','終':'终','極':'极','衡':'衡','長':'长',
    '帶':'带','雙':'双','繩':'绳','與':'与','還':'还','會':'会','給':'给','讓':'让','從':'从',
    '為':'为','並':'并','則':'则','沒':'没','無':'无','別':'别','誰':'谁','麼':'么','樣':'样',
    '幾':'几','寬':'宽','闊':'阔','輕':'轻','舊':'旧','結':'结','過':'过','後':'后','內':'内',
    '東':'东','裡':'里','邊':'边','際':'际','點':'点','鐘':'钟','體':'体','務':'务','類':'类',
    '將':'将','專':'专','稱':'称','種':'种','關':'关','於':'于','將':'将','實':'实','現':'现',
    '場':'场','帶':'带','價':'价','值':'值','確':'确','認':'认','讀':'读','寫':'写','說':'说',
    '語':'语','詢':'询','問':'问','答':'答','題':'题','資':'资','料':'料','訊':'讯','息':'息',
    '處':'处','理':'理','應':'应','該':'该','麼':'么','樣':'样','顏':'颜','夠':'够','夠':'够',
    '準':'准','確':'确','誤':'误','差':'差','驗':'验','證':'证','檢':'检','查':'查','測':'测',
    '試':'试','結':'结','果':'果','報':'报','價':'价','優':'优','惠':'惠','折':'折','扣':'扣',
    '免':'免','費':'费','付':'付','款':'款','收':'收','取':'取','送':'送','達':'达','寄':'寄',
    '出':'出','入':'入','轉':'转','數':'数','快':'快','帳':'帐','戶':'户','號':'号','碼':'码',
    '聯':'联','絡':'络','話':'话','電':'电','郵':'邮','址':'址','業':'业','餘':'余','額':'额',
    '訂':'订','金':'金','尾':'尾','數':'数','發':'发','票':'票','據':'据','單':'单','號':'号',
    '樣':'样','品':'品','版':'版','本':'本','號':'号','車':'车','間':'间','隔':'隔','層':'层',
    '級':'级','別':'别','類':'类','型':'型','規':'规','格':'格','標':'标','準':'准','配':'配',
    '件':'件','組':'组','裝':'装','拆':'拆','卸':'卸','安':'安','固':'固','定':'定','鬆':'松',
    '緊':'紧','開':'开','閉':'闭','鎖':'锁','扣':'扣','夾':'夹','鉗':'钳','鑽':'钻','銑':'铣',
    '車':'车','磨':'磨','拋':'抛','光':'光','噴':'喷','塗':'涂','鍍':'镀','染':'染','色':'色',
    '顏':'颜','料':'料','材':'材','質':'质','密':'密','度':'度','硬':'硬','韌':'韧','脆':'脆',
    '彈':'弹','性':'性','塑':'塑','膠':'胶','樹':'树','脂':'脂','金':'金','屬':'属','鋼':'钢',
    '鐵':'铁','鋁':'铝','銅':'铜','合':'合','金':'金','純':'纯','混':'混','雜':'杂','雜':'杂',
    '溫':'温','度':'度','濕':'湿','乾':'干','燥':'燥','冷':'冷','卻':'却','散':'散','隔':'隔',
    '絕':'绝','導':'导','阻':'阻','抗':'抗','壓':'压','力':'力','拉':'拉','伸':'伸','彎':'弯',
    '曲':'曲','扭':'扭','剪':'剪','衝':'冲','擊':'击','震':'震','動':'动','噪':'噪','音':'音',
    '頻':'频','率':'率','速':'速','度':'度','轉':'转','矩':'矩','功':'功','效':'效','能':'能',
    '源':'源','耗':'耗','損':'损','壞':'坏','修':'修','復':'复','換':'换','替':'替','代':'代',
    '舊':'旧','新':'新','廢':'废','棄':'弃','回':'回','收':'收','環':'环','保':'保','永':'永',
    '續':'续','發':'发','展':'展','創':'创','新':'新','設':'设','計':'计','藝':'艺','術':'术',
    '風':'风','格':'格','美':'美','觀':'观','實':'实','用':'用','便':'便','利':'利','簡':'简',
    '單':'单','複':'复','雜':'杂','容':'容','易':'易','困':'困','難':'难','問':'问','題':'题',
    '解':'解','決':'决','方':'方','案':'案','法':'法','步':'步','驟':'骤','流':'流','程':'程',
    '過':'过','程':'程','階':'阶','段':'段','開':'开','始':'始','完':'完','成':'成','結':'结',
    '束':'束','繼':'继','續':'续','暫':'暂','停':'停','恢':'恢','復':'复','重':'重','新':'新',
    '再':'再','次':'次','首':'首','先':'先','然':'然','後':'后','最':'最','終':'终','結':'结',
    '果':'果','總':'总','共':'共','計':'计','平':'平','均':'均','標':'标','準':'准','差':'差',
    '誤':'误','範':'范','圍':'围','區':'区','間':'间','限':'限','制':'制','條':'条','件':'件',
    '要':'要','求':'求','需':'需','求':'求','供':'供','應':'应','商':'商','客':'客','戶':'户',
    '訂':'订','單':'单','編':'编','號':'号','日':'日','期':'期','時':'时','間':'间','地':'地',
    '點':'点','址':'址','路':'路','線':'线','區':'区','域':'域','範':'范','疇':'畴','領':'领',
    '域':'域','專':'专','業':'业','技':'技','術':'术','知':'知','識':'识','經':'经','驗':'验',
    '能':'能','力':'力','優':'优','勢':'势','特':'特','色':'色','賣':'卖','點':'点','價':'价',
    '值':'值','品':'品','牌':'牌','形':'形','象':'象','市':'市','場':'场','營':'营','銷':'销',
    '推':'推','廣':'广','宣':'宣','傳':'传','廣':'广','告':'告','客':'客','服':'服','售':'售',
    '後':'后','保':'保','養':'养','維':'维','護':'护','支':'支','援':'援','幫':'帮','助':'助',
    '協':'协','調':'调','溝':'沟','通':'通','確':'确','認':'认','回':'回','覆':'复','覆':'复',
    '覆':'复','答':'答','覆':'复','覆':'复','詢':'询','問':'问','查':'查','詢':'询','資':'资',
    '訊':'讯','通':'通','知':'知','提':'提','醒':'醒','建':'建','議':'议','意':'意','見':'见',
    '評':'评','價':'价','反':'反','饋':'馈','滿':'满','意':'意','度':'度','質':'质','量':'量',
    '水':'水','平':'平','標':'标','準':'准','要':'要','求':'求','合':'合','格':'格','檢':'检',
    '驗':'验','測':'测','試':'试','報':'报','告':'告','記':'记','錄':'录','檔':'档','案':'案',
    '文':'文','件':'件','夾':'夹','頁':'页','面':'面','欄':'栏','目':'目','選':'选','項':'项',
    '單':'单','據':'据','表':'表','格':'格','清':'清','單':'单','發':'发','票':'票','收':'收',
    '據':'据','證':'证','明':'明','授':'授','權':'权','許':'许','可':'可','同':'同','意':'意',
    '條':'条','款':'款','細':'细','則':'则','規':'规','定':'定','政':'政','策':'策','法':'法',
    '律':'律','責':'责','任':'任','免':'免','賠':'赔','償':'偿','保':'保','證':'证','聲':'声',
    '明':'明','通':'通','知':'知','變':'变','更':'更','修':'修','訂':'订','版':'版','次':'次',
    '覽':'览','顧':'顾','滿':'满','館':'馆','號':'号','稱':'称','統':'统','維':'维','護':'护',
    '運':'运','輸':'输','遞':'递','適':'适','確':'确','認':'认','審':'审','閱':'阅','瀏':'浏',
    '業':'业','餘':'余','術':'术','語':'语','訊':'讯','資':'资','費':'费','賠':'赔','償':'偿',
    '賺':'赚','購':'购','財':'财','貨':'货','貴':'贵','買':'买','賣':'卖','販':'贩','贈':'赠',
    '積':'积','總':'总','結':'结','統':'统','給':'给','級':'级','純':'纯','紙':'纸','細':'细',
    '終':'终','組':'组','經':'经','線':'线','編':'编','緩':'缓','練':'练','縣':'县','罷':'罢',
    '義':'义','習':'习','翻':'翻','職':'职','聽':'听','腦':'脑','臨':'临','舉':'举','舊':'旧',
    '華':'华','萬':'万','葉':'叶','蓋':'盖','藍':'蓝','處':'处','號':'号','蟲':'虫','術':'术',
    '裝':'装','複':'复','覺':'觉','計':'计','訂':'订','討':'讨','訓':'训','記':'记','訪':'访',
    '設':'设','許':'许','訴':'诉','診':'诊','註':'注','評':'评','詞':'词','試':'试','詩':'诗',
    '詳':'详','認':'认','誌':'志','說':'说','課':'课','調':'调','談':'谈','請':'请','論':'论',
    '講':'讲','謝':'谢','識':'识','議':'议','護':'护','讀':'读','變':'变','讓':'让','讚':'赞',
    '費':'费','資':'资','購':'购','贈':'赠','趕':'赶','趟':'趟','車':'车','軍':'军','軟':'软',
    '輪':'轮','輸':'输','轉':'转','辦':'办','農':'农','邊':'边','選':'选','遺':'遗','鄰':'邻',
    '釋':'释','鐘':'钟','鑰':'钥','開':'开','關':'关','門':'门','閉':'闭','問':'问','間':'间',
    '聞':'闻','閒':'闲','關':'关','陽':'阳','隊':'队','階':'阶','隨':'随','難':'难','雲':'云',
    '電':'电','需':'需','靜':'静','頁':'页','頂':'顶','項':'项','順':'顺','須':'须','預':'预',
    '領':'领','頭':'头','題':'题','顏':'颜','願':'愿','類':'类','風':'风','飛':'飞','飯':'饭',
    '馬':'马','驗':'验','體':'体','髮':'发','鬥':'斗','魚':'鱼','鳥':'鸟','麗':'丽','麥':'麦'
  };

  /* ================= 繁 → EN 字典 ================= */
  var EN = {
    /* 品牌 */
    '香港 3D 打印工作室': 'Hong Kong 3D Print Studio',
    'HONG KONG 3D PRINT STUDIO': 'HONG KONG 3D PRINT STUDIO',

    /* 導覽 */
    '首頁': 'Home', '產品': 'Products', '服務': 'Services', '訂製': 'Custom',
    '常見問題': 'FAQ', '關於': 'About', '聯絡': 'Contact',
    'WhatsApp 查詢': 'WhatsApp Us',

    /* Hero */
    '香港本地 · 3D 打印 · 接單生產': 'Hong Kong · 3D Printing · Made to Order',
    '爆旋陀螺配件': 'Beyblade Parts',
    '接單生產': 'Made to Order',
    '自選顏色': 'Custom Colours',
    '收納盒、發射器固定器、握把及改裝零件，全部由我們自行生產。': 'Storage cases, launcher holders, grips and mod parts — all made in-house.',
    '全部接單後生產，顏色及材質可自選，最快即日發貨，順豐寄出。如需修改尺寸或刻名，歡迎查詢。': 'All items are made to order with your choice of colour and material. Same-day dispatch available. Shipped via SF Express.',
    '瀏覽產品': 'Browse Products',
    '款式': 'Styles', '售價': 'From', '訂製': 'Custom',
    '18 款可選': '18 Styles',
    '自選顏色 · 最快即日發貨': 'Custom Colour · Same-day Dispatch',

    /* 跑馬燈 */
    '接單生產': 'Made to Order', '訂製改件': 'Custom Mods', '特別色': 'Custom Colour',
    '刻名': 'Engraving',

    /* 產品區 */
    '產品目錄': 'Product Catalogue',
    '全部接單後生產，可自選顏色及材質，最快即日發貨。主要為 Beyblade X 爆旋陀螺的收納盒及發射器配件。': 'All made to order with your choice of colour and material. Same-day dispatch. Mainly Beyblade X storage cases and launcher accessories.',
    '查看全部 18 款產品 →': 'View all 18 products →',

    /* 服務區 */
    '服務項目': 'Services',
    '由零件損壞到重新製作、完成列印，整個流程由我們處理。': 'From damaged part to re-manufactured and printed — we handle the whole process.',
    '查看服務詳情、材料及價格 →': 'View service details, materials and pricing →',
    '逆向建模': 'Reverse Engineering',
    '零件損壞、停產或原廠不再供應。提供實物或清晰照片及尺寸，我們為你重建可列印的模型。': 'Damaged, discontinued or unavailable parts. Send us the physical item or clear photos with dimensions, and we will rebuild a printable model.',
    '齒輪、卡扣、外殼、機構件': 'Gears, clips, housings, mechanism parts',
    '可從照片反推模數及齒數': 'Module and tooth count can be derived from photos',
    '交付 STL / STEP 檔案': 'Delivered as STL / STEP files',
    '客製設計': 'Custom Design',
    '需要將零件 A 安裝到設備 B，或需要中間轉接座。提供兩邊尺寸或型號，我們為你度身設計。': 'Need to mount part A onto device B, or need an adapter. Provide both sets of dimensions or model numbers and we will design it.',
    '轉接座、支架、卡扣': 'Adapters, brackets, clips',
    '齒輪配對及中心距計算': 'Gear pairing and centre distance calculation',
    '3D 圖預覽確認後才列印': 'Printed only after 3D preview confirmation',
    '代印服務': 'Printing Service',
    '已有現成 STL 檔案，我們為你列印。提供 PLA / PETG / ABS / TPU，可選精細或快速。': 'Already have an STL file? We will print it. PLA / PETG / ABS / TPU available, fine or fast settings.',
    'WhatsApp 查詢報價': 'WhatsApp for a Quote',
    '批量訂單可享折扣': 'Bulk order discounts',
    '可代為拆除支撐及後處理': 'Support removal and post-processing available',

    /* 聯絡區 */
    '聯絡我們': 'Contact Us',
    '填寫以下資料，系統會為你整理成查詢訊息。複製後以 WhatsApp 發送即可。': 'Fill in the form and we will compile it into an enquiry message. Copy and send via WhatsApp.',
    '稱呼': 'Name', '聯絡方式': 'Contact', '服務類型': 'Service Type',
    '需求說明': 'Details', '產生查詢訊息': 'Generate Enquiry',
    '購買產品（想訂購現有款式）': 'Buy a Product (order an existing item)',
    '逆向建模（有實物或照片）': 'Reverse Engineering (physical item or photos)',
    '客製設計（需要新零件）': 'Custom Design (need a new part)',
    '代印服務（已有 STL 檔案）': 'Printing Service (I have an STL file)',
    '其他 / 未確定': 'Other / Not sure yet',
    '幾時要': 'Timeline', '不趕急': 'Not urgent', '一星期內': 'Within a week',
    '急件，請盡快': 'Urgent — as soon as possible',
    '用 WhatsApp 傳送': 'Send via WhatsApp',
    '以 WhatsApp 傳送': 'Send via WhatsApp', '複製訊息': 'Copy Message',
    '直接聯絡': 'Direct Contact', '回覆時間': 'Response Time',
    '通常 24 小時內回覆，急件請先告知': 'Usually within 24 hours. Please state if urgent.',
    '全數付款後才開始製作': 'Production starts after full payment',
    '付款': 'Payment',
    '+852 5104 8767': '+852 5104 8767',
    '所有訂單均需全數付款後才開始製作。': 'All orders require full payment before production begins.',
    '需要先付款嗎？': 'Do I need to pay first?',
    '全數付款': 'Full Payment',
    '全數付款後開工': 'Starts after full payment',
    '付款：': 'Payment:',

    /* 產品彈窗 */
    '數量': 'Quantity', '合計': 'Total', '顏色': 'Colour', '材質': 'Material',
    '請選擇（或於 WhatsApp 說明）': 'Select (or specify on WhatsApp)',
    '請選擇（預設 PLA）': 'Select (default PLA)',
    'PLA（最便宜、易印）': 'PLA (cheapest, easiest)',
    'PETG（韌、防水）': 'PETG (tough, water-resistant)',
    'ABS（耐熱）': 'ABS (heat-resistant)',
    'TPU（軟、避震）': 'TPU (flexible, shock-absorbing)',
    '以 WhatsApp 訂購': 'Order via WhatsApp',
    '複製訂單訊息': 'Copy Order Message',
    '所有商品均為接單後生產，顏色及材質可自選，最快即日發貨，順豐寄出。點擊 WhatsApp 會自動帶入商品名稱、數量、顏色及材質。': 'All items are made to order. Choose your colour and material. Same-day dispatch, shipped via SF Express. WhatsApp will be pre-filled with item, quantity, colour and material.',
    '複製訂單訊息（WhatsApp 未設定）': 'Copy Order Message (WhatsApp not set)',
    '已複製 ✓': 'Copied ✓',
    '減': 'Decrease', '加': 'Increase', '關閉': 'Close',

    /* 分類 */
    '收納盒': 'Storage Cases', '發射器配件': 'Launcher Accessories', '零件改裝': 'Mod Parts',
    '全部': 'All',

    /* 頁尾 */
    '香港本地 3D 打印及逆向建模服務。專營停產零件重建、客製設計及 3D 打印配件。': 'Hong Kong 3D printing and reverse engineering. Specialising in discontinued part remanufacturing, custom design and 3D printed accessories.',
    '網站': 'Site', '服務時間': 'Hours',
    '條款及細則': 'Terms & Conditions', '私隱政策': 'Privacy Policy',
    '3D 打印及逆向建模服務': '3D Printing & Reverse Engineering',

    /* 通用 */
    '載入中…': 'Loading…', '現貨': 'In Stock', '接單生產': 'Made to Order',
    '最快即日發貨': 'Same-day Dispatch',
    '順豐速運': 'SF Express',
    '免費': 'Free', '免費報價': 'Free Quote',
    '18 款': '18 styles', '18 件': '18 items', '18 款可選': '18 styles',
    'HK$10 起': 'From HK$10', '另行報價': 'Quoted separately',
    '18 款現貨': '18 styles',
    '全部 18': 'All 18',
    '需求說明，可以 提供相片、提供尺寸、提供 STL。這步免費，不合做我都會直接講。': 'Provide photos, dimensions or STL. This step is free — if it is not something we can do, we will say so directly.',

    /* 商品名稱 */
    'Beyblade 爆旋陀螺平衡軸承固定柱': 'Beyblade Balance Bearing Post',
    'Beyblade 戰鬥爆旋陀螺 3 格層收納盒': 'Beyblade 3-Tier Battle Storage Case',
    'Beyblade 3 個爆旋陀螺 + 2 發射器收納盒連配件': 'Beyblade Case for 3 Tops + 2 Launchers',
    'Beyblade X 爆旋陀螺發射器手把': 'Beyblade X Launcher Grip',
    'Beyblade 爆旋陀螺發射器一套（不帶手把）': 'Beyblade Launcher Set (no grip)',
    'Beyblade X 爆旋陀螺拉帶雙發射器固定器連雙發手把': 'Beyblade X Dual Ripcord Launcher Holder + Grips',
    'Beyblade X 爆旋陀螺三發射器固定器連三發手把': 'Beyblade X Triple Launcher Holder + Grips',
    'Beyblade X 爆旋陀螺雙發射器固定器連雙發手把': 'Beyblade X Dual Launcher Holder + Grips',
    'Beyblade X 爆旋陀螺終極錦標賽收納盒（送雙軸承平衡器）': 'Beyblade X Ultimate Tournament Case (free balance weights)',
    'Beyblade X 爆旋陀螺多層豪華版收納盒': 'Beyblade X Multi-Layer Deluxe Case',
    'Beyblade X 爆旋陀螺雙發射器固定器連雙發手把（版 2）': 'Beyblade X Dual Launcher Holder + Grips (v2)',
    'Beyblade X 爆旋陀螺三發射器固定器連三發手把（版 2）': 'Beyblade X Triple Launcher Holder + Grips (v2)',
    'Beyblade X 爆旋陀螺多倉收納盒': 'Beyblade X Multi-Compartment Case',
    '行星齒輪爆旋陀螺發射器': 'Planetary Gear Launcher',
    'Beyblade X 爆旋陀螺拉帶雙發射器固定器連雙發手把（版 2）': 'Beyblade X Dual Ripcord Holder + Grips (v2)',
    'Beyblade X 爆旋陀螺發射器連拉繩（不帶手把）': 'Beyblade X Launcher with Ripcord (no grip)',
    'Beyblade X 高球型尖端加長軸心': 'Beyblade X High-Ball Tip Extended Shaft',
    'Beyblade X 收藏盒': 'Beyblade X Collector Case',

    /* 商品描述 */
    '平衡軸承固定柱，用於固定陀螺軸心的軸承，減少晃動並提升穩定性。': 'Balance bearing post — secures the bearing in the top shaft, reducing wobble and improving stability.',
    '三層格設計，分層收納，避免陀螺互相碰撞。': 'Three-tier design keeps tops separated and protected from collision.',
    '可同時收納 3 個陀螺及 2 個發射器，連配件位。注意：不含發射器。': 'Stores 3 tops and 2 launchers with accessory slots. Note: launchers not included.',
    '套在發射器上使用的手把，方便握實及施力。': 'Launcher grip for better feel and stability — more accurate launches.',
    '發射器一套，不連手把。': 'Complete launcher set, grip not included.',
    '可同時固定 2 個拉帶式發射器，連雙發手把。': 'Holds 2 ripcord launchers, with dual grips included.',
    '可同時固定 3 個發射器，連三發手把。': 'Holds 3 launchers, with triple grips included.',
    '可同時固定 2 個發射器，連雙發手把。': 'Holds 2 launchers, with dual grips included.',
    '終極錦標賽收納盒，購買即送雙軸承平衡器。': 'Ultimate tournament case — free dual bearing balance weights included.',
    '多層設計豪華版，收納量更大。': 'Multi-layer deluxe edition with extra capacity.',
    '雙發射器固定器，第二版設計。': 'Dual launcher holder, second-generation design.',
    '三發射器固定器，第二版設計。': 'Triple launcher holder, second-generation design.',
    '多倉格設計，陀螺與配件可分開收納。': 'Multi-compartment design keeps tops and accessories separate.',
    '行星齒輪結構的發射器，附拉繩。': 'Planetary gear launcher for more powerful launches.',
    '拉帶式雙發射器固定器，第二版。': 'Ripcord dual launcher holder, second generation.',
    '發射器連拉繩，不帶手把。': 'Launcher with ripcord, grip not included.',
    '高球型尖端加長軸心，改裝用零件。': 'High-ball tip with extended shaft — a mod part.',
    '基本款收藏盒，適合日常收納。': 'Standard collector case for everyday storage.'
  };

  /* ================= 轉換 ================= */
  function toSimplified(str) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      out += (T2S[str.charAt(i)] || str.charAt(i));
    }
    return out;
  }

  function norm(s) {
    // 將換行、縮排、連續空白壓成單一空格，方便比對
    return s.replace(/\s+/g, ' ').trim();
  }

  function toEnglish(str) {
    var t = norm(str);
    if (!t) return null;
    if (EN[t]) return EN[t];
    // 逐句嘗試（按中文標點切）
    var parts = t.split(/(?<=[。！？；])/);
    if (parts.length > 1) {
      var any = false;
      var res = parts.map(function (p) {
        var k = norm(p);
        if (EN[k]) { any = true; return EN[k]; }
        return p;
      }).join('');
      if (any) return res;
    }
    return null;
  }

  function walk(node, fn) {
    if (node.nodeType === 3) {
      fn(node);
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return;
    if (node.hasAttribute && node.hasAttribute('data-i18n-skip')) return;
    for (var i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i], fn);
  }

  /* 保存原文（只做一次） */
  [window.CONTENT_EN, window.EXPERIENCE_EN, window.REWRITE_EN].forEach(function (dict) {
    if (dict) Object.keys(dict).forEach(function (key) { EN[key] = dict[key]; });
  });

  function snapshot(root) {
    walk(root, function (n) {
      if (n.__zh == null) n.__zh = n.nodeValue;
    });
  }

  function apply(lang) {
    if (!lang) lang = cur;
    if (['zh-HK', 'zh-CN', 'en'].indexOf(lang) === -1) lang = 'zh-HK';
    cur = lang;
    if (ready) {
      try { localStorage.setItem(KEY, lang); } catch (e) {}
    }
    document.documentElement.lang = (lang === 'en' ? 'en' : (lang === 'zh-CN' ? 'zh-CN' : 'zh-HK'));

    snapshot(document.body);

    walk(document.body, function (n) {
      var zh = n.__zh;
      if (zh == null) return;
      if (lang === 'zh-HK') { n.nodeValue = zh; return; }
      if (lang === 'zh-CN') { n.nodeValue = toSimplified(zh); return; }
      var en = toEnglish(zh);
      n.nodeValue = (en != null) ? en : zh;
    });

    // placeholder / title / aria-label
    var attrs = ['placeholder', 'title', 'aria-label'];
    var els = document.body.querySelectorAll('[placeholder],[title],[aria-label]');
    Array.prototype.forEach.call(els, function (el) {
      attrs.forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        var k = 'i18n_' + a.replace('-', '');
        if (el[k] == null) el[k] = el.getAttribute(a);
        var v = el[k];
        el.setAttribute(a, lang === 'zh-HK' ? v
          : (lang === 'zh-CN' ? toSimplified(v) : (toEnglish(v) || v)));
      });
    });

    // 更新切換器狀態
    var labels = { 'zh-HK': '繁', 'zh-CN': '简', 'en': 'EN' };
    var btns = document.querySelectorAll('.lang-cycle .lang-label');
    Array.prototype.forEach.call(btns, function (el) {
      el.textContent = labels[lang] || '繁';
    });
    var cycles = document.querySelectorAll('.lang-cycle');
    Array.prototype.forEach.call(cycles, function (el) {
      el.setAttribute('data-current', lang);
    });
  }

  function init() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    /* 預設一律繁體：唔跟瀏覽器語言，只有使用者自己撳過切換器才會變。
       （訪客想睇簡體或英文，就自己撳「简」／「EN」。） */
    if (!saved) saved = 'zh-HK';
    snapshot(document.body);
    ready = true;
    apply(saved);

    document.addEventListener('click', function (e) {
      var cycle = e.target.closest && e.target.closest('.lang-cycle');
      if (!cycle) return;
      e.preventDefault();
      var order = ['zh-HK', 'zh-CN', 'en'];
      var idx = order.indexOf(cur);
      var next = order[(idx + 1) % order.length];
      apply(next);
    });
  }

  window.i18n = {
    apply: function (l) { if (ready) apply(l); },
    get: function () { return cur; },
    isReady: function () { return ready; },
    refresh: function () { if (ready) apply(cur); },
    toSimplified: toSimplified
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
