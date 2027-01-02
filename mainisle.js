/* 實實島：核心主島的畫面（家人島第二階段 2a）
 * 點她島上（或家人島上）遠海的主島剪影、或「去島上走走」的 ⛰️ 主島，才下載這個檔和 mainisle3d.js。
 * 2a 開的是飛船碼頭（主島浮在海面上空，爸爸 10/27）：搭飛船回自己的島、去她的島、去智慧島；媽祖廟、教會、交易所先掛「準備中」。
 * 2b-2（12/11）開玉山聚會所：家人貼公告、看公告、刪自己貼的；她走進聚會所才看得到，只能看（爸爸 10/27）。
 *   公告只在點聚會所時讀（getBoard），不進她的首頁、看板、郵便受け，沒有紅點、沒有通知。
 * 管理角色用預設的（爸爸 2026-10-26，比照智慧島），每個地方第一次點開先打招呼。
 * 工程顧問條件：去主島沒有任何獎勵；這裡不畫紅點、沒有通知，也不寫任何紀錄（getIsles 只讀）。
 */
(function () {
  const KEEPER = {
    port: { name: '沙沙船長', ic: '🎈', role: '飛船碼頭的船長', place: '飛船碼頭',
      intro: '很小就到英國唸書，中文、英文都很好。數理和寫程式是強項，飛船的導航程式是自己寫的。愛玩 Minecraft，笑起來很大聲。',
      first: '嗨！我是沙沙船長，這裡是列島的飛船碼頭。主島浮在天上，想回家、想去別的島，跟我說一聲就好。',
      hello: ['飛船都準備好了，要去哪裡？', '導航程式昨天又改了一版，今天飛得更穩，哈哈！', 'Ready when you are！慢慢來，飛船不會跑掉。'] },
    hall: { name: '阿台婆婆', ic: '🏔️', role: '玉山聚會所的管理員', place: '玉山聚會所',
      intro: '以前是中學的輔導老師，退休後上山顧聚會所。做事俐落、愛笑、喜歡運動，口頭禪是「沒事」。',   // 爸爸 10/28 人物設定：她和姐姐的外婆，叫她們「喵呱」
      first: '來坐喔！我是阿台婆婆，以前在中學當輔導老師。這裡是大家貼公告、說說近況的地方，想跟大家說什麼就寫在這裡，大家來都看得到。寫錯了刪掉重寫就好，沒事。',
      firstHer: '喵呱來啦！婆婆在這裡顧聚會所。家人想說的話會貼在這裡，有空就上來看看，慢慢看，沒事。',   // 她只能看，不能貼（爸爸 10/27）
      firstGrand: '喵呱來啦！婆婆在這裡顧聚會所。這裡是大家貼公告、說說近況的地方，想說什麼就寫在這裡，寫錯了刪掉重寫就好，沒事。',   // 姐姐
      hello: ['進來坐，山上風大，沒事。', '公告我照日期排好了，來看看。', '以前最喜歡聽下課鐘，現在天天都是下課，哈哈。', '今天早上又爬了一趟山，腳還很有力，哈哈。', '累了喔？坐一下，喝杯茶再走。'] },
    temple: { name: '高姨媽', ic: '🏮', role: '媽祖廟的志工', place: '媽祖廟',
      intro: '從小在廟裡長大，節慶、典故和老街的故事都知道，每天一早掃廟埕、泡一壺茶。很會唱歌仔戲，講話帶一點台語腔。',   // 爸爸 10/28 人物設定：她和姐姐小時候的保母
      first: '哎唷，是你喔！我是姨媽啦。這間廟以後會說媽祖的故事，也會講廟裡節慶和老街的由來。廟還在整理，開門的日子還沒定，到時候再請你進來喝茶。',   // 爸爸 10/28：還沒開門的建物先打招呼；開門日未定
      hello: ['廟埕剛掃好，姨媽唱一段歌仔戲給你聽好不好？', '開門的日子定了就跟你說，再等姨媽一下。', '茶剛泡好，下次開門請你喝。'] },
    church: { name: 'Elisha 牧師', ic: '⛪', role: '教會的牧師', place: '教會',
      intro: '教會大小事都顧，日文很好，笑瞇瞇的，講話很快。',   // 爸爸 10/28 人物設定；口頭禪先不放（宗教中立，爸爸 10/28 同意）
      first: '你好你好，我是 Elisha 牧師！這座教會以後會說聖經裡的故事，也會講教會節期的由來。還在整修，開門的日子還沒定，到時候再請你進來坐坐。',
      hello: ['屋頂快修好了，再等我一下。', '最近在練一首日文歌，開門那天唱給你聽！', '開門的日子定了就跟你說。'] },
    exchange: { name: '阿黛阿嬤', ic: '🧮', role: '交易所的資深行員', place: '交易所',
      intro: '過去在銀行工作很久，現在是交易所的資深行員。隨身帶一把算盤，什麼帳都算得清清楚楚，閒暇時喜歡玩數獨、看股票。',   // 爸爸 10/28 人物設定：她和姐姐的阿嬤，叫她們「喵呱」
      first: '你好，我是阿黛阿嬤。以前在銀行做了很久，現在在交易所當資深行員。這裡以後是練習理財、學記帳的地方，還沒開張，開門的日子還在排，排好了再來找我。',
      firstHer: '喵呱來啦！阿嬤以前在銀行做了很久，現在在交易所當資深行員。這裡以後是練習理財、學記帳的地方，還沒開張，開門的日子還在排，排好了再來找阿嬤。',
      firstGrand: '喵呱來啦！阿嬤以前在銀行做了很久，現在在交易所當資深行員。這裡以後是練習理財、學記帳的地方，還沒開張，開門的日子還在排，排好了再來找阿嬤。',   // 姐姐
      hello: ['算盤先幫你擦亮了。', '今天的數獨解完了，換你來考考我。', '開張的日子定了就告訴你，不急。', '帳記清楚，事情就順。'] }
  };
  const OPEN = { port: true, hall: true, notes: true };
  // OPENAT_v1：三本書照日期開門（爸爸 10/31），和智慧島一樣用 S.today 比；OPEN 已經寫死的鍵不覆蓋
  const OPEN_AT = { temple: '2026-11-06', church: '2026-11-07', exchange: '2026-11-15' };   // EXCHANGE_OPEN_v1：交易所開門（爸爸 11/12「可以開了」）
  Object.keys(OPEN_AT).forEach(k => { if (!(k in OPEN)) Object.defineProperty(OPEN, k, { enumerable: true, get: () => typeof S !== 'undefined' && !!S && !!S.today && S.today >= OPEN_AT[k] }); });
  KEEPER.temple.open = { first: '哎唷，你來了！廟終於整理好了，姨媽泡了一壺茶。這間廟的故事、節慶和老街的由來，都寫在下面，慢慢看，看累了喝茶。',
    hello: ['廟埕剛掃好，坐一下。', '今天想聽哪一段？姨媽講給你聽。', '下次唱一段歌仔戲給你聽好不好？'] };
  KEEPER.church.open = { first: '你好你好！教會整修好了，歡迎進來坐坐。教會的歷史、節期和這棟建築的故事，都寫在下面，慢慢看。',
    hello: ['進來坐，外面風大。', '今天想聽哪一段？我講話快，聽不清楚就叫我慢一點。', '最近練的那首日文歌，下次唱給你聽！'] };
  KEEPER.exchange.open = { first: '你好，阿嬤的交易所開張了。以前在銀行看了很多帳，現在把幾個重要的道理寫成帳本，放在下面，慢慢看。',
    firstHer: '喵呱來啦！阿嬤的交易所開張了。以前在銀行看了很多帳，現在把幾個重要的道理寫成帳本，放在下面，慢慢看。',
    firstGrand: '喵呱來啦！阿嬤的交易所開張了。以前在銀行看了很多帳，現在把幾個重要的道理寫成帳本，放在下面，慢慢看。',
    hello: ['算盤先幫你擦亮了。', '今天的數獨解完了，換你來考考我。', '帳記清楚，事情就順。', '今天想看哪一頁？阿嬤講給你聽。'] };
  KEEPER.temple.face = '👵'; KEEPER.church.face = '🧑'; KEEPER.temple.ic = KEEPER.church.ic = '';
  // KEEPER_FACE_v1 五位的插畫頭像（美術 11/1 定案、爸爸 11/1 選定）：圓底淡色是代表色混 82% 白；圖載不到退回 emoji
  const KEEPER_IMG = { port: '#cfe8f3', hall: '#e5efe0', temple: '#f8e3de', church: '#ece4f0', exchange: '#f7f1e5' };
  function kpFace(kp) {
    const k = Object.keys(KEEPER).find(x => KEEPER[x] === kp || (kp && KEEPER[x].name === kp.name)), fb = kp.face || kp.ic || '';
    if (!k || !KEEPER_IMG[k]) return fb;
    return `<span class="kface" style="background:${KEEPER_IMG[k]}"><img loading="lazy" src="keeper/${k}.webp" alt="${esc(fb)}" onerror="this.parentNode.replaceWith(document.createTextNode(this.alt))"></span>`;
  }   // 兩位的頭像都用人，對等（美術 10/30）；地方的圖示 ic 照舊   // notes：聚會所裡的山海筆記
  // 玉山山頂的節氣小卡（爸爸 10/28）：阿台婆婆說今天的節氣，配一則跟會考自然、社會有關的小知識；只在點聚會所時顯示，不推、不給獎勵
  const SUMMIT_FACT = {
    立春: '節氣是照太陽在天上走的位置訂的，每走 15 度換一個，所以國曆日期每年都差不多。',
    雨水: '這時鋒面一波波經過，北部常下毛毛雨。鋒面就是冷、暖兩團空氣碰在一起的交界。',
    驚蟄: '古人說春雷把蟲叫醒，其實是氣溫回升，昆蟲結束冬天的休眠。',
    春分: '太陽直射赤道，全世界白天和晚上幾乎一樣長。',
    清明: '清明是二十四節氣裡唯一的國定假日，也就是民族掃墓節，很多人家這時去掃墓。',
    穀雨: '雨水變多，對稻作很重要。臺灣一年可以種兩期稻，第一期大約冬末到春天插秧。',
    立夏: '太陽直射的位置一天天往北回歸線移動，所以北半球白天越來越長。',
    小滿: '臺灣進入梅雨季。冷、暖空氣勢力差不多，鋒面停住不動，就成了滯留鋒面，帶來連續的雨。',
    芒種: '「芒」是稻穗、麥穗上的細毛。梅雨帶來的雨，是臺灣夏天重要的水源。',
    夏至: '太陽直射北回歸線，北半球白天最長。嘉義和花蓮都有北回歸線的標誌。',
    小暑: '夏天午後常有雷陣雨：地面曬熱，空氣上升、冷卻，水氣凝結成雲，再下成雨。',
    大暑: '一年最熱的時候，也是颱風多的時候。北半球的颱風是逆時針旋轉的。',
    立秋: '暑氣還沒退。颱風中心的颱風眼風小、雨停，眼過了以後風雨又會變大。',
    處暑: '「處」是停止的意思，暑氣慢慢退了。',
    白露: '晚上氣溫下降，空氣裡的水氣碰到冷的草葉，凝結成小水珠，就是露。',
    秋分: '太陽又直射赤道，白天和晚上又差不多一樣長。',
    寒露: '東北季風開始吹。宜蘭、基隆在迎風面，秋冬特別多雨。',
    霜降: '地面冷到 0°C 以下時，空氣裡的水氣不經過液態，直接變成冰晶，結出來的就是霜。',
    立冬: '冬天開始了。很多人家會「補冬」，吃熱熱的食物補身體。',
    小雪: '臺灣平地不下雪，高山偶爾會。越往高處越冷，大約每升高 100 公尺，氣溫降 0.6°C。',
    大雪: '東北季風南下，北部又濕又冷，南部卻比較乾，因為中央山脈把水氣擋住了。',
    冬至: '太陽直射南回歸線，北半球白天最短。這天很多人家吃湯圓。',
    小寒: '寒流來的時候，是很冷的大陸冷氣團從北方南下。',
    大寒: '春節常在大寒前後。農曆的月份跟著月亮的圓缺走，節氣則跟著太陽走。'
  };
  // 飛船碼頭的「今天的世界遺產」（爸爸 10/28：沙沙船長打招呼帶一則世界各國的小知識，世界遺產優先、帶照片）：照日期輪流，一天一處；只在點碼頭時顯示，不推、不給獎勵
  // 照片放 wh/<i>.webp，wh/credits.json 記來源、攝影者、授權（工程顧問 10/28：只用公有領域、CC BY、CC BY-SA）；沒有照片時只顯示文字
  const WORLD_SITE = [
    { id: 'w001', n: '泰姬瑪哈陵', c: '印度', f: '蒙兀兒皇帝沙賈汗為了紀念過世的妻子蓋的，整座用白色大理石，顏色會跟著早晚的光線變化。' },
    { id: 'w002', n: '萬里長城', c: '中國', f: '長城不是一道牆，是好幾個朝代分段修築的防禦工程，各段並不全部相連。從太空用肉眼其實看不到。' },
    { id: 'w003', n: '吳哥', c: '柬埔寨', f: '吳哥窟是世界上最大的宗教建築群之一，正門朝西。春分、秋分的早上，太陽會從中央塔頂升起。' },
    { id: 'w004', n: '馬丘比丘', c: '秘魯', f: '印加人把城蓋在海拔約 2,400 公尺的山脊上。石塊不用灰泥，切得剛好密合，連刀片都插不進去。' },
    { id: 'w005', n: '佩特拉', c: '約旦', f: '整座城的建築是直接從紅色砂岩山壁雕出來的，進城要先走過一條又窄又長的峽谷。' },
    { id: 'w006', n: '大堡礁', c: '澳洲', f: '世界上最大的珊瑚礁，綿延超過 2,000 公里。珊瑚看起來像石頭，其實是很小的動物。' },
    { id: 'w007', n: '加拉巴哥群島', c: '厄瓜多', f: '達爾文來過這裡，發現各島雀鳥的嘴形不一樣，成了他思考演化的重要線索。' },
    { id: 'w008', n: '黃石國家公園', c: '美國', f: '1872 年成立，是世界上第一座國家公園。地底下有大量岩漿，所以有很多間歇泉和溫泉。' },
    { id: 'w009', n: '吉薩金字塔', c: '埃及', f: '古夫金字塔大約 4,500 年前完成，之後將近 3,800 年都是世界上最高的人造建築。' },
    { id: 'w010', n: '羅馬歷史中心', c: '義大利', f: '羅馬競技場大約可以坐 5 萬人，上面還能拉起遮陽的大布篷，有點像今天的巨蛋。' },
    { id: 'w011', n: '雅典衛城', c: '希臘', f: '帕德嫩神廟看起來筆直，其實柱子微微向內傾、中段稍粗，一般認為是為了讓眼睛看起來更直。' },
    { id: 'w012', n: '富士山', c: '日本', f: '富士山登錄的是「文化遺產」，不是自然遺產，因為它在日本的信仰和浮世繪裡都很重要。' },
    { id: 'w013', n: '古都京都', c: '日本', f: '京都在 794 年成為首都，之後一千多年都是天皇住的地方，寺廟和庭園留下來很多。' },
    { id: 'w014', n: '昌德宮', c: '韓國', f: '朝鮮王朝的宮殿，順著山勢來蓋，不硬把地剷平。後面的庭園幾乎保留了原本的樹林。' },
    { id: 'w015', n: '下龍灣', c: '越南', f: '海上有一千多座石灰岩島和石柱，是石灰岩經過很長時間被雨水和海水侵蝕形成的。' },
    { id: 'w016', n: '婆羅浮屠', c: '印尼', f: '大約 1,200 年前用火山岩一層層堆成，牆上刻了兩千多幅浮雕，像一本石頭做的故事書。' },
    { id: 'w017', n: '薩加瑪塔國家公園', c: '尼泊爾', f: '聖母峰就在這裡，高 8,848 公尺。印度板塊一直往北擠進歐亞板塊，喜馬拉雅山到現在還在慢慢變高。' },
    { id: 'w018', n: '塞倫蓋提國家公園', c: '坦尚尼亞', f: '每年有上百萬隻角馬跟著雨季和青草移動，繞一大圈，是地球上最壯觀的動物大遷徙之一。' },
    { id: 'w019', n: '維多利亞瀑布', c: '尚比亞、辛巴威', f: '當地的名字意思是「會打雷的煙」：水氣遠遠就看得到，轟隆聲遠遠就聽得到。' },
    { id: 'w020', n: '巨石陣', c: '英國', f: '大約 4,500 年前就排好了。夏至的早上，太陽會從特定的石頭方向升起。' },
    { id: 'w021', n: '凡爾賽宮', c: '法國', f: '宮裡的鏡廳有 357 面鏡子。在那個年代，鏡子非常昂貴，這是在炫耀國力。' },
    { id: 'w022', n: '威尼斯', c: '義大利', f: '整座城蓋在一百多個小島上，房子底下是打進泥地裡的木樁。城裡用船代替車。' },
    { id: 'w023', n: '挪威峽灣', c: '挪威', f: '峽灣是冰河把山谷刨得又深又陡，冰融化後海水灌進來形成的。' },
    { id: 'w024', n: '伊瓜蘇國家公園', c: '阿根廷、巴西', f: '由兩百多道瀑布組成，寬將近 3 公里，站在旁邊講話都要用喊的。' },
    { id: 'w025', n: '拉帕努伊國家公園', c: '智利', f: '復活節島上有近千尊巨大的摩艾石像，大多背對大海、面向村落。' },
    { id: 'w026', n: '大峽谷國家公園', c: '美國', f: '科羅拉多河花了幾百萬年切出這道峽谷。岩壁一層一層，像一本攤開的地球歷史課本。' },
    { id: 'w027', n: '烏魯魯－卡塔丘塔國家公園', c: '澳洲', f: '烏魯魯是一整塊巨大的砂岩，日出和日落時顏色會從橘色變成深紅。這裡是原住民阿南古族的聖地，2019 年起禁止攀爬。' },
    { id: 'w028', n: '東加里羅國家公園', c: '紐西蘭', f: '毛利人把這裡的火山當成祖先。它是第一個以「文化景觀」登錄的世界遺產。' },
    { id: 'w029', n: '布拉格歷史中心', c: '捷克', f: '舊城廣場的天文鐘從 1410 年開始運轉，是世界上還在走的最古老天文鐘之一。' },
    { id: 'w030', n: '伊斯坦堡歷史區', c: '土耳其', f: '這座城橫跨歐洲和亞洲，中間隔著博斯普魯斯海峽，搭船幾分鐘就能換一洲。' },  // WH2_v1：第二批 w031～w060（11/29 起接著輪）
    { id: 'w031', n: '太魯閣國家公園', c: '台灣・潛力點', f: '峽谷的岩壁大多是大理石。台灣夾在兩個板塊中間被擠壓抬升，立霧溪一邊往下切，才切出這麼深的峽谷。' },
    { id: 'w032', n: '澎湖玄武岩自然保留區', c: '台灣・潛力點', f: '熔岩冷卻時會收縮裂開，裂成一根根多邊形的石柱，就像泥巴曬乾會裂成一塊一塊。' },
    { id: 'w033', n: '阿里山森林鐵路', c: '台灣・潛力點', f: '當年為了運木材而建，從海拔約 30 公尺的嘉義爬到兩千多公尺，沿途的樹林會從熱帶一路換成溫帶。' },
    { id: 'w034', n: '烏山頭水庫及嘉南大圳', c: '台灣・潛力點', f: '1930 年完工，大大小小的水路加起來超過一萬公里，讓原本常常缺水的嘉南平原可以種稻。' },
    { id: 'w035', n: '淡水紅毛城及其周遭歷史建築群', c: '台灣・潛力點', f: '1620 年代西班牙人先在這裡築城，後來荷蘭人改建成石造城堡，之後又當了一百多年的英國領事館。' },
    { id: 'w036', n: '北京故宮（明清皇家宮殿）', c: '中國', f: '明清兩代有二十多位皇帝住在這裡，是世界上現存規模最大的木造宮殿群之一。屋頂的黃色琉璃瓦，當時只有皇家能用。' },
    { id: 'w037', n: '九寨溝', c: '中國', f: '湖水藍綠透明，是因為水裡溶了很多碳酸鈣，湖底沉積的石灰華和藻類把光反射成不同顏色。' },
    { id: 'w038', n: '慶州歷史區', c: '韓國', f: '新羅王朝在這裡當了將近一千年的首都。城裡到處是像小山丘一樣的圓形古墳，是王族的墓。' },
    { id: 'w039', n: '撒馬爾罕', c: '烏茲別克', f: '位在絲路中段，東西方的商隊都在這裡停下來交易。建築常貼滿藍色磁磚，遠遠看去一片藍。' },
    { id: 'w040', n: '波斯波利斯', c: '伊朗', f: '大約 2,500 年前古波斯帝國的都城。石階旁刻著各地使節排隊帶禮物來的浮雕，看衣服就知道是從哪裡來的。' },
    { id: 'w041', n: '麻六甲與喬治城', c: '馬來西亞', f: '以前的帆船要等季風轉向才能出航，商人常在這裡一住好幾個月，所以街區裡混著華人、印度、馬來和歐洲的房子。' },
    { id: 'w042', n: '阿布辛貝神殿', c: '埃及', f: '1960 年代埃及蓋水壩，湖水會淹掉神殿，於是把整座神殿切成上千塊，搬到高處重新拼起來。' },
    { id: 'w043', n: '吉力馬札羅國家公園', c: '坦尚尼亞', f: '非洲最高峰，離赤道只有三百多公里，山頂卻有冰河。從山腳爬到山頂，就像從熱帶走到極地。' },
    { id: 'w044', n: '拉利貝拉岩石教堂群', c: '衣索比亞', f: '這些建築大多不是用石塊一塊塊疊起來，而是從地面往下，直接在岩石裡鑿出來的，大約有 800 年了。' },
    { id: 'w045', n: '廷巴克圖', c: '馬利', f: '在撒哈拉沙漠南邊，以前駱駝商隊在這裡用北方的鹽交換南方的黃金。城裡的老建築是泥土蓋的，要定期重新抹泥。' },
    { id: 'w046', n: '開普植物區保護區', c: '南非', f: '面積不到非洲的百分之一，卻長著非洲將近五分之一的植物種類，很多在世界其他地方都找不到。' },
    { id: 'w047', n: '納米布沙海', c: '納米比亞', f: '沙漠就在海邊。外海的冷水讓這裡很少下雨卻常起霧，有一種甲蟲會在沙丘上倒立，讓霧凝成水珠流進嘴裡。' },
    { id: 'w048', n: '阿爾罕布拉宮', c: '西班牙', f: '名字的意思是「紅色的城堡」，因為城牆是紅土色。牆面刻滿細密的幾何圖案，水道讓水在一個個庭院之間流動。' },
    { id: 'w049', n: '聖米歇爾山及其海灣', c: '法國', f: '這裡的潮差可以超過 10 公尺。大潮的時候，海水漲得很快，會把它圍成一座島。' },
    { id: 'w050', n: '辛格韋德利國家公園', c: '冰島', f: '北美板塊和歐亞板塊在這裡慢慢分開，地上看得到一道道裂縫。一千多年前，冰島人就在這裡開全島的議會。' },
    { id: 'w051', n: '龐貝考古區', c: '義大利', f: '西元 79 年維蘇威火山爆發，火山灰把整座城埋住，反而把街區、麵包店，連牆上的塗鴉都保存了下來。' },
    { id: 'w052', n: '維利奇卡鹽礦', c: '波蘭', f: '挖了七百多年的鹽礦。地底有礦工用岩鹽雕出的大廳和雕像，連吊燈上亮晶晶的部分也是鹽做的。' },
    { id: 'w053', n: '奇琴伊薩', c: '墨西哥', f: '馬雅人蓋的金字塔，四面階梯加上頂端平台，常見的算法是 365 階，剛好是一年的天數。春分、秋分的傍晚，陽光會在階梯邊投出像蛇身的影子。' },
    { id: 'w054', n: '亞馬遜中部保護區', c: '巴西', f: '世界上最大的熱帶雨林保護區之一。這裡的內格羅河是黑色的，因為泡了大量落葉分解出來的物質，像一大鍋茶。' },
    { id: 'w055', n: '卡奈馬國家公園', c: '委內瑞拉', f: '一座座平頂的桌狀山立在雨林上，天使瀑布從其中一座落下，落差大約 979 公尺，是世界上最高的瀑布。' },
    { id: 'w056', n: '加拿大洛磯山脈公園群', c: '加拿大', f: '冰河磨出很細的岩粉流進湖裡，讓湖水變成奶綠色。這裡的山上還找到五億多年前海洋生物的化石。' },
    { id: 'w057', n: '波托西', c: '玻利維亞', f: '16 世紀附近的山挖出大量白銀，經由海路運到歐洲和亞洲。那時這座高山城市的人口，比很多歐洲大城還多。' },
    { id: 'w058', n: '自由女神像', c: '美國', f: '法國送給美國的禮物，1886 年完成。外層是銅片，剛做好時是亮亮的銅色，二十多年間慢慢氧化成現在的綠色。' },
    { id: 'w059', n: '雪梨歌劇院', c: '澳洲', f: '1973 年啟用。屋頂像一片片帆，其實每一片都取自同一顆圓球的表面，這樣每一片都能用同樣的方法做，才解決了當年不知道怎麼蓋的難題。' },
    { id: 'w060', n: '夏威夷火山國家公園', c: '美國', f: '夏威夷底下有個岩漿「熱點」，板塊往西北移動，熱點就一路冒出一串島。這裡的基拉韋亞是世界上最活躍的火山之一。' },  // WH3_v1：第三批 w061～w090（12/29 起接著輪）
    { id: 'w061', n: '大屯火山群', c: '台灣・潛力點', f: '台北北邊的大屯山一帶是一群火山，山上有冒著蒸氣的噴氣孔和溫泉，地底下到現在還是很熱。' },
    { id: 'w062', n: '水金九礦業遺址', c: '台灣・潛力點', f: '金瓜石、九份一帶曾是台灣重要的金礦區，山坡上一層層的聚落，是礦工和家人為了就近工作蓋起來的。' },
    { id: 'w063', n: '卑南遺址與都蘭山', c: '台灣・潛力點', f: '卑南遺址挖出很多用石板拼成的棺材，是史前人留下的墓葬，年代距今約三千多年到兩千多年前。' },
    { id: 'w064', n: '蘭嶼聚落與自然景觀', c: '台灣・潛力點', f: '蘭嶼的達悟族人把房子蓋成半地下，屋頂和牆有一部分藏在地面下，可以擋住颱風帶來的強風。' },
    { id: 'w065', n: '莫高窟', c: '中國', f: '敦煌附近的懸崖上，一個個洞窟被挖了上千年，裡面畫滿壁畫。這裡是絲路上的重要中途站，往來的商人都會經過。' },
    { id: 'w066', n: '阿旃陀石窟', c: '印度', f: '阿旃陀石窟是從一整面馬蹄形的懸崖岩壁往內一點一點鑿出來的，裡面的壁畫畫著當時人的生活和故事。' },
    { id: 'w067', n: '大城歷史城市', c: '泰國', f: '大城曾是泰國的古都，在三條河交會的地方，河道把城圍成一座島。河流把商船帶來，各國商人都來這裡做生意。' },
    { id: 'w068', n: '菲律賓科迪勒拉水稻梯田', c: '菲律賓', f: '菲律賓北部的山區，山坡上蓋著一層層的稻田，山上的水順著水道一層層往下流，所以山坡也能種稻。' },
    { id: 'w069', n: '錫吉里亞古城', c: '斯里蘭卡', f: '斯里蘭卡有一塊約 180 公尺高的巨大岩石，古時候的國王把宮殿蓋在岩頂，山腳還有用人工水池做成的花園。' },
    { id: 'w070', n: '蘇門答臘熱帶雨林遺產', c: '印尼', f: '蘇門答臘靠近赤道，一年到頭又濕又熱，雨林裡同時住著老虎、犀牛、紅毛猩猩和大象，這樣的地方很少見。' },
    { id: 'w071', n: '哥貝克力石陣', c: '土耳其', f: '哥貝克力石陣有一根根刻著動物的大石柱，年代超過一萬年，比埃及金字塔早很多很多。' },
    { id: 'w072', n: '迦太基遺址', c: '突尼斯', f: '迦太基位在突尼斯，是腓尼基人建的港口城市，靠著地中海上的貿易變得很富有，後來和羅馬競爭。' },
    { id: 'w073', n: '大辛巴威遺址', c: '辛巴威', f: '大辛巴威的圍牆和高塔是一塊塊石頭疊起來的，沒用泥漿黏合。「辛巴威」在當地語言裡有「石頭房子」的意思。' },
    { id: 'w074', n: '奧卡萬戈三角洲', c: '波札那', f: '奧卡萬戈河流進沙漠後沒有流到海，而是散開成一大片三角洲。上游下過雨，洪水慢慢漲過來，動物也跟著水移動。' },
    { id: 'w075', n: '肯亞裂谷湖泊生態系統', c: '肯亞', f: '東非的大地正在慢慢被拉開，地面裂出一道長長的凹谷，湖就積在裂谷裡。有些湖邊常聚集成千上萬隻紅鸛。' },
    { id: 'w076', n: '馬達加斯加貝馬拉哈石林', c: '馬達加斯加', f: '馬達加斯加西邊的石灰岩被雨水長年侵蝕，變成一片像針一樣又尖又密的石林，人要走進去得小心。' },
    { id: 'w077', n: '巨人堤道與堤道海岸', c: '英國', f: '北愛爾蘭的海岸有大約四萬根多邊形石柱，是熔岩冷卻收縮裂開形成的，和澎湖玄武岩的柱子成因一樣。' },
    { id: 'w078', n: '金德代克－埃爾斯豪特風車群', c: '荷蘭', f: '荷蘭有很多土地比海平面還低，過去靠風車把低地的水抽進水道，再排到河和海裡，才有土地可以住和耕作。' },
    { id: 'w079', n: '少女峰－阿萊奇阿爾卑斯', c: '瑞士', f: '阿萊奇冰河是阿爾卑斯山最長的冰河，長約 23 公里。因為氣候變暖，近年冰河一直在縮短。' },
    { id: 'w080', n: '貝倫塔與熱羅尼莫斯修道院', c: '葡萄牙', f: '這兩座建築在葡萄牙里斯本的河口邊，是大航海時代蓋的。貝倫塔守著河口，當年的船隊從這一帶出海；旁邊的修道院也是同一個時期蓋的。' },
    { id: 'w081', n: '杜布羅夫尼克舊城', c: '克羅埃西亞', f: '杜布羅夫尼克被城牆整個圍起來，城牆長約兩公里，可以沿著走一圈。靠亞得里亞海的貿易，這裡曾經很富有。' },
    { id: 'w082', n: '弗爾克林根鋼鐵廠', c: '德國', f: '弗爾克林根是少見保存完整的煉鐵廠，高爐和管線都還在。工業革命以後，大量鋼鐵就是靠這樣的高爐煉出來的。' },
    { id: 'w083', n: '特奧蒂瓦坎', c: '墨西哥', f: '墨西哥的特奧蒂瓦坎有一條筆直的大道，兩旁排著金字塔和神殿，整座古城很早就是照規劃蓋的。' },
    { id: 'w084', n: '納斯卡與帕爾帕線條和地畫', c: '秘魯', f: '秘魯沙漠的地面上有巨大的圖案，有蜂鳥、猴子，還有很長的直線，要從空中才看得清楚。這裡雨很少，圖案才能保存兩千年。' },
    { id: 'w085', n: '巴西利亞', c: '巴西', f: '巴西利亞是 1960 年才成為首都的新城市，是先畫好設計圖再蓋的，從空中看，整座城像一架飛機。' },
    { id: 'w086', n: '洛斯格拉夏雷斯冰河國家公園', c: '阿根廷', f: '南美洲南部的冰河一直往湖裡推，每隔一陣子，冰壁就會轟的一聲崩塌，掉進湖裡，激起大浪。' },
    { id: 'w087', n: '帝王斑蝶生物圈保護區', c: '墨西哥', f: '每年秋天，北美的帝王斑蝶會飛上幾千公里，到墨西哥的山林過冬，整片樹上掛滿橘色的蝴蝶。' },
    { id: 'w088', n: '卡塔赫納港口、要塞和古蹟群', c: '哥倫比亞', f: '卡塔赫納是西班牙殖民時期加勒比海邊的大港，往來的貨船都在這裡停靠，所以蓋了厚厚的城牆和要塞來保護港口。' },
    { id: 'w089', n: '大藍山山區', c: '澳洲', f: '雪梨西邊的藍山，遠看會有一層藍色的霧，那是桉樹散發出的細小油滴，讓陽光中的藍光被散射開來。' },
    { id: 'w090', n: '庫克早期農業遺址', c: '巴布亞紐幾內亞', f: '新幾內亞高地的沼澤裡，七千年前就有人在這裡整地種植，後來還挖了排水溝，是少數獨立發展出農業的地方。' }
  ];
  let whCredits = null;
  // PORT_DAY_v1：改用 index.html 的共用 factCard（和渡船屋的港口同一張卡）；每處固定 id，從 10/30 起一天一處依序輪
  const WORLD_START = '2026-10-30';
  function worldIdx() { return factDay(WORLD_START, WORLD_SITE.length); }
  function worldHtml() {
    const w = WORLD_SITE[worldIdx()], no = parseInt(w.id.slice(1), 10) - 1;
    const c = whCredits && (Array.isArray(whCredits) ? whCredits[no] : whCredits[w.id]);
    return factCard({ hd: '🌍 今天的世界遺產', n: w.n, c: w.c, f: w.f, img: c ? 'wh/' + no + '.webp' : '', cr: c });
  }
  function loadCredits() {
    if (whCredits) return;
    fetch('wh/credits.json').then(r => r.ok ? r.json() : null).then(j => { if (j && typeof j === 'object') { whCredits = j; if (info && info.key === 'port') paintInfo(); } }).catch(() => {});   // 讀到時碼頭卡片已經打開，就補上照片
  }
  function summitHtml() {
    const t = typeof solarTerm === 'function' && S && S.today ? solarTerm(S.today) : '', f = SUMMIT_FACT[t];
    if (!f) return '';
    return `<div style="margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--c-white-97_4)"><b>${typeof termIcon === 'function' ? termIcon(t) : '🏔️'} 山頂的節氣・${esc(t)}</b>
      <div style="margin-top:4px">${esc(f)}</div></div>`;
  }
  // ---------- 家族航海圖 VOYAGE_v1（爸爸 11/1）：聚會所節氣卡下面，六個港一列，日期到了港口的燈就亮 ----------
  // 只看日期，不讀 port:、沒有成績和計數、不能點；讀 index.html 的 PORTS、PORT_PIN、PORT_RING，任一個沒有就整塊不畫
  // 美術 11/1 02:46：老紙底＋格線、1.5px hinoki 框、高 84、港在 y22、PIN／RING 0.85 倍、走過實線、沒走點線、一道波紋（320 寬時離點線太近，美術 03:11 下移到 top 36）
  function voyageHtml() {
    if (typeof PORTS === 'undefined' || typeof PORT_PIN === 'undefined' || typeof PORT_RING === 'undefined') return '';
    if (!Array.isArray(PORTS) || !PORTS.length || !S || !S.today) return '';
    const today = S.today, n = PORTS.length, X = i => n > 1 ? i * 100 / (n - 1) : 50, Y = 22, past = P => today >= P.days[0];
    const md = d => { const p = String(d).split('-'); return Number(p[1]) + '/' + Number(p[2]); };
    const B = typeof PORT_BEND !== 'undefined' && Array.isArray(PORT_BEND) ? PORT_BEND : [];
    const at = x => `left:calc(18px + (100% - 36px) * ${x / 100})`;
    const seg = PORTS.slice(1).map((P, k) => {
      const b = B[k] || [.5, 0, .5, 0], x1 = X(k), x2 = X(k + 1);
      const look = past(P) ? 'stroke="#2b4a6f" stroke-width="2"' : 'stroke="#8a8580" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"';
      return `<path fill="none" vector-effect="non-scaling-stroke" ${look} d="M${x1} ${Y} C${x1 + (x2 - x1) * b[0]} ${Y + b[1] * .5} ${x2 - (x2 - x1) * b[2]} ${Y + b[3] * .5} ${x2} ${Y}"/>`;
    }).join('');
    const w = PORTS.findIndex((P, i) => i && !past(P));
    const wave = w > 0 && typeof PORT_WAVE !== 'undefined' ? `<span style="position:absolute;top:36px;${at((X(w - 1) + X(w)) / 2)};transform:translateX(-50%);line-height:0">${PORT_WAVE}</span>` : '';
    const pin = sv => String(sv).replace('width="16" height="16"', 'width="13.6" height="13.6"');
    const ports = PORTS.map((P, i) => `<span style="position:absolute;top:0;${at(X(i))};width:44px;margin-left:-22px;padding-top:46px;display:flex;flex-direction:column;align-items:center">`
      + `<span style="position:absolute;top:15.2px;left:15.2px;line-height:0">${pin(past(P) ? PORT_PIN : PORT_RING)}</span>`
      + `<b style="font-size:12px;line-height:1.3;white-space:nowrap">${esc(P.name)}</b><small style="font-size:12px;line-height:1.3;color:var(--c-nezumi-39);white-space:nowrap">${md(P.days[0])}</small></span>`).join('');
    const line = a => `<div style="margin-top:4px;font-size:12px;color:var(--c-nezumi-39)">${a.map(x => `<span style="white-space:nowrap">${x}</span>`).join('')}</div>`;
    return `<div style="margin-top:16px"><b>⚓ 今年的航程</b>`
      + `<div aria-hidden="true" style="position:relative;height:84px;margin-top:6px;border-radius:12px;overflow:hidden;border:1.5px solid #c9a273;background-color:#f7f1e5;background-image:linear-gradient(#e9dcc4 1px,transparent 1px),linear-gradient(90deg,#e9dcc4 1px,transparent 1px);background-size:100% 36px,36px 100%">`
      + `<svg viewBox="0 0 100 44" preserveAspectRatio="none" style="position:absolute;top:0;left:18px;width:calc(100% - 36px);height:44px;overflow:visible">${seg}</svg>${wave}${ports}</div>`
      + `<span style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">${PORTS.map(P => esc(P.name) + ' ' + md(P.days[0]) + (past(P) ? '，已到' : '，還沒到')).join('；')}</span>`   // 圖是 aria-hidden：給螢幕閱讀器的港名和日期（工程顧問 11/1 03:11）
      + line(['從一模到會考，', '日子到了，', '港口的燈就亮起來。', '這裡只有日期，', '沒有成績。'])
      + (her() ? line(['家人也看得到這張圖，', '只有日期，', '看不到你寫的。']) : '')
      + `</div>`;
  }
  // ---------- 山海筆記（工程待辦 149，爸爸 10/30 動工）：聚會所節氣卡下面，點「打開」才下載 notes/shanhai.json ----------
  // 不記錄、不加島幣、不推送，她和家人看同一份；今天的推薦只是排在最前面，不跳出來
  const notesOn = () => !!(OPEN.notes && OPEN.hall);   // 自己的開關（爸爸 10/30：山海筆記先開，不等廟和教會）
  // 三本書（山海筆記、廟埕的故事、教會的故事）共用：data 點了才下載；nb：null 收起、{ u: -1 } 單元列表、{ u, c } 第 u 單元第 c 張（只放記憶體，不存）
  const BOOK = { shanhai: { file: 'notes/shanhai.json', name: '📚 山海筆記', lead: '用台灣的山、海和天氣，說說課本裡的觀念。', id: 'miNotes' },
    temple: { file: 'notes/temple.json', name: '廟埕的故事', lead: '這裡的歷史、文化和節期，對到課本裡的觀念。', id: 'miStory' },   // 廟和教會兩邊的字級、版面、按鈕完全一樣，標題不放 emoji（美術 10/30）
    church: { file: 'notes/church.json', name: '教會的故事', lead: '這裡的歷史、文化和節期，對到課本裡的觀念。', id: 'miStory' },
    exchange: { file: 'notes/exchange.json', name: '🧮 阿嬤的帳本', lead: '阿嬤在銀行看過的帳，說說課本裡的理財觀念。', id: 'miStory' } };
  const bookOn = b => b === 'shanhai' ? notesOn() : !!OPEN[b];
  function moonAge(day) {   // 月齡（天）：從 2000-01-06 18:14 UTC 的新月往後推，取台北中午
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(day || ''); if (!m) return null;
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3], 4) - Date.UTC(2000, 0, 6, 18, 14), syn = 29.530589;
    return ((t / 86400000) % syn + syn) % syn;
  }
  function notesPick(day, units) {   // 新月、滿月前後 1.5 天推「大潮和小潮」；6～10 月颱風季推颱風；其他時候全部卡片依日期輪
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(day || ''); if (!m || !units.length) return { u: 0, c: 0 };
    const n = Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000), a = moonAge(day), ix = k => units.findIndex(x => x.key === k);
    const tide = ix('tide'), ty = ix('typhoon');
    if (tide >= 0 && (a < 1.5 || a > 29.530589 - 1.5 || Math.abs(a - 14.765) < 1.5)) return { u: tide, c: Math.min(2, units[tide].cards.length - 1) };   // 潮汐第 3 張是大潮和小潮
    if (ty >= 0 && +m[2] >= 6 && +m[2] <= 10) return { u: ty, c: n % units[ty].cards.length };
    const all = []; units.forEach((x, u) => x.cards.forEach((_, c) => all.push({ u, c })));
    return all[n % all.length];
  }
  function festPick(day, B) {   // 節期前後先推那一張（媽祖生日、聖誕節、復活節）；日期表在 JSON 裡，農曆和復活節不在 App 裡算
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(day || ''), dn = (y, mo, d) => Math.floor(Date.UTC(y, mo - 1, d) / 86400000); if (!m || !Array.isArray(B.fest)) return 0;
    const n = dn(+m[1], +m[2], +m[3]);
    return B.fest.some(f => { const q = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f[0]); return q && Math.abs(n - dn(+q[1], +q[2], +q[3])) <= f[1]; }) ? B.festCard || 0 : 0;
  }
  // ---------- STORIES2_v1：你來選、節期日期、台灣地圖（爸爸 10/30）。狀態都只放記憶體，翻頁、收起就清空 ----------
  let quiz = null, mapSel = -1;   // quiz：{ key: 'b:c', picked: [選過的] }；mapSel：地圖上選到第幾個點
  function quizHtml(b, c, q) {
    const st = quiz && quiz.key === b + ':' + c ? quiz : { picked: [] }, done = st.picked.indexOf(q.a) >= 0;
    const opt = (o, i) => { const tried = st.picked.indexOf(i) >= 0, right = done && i === q.a;
      return `<button class="ghost" style="display:block;width:100%;min-height:44px;text-align:left;margin-top:6px;opacity:1;${right ? 'border:2px solid #5b3a6b;font-weight:700;' : done || tried ? 'background:#f7f1e5;color:#5f5a55;border:1px solid #d8d4ce;' : ''}"${done || tried ? ' disabled' : ''} onclick="mainQuiz('${b}',${c},${i})">${'ABC'.charAt(i)}. ${esc(o)}</button>`; };
    const fb = done ? `<div style="margin-top:8px"><b>對了！</b>${esc(q.x)}</div>` : st.picked.length ? '<div class="muted" style="margin-top:8px">再想想看</div>' : '';   // 點錯不用紅色、不用 ✗、不扣東西（文案 74）
    return `<div id="miQuiz" style="margin-top:10px;padding:8px 10px;border-radius:12px;background:#fff"><b>你來選</b><div style="margin-top:4px">${esc(q.q)}</div>${q.o.map(opt).join('')}${fb}</div>`;
  }
  window.mainQuiz = function (b, c, i) {   // 只換掉這一題的區塊，不呼叫 render()（工程顧問 10/30）
    const B = BOOK[b], k = B && B.data && B.data.units[0].cards[c], q = k && k.q; if (!q) return;
    if (!quiz || quiz.key !== b + ':' + c) quiz = { key: b + ':' + c, picked: [] };
    if (quiz.picked.indexOf(i) < 0) quiz.picked.push(i);
    const el = document.getElementById('miQuiz'); if (el) el.outerHTML = quizHtml(b, c, q);
  };
  function calHtml(cal, day) {   // 節期日期（不倒數）：日期表是 'YYYY-MM-DD' 字串，直接和 S.today 比大小
    const m = /^\d{4}-\d{2}-\d{2}/.exec(day || ''); if (!m || !Array.isArray(cal)) return '';
    const fmt = d => { const q = d.split('-'); return `${+q[0]} 年 ${+q[1]} 月 ${+q[2]} 日`; };
    const rows = cal.map(f => { if (f.txt) return f.n + '：' + f.txt; const nx = (f.d || []).filter(d => d >= m[0]).sort()[0]; return nx ? f.n + '：' + (nx === m[0] ? '就是今天' : fmt(nx)) + (f.sub ? '（' + f.sub + '）' : '') : ''; }).filter(Boolean);
    return rows.length ? `<div class="muted" style="margin-top:4px;font-size:13px">${rows.map(esc).join('<br>')}</div>` : '';
  }
  // 地圖的投影（和 廟與教會_開發中/gen_map.py 同一組常數）：x = 136 + (lon − 121)·cos(23.6°)·80，y = 150 − (lat − 23.6)·80；北部放大框裡的點畫在框裡
  const MAPIN = { lon: 121.34, lat: 25.24, w: 0.24, h: 0.28, k: 3.4, x: 6, y: 8 };
  function mapXY(lon, lat) {
    const C = Math.cos(23.6 * Math.PI / 180), I = MAPIN;
    if (lon >= I.lon && lon <= I.lon + I.w && lat <= I.lat && lat >= I.lat - I.h) return { x: I.x + (lon - I.lon) * C * 80 * I.k, y: I.y + (I.lat - lat) * 80 * I.k, inset: true };
    return { x: 136 + (lon - 121) * C * 80, y: 150 - (lat - 23.6) * 80 };
  }
  const dotCss = on => `position:absolute;box-sizing:content-box;border-radius:50%;background:#5b3a6b;pointer-events:none;${on ? 'width:14px;height:14px;margin:-9px 0 0 -9px;border:2px solid #d9a03a' : 'width:10px;height:10px;margin:-7px 0 0 -7px;border:2px solid #fff'}`;   // 兩張地圖同一種點（美術 10/30）
  function mapInfoHtml(b) {
    const P = BOOK[b].data.map, x = P[mapSel];
    if (!x) return '<div style="font-size:13px;color:var(--c-nezumi-39)">點地圖上的點看看</div>';
    return `<div style="font-size:16px;font-weight:700">${esc(x.n)}</div><div style="font-size:13px;color:var(--c-nezumi-39)">${esc(x.at)}</div><div style="font-size:14px;margin-top:4px">${esc(x.s)}</div>
      <a class="tlink" href="javascript:void 0" onclick="mainBook('${b}',0,${x.c})">看第 ${x.c + 1} 張 →</a>`;
  }
  window.mainMap = function (b) { mainBook(b, 0, 0); const B = BOOK[b]; if (B && B.nb) { B.nb.map = 1; paintInfo(); } };
  window.mainMapPick = function (b, i) {   // 只改點的樣子和地圖下面那一塊，不重畫
    mapSel = i; document.querySelectorAll('#miMap [data-pi]').forEach(d => { d.style.cssText = dotCss(+d.dataset.pi === i) + `;left:${d.dataset.x}px;top:${d.dataset.y}px`; });
    const el = document.getElementById('miMapInfo'); if (el) el.innerHTML = mapInfoHtml(b);
  };
  window.mainMapTap = function (ev, b) {   // 點的範圍不靠各自的圓，選離手指最近、30px 內的那一個（美術 10/30）
    const box = document.getElementById('miMap').getBoundingClientRect(), x = ev.clientX - box.left, y = ev.clientY - box.top;
    let best = -1, bd = 30;
    BOOK[b].data.map.forEach((p, i) => { const q = mapXY(p.lon, p.lat), d = Math.hypot(q.x - x, q.y - y); if (d <= bd) { bd = d; best = i; } });
    if (best >= 0) mainMapPick(b, best);
  };
  function mapHtml(b) {
    const P = BOOK[b].data.map;
    const dots = P.map((p, i) => { const q = mapXY(p.lon, p.lat), x = q.x.toFixed(1), y = q.y.toFixed(1); return `<div data-pi="${i}" data-x="${x}" data-y="${y}" style="${dotCss(i === mapSel)};left:${x}px;top:${y}px"></div>`; }).join('');
    return `<div id="miMap" style="position:relative;width:232px;height:302px;max-height:60vh;margin:8px auto 0" onclick="mainMapTap(event,'${b}')"><img src="notes/taiwan-map.svg" width="232" height="302" alt="台灣地圖" style="display:block">${dots}</div>
      <div style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">${P.map((p, i) => `<button onclick="mainMapPick('${b}',${i})">${esc(p.n)}</button>`).join('')}</div>
      <div id="miMapInfo" style="margin-top:8px">${mapInfoHtml(b)}</div>`;
  }
  // EXCHANGE_v2
  const CALC0 = { p: '10000', r: '2', y: '3' }; let calc = Object.assign({}, CALC0);   // 預設打開就是 600 和 612，和卡片對得起來
  const money = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  function calcText() {
    const num = (v, lo, hi) => { const x = parseFloat(String(v).replace(/,/g, '')); return isFinite(x) ? Math.min(hi, Math.max(lo, x)) : lo; };
    const p = num(calc.p, 0, 10000000), r = num(calc.r, 0, 20) / 100, y = Math.round(num(calc.y, 1, 50));
    const si = Math.round(p * r * y), ci = Math.round(p * (Math.pow(1 + r, y) - 1));
    return `${y} 年的利息\n單利：${money(si)} 元\n複利：${money(ci)} 元\n複利多 ${money(ci - si)} 元`;
  }
  window.mainCalc = function (el) {
    if (el && el.dataset.k in calc) calc[el.dataset.k] = el.value;
    const o = document.getElementById('miCalcOut'); if (o) o.textContent = calcText();
  };
  function calcHtml() {
    const box = (k, label, unit) => `<label style="display:flex;align-items:center;gap:6px;margin-top:6px"><span style="min-width:4.5em">${label}</span><input data-k="${k}" type="text" inputmode="decimal" value="${esc(calc[k])}" oninput="mainCalc(this)" style="flex:1;min-width:0;height:44px;box-sizing:border-box;font-size:16px;padding:0 10px;border-radius:10px;border:1px solid #cfe8f3"><span>${unit}</span></label>`;
    return `<div id="miCalc" style="margin-top:10px;padding:8px 10px;border-radius:12px;background:#fff">
      <b>🧮 小算盤</b><div class="muted" style="font-size:12px">只在這裡算，不會存起來。</div>
      ${box('p', '本金', '元')}${box('r', '年利率', '%')}${box('y', '年數', '年')}
      <div id="miCalcOut" style="margin-top:8px;white-space:pre-line">${esc(calcText())}</div></div>`;
  }
  window.mainBook = function (b, u, c) {
    const B = BOOK[b]; if (!B) return;
    if (b === 'exchange') calc = Object.assign({}, CALC0);   // 翻頁、收起：小算盤回到預設
    quiz = null; mapSel = -1; ord = null;   // 翻頁、收起：你來選、地圖的選擇、排排看（ORDER_v1）都清掉
    B.nb = u == null ? null : { u, c: c || 0 };
    if (B.nb && !B.data && !B.busy) {
      B.busy = true;
      fetch(B.file).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(j => { B.data = j && Array.isArray(j.units) ? j : null; if (!B.data) throw 0; })
        .catch(() => { B.nb = null; toast((b === 'shanhai' ? '山海筆記' : B.name) + '讀不到，等一下再試'); }).then(() => { B.busy = false; paintInfo(); });
    }
    paintInfo();
  };
  window.mainNotes = (u, c) => mainBook('shanhai', u, c);
  // ---------- ORDER_v1 排排看先後：把卡片上的事排出先後。排之前不顯示時間，排完才揭曉（學習策略 10/31）；只放記憶體，不計分、不存 ----------
  let ord = null, ordData = null, ordBusy = false;   // ord：{ b, set, pool: 打散後的順序, picked: [點過的] }
  const ORD_BOOK = { temple: '媽祖廟', church: '教會' };
  function ordShuffle(n) {   // 打散，但不會剛好是答案
    let a; do { a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } } while (n > 1 && a.every((x, i) => x === i));
    return a;
  }
  window.mainOrder = function (b, set) {   // set 沒給就是收起
    quiz = null; mapSel = -1; if (BOOK[b]) BOOK[b].nb = null;
    ord = set ? { b, set, pool: null, picked: [] } : null;
    if (ord && !ordData && !ordBusy) {
      ordBusy = true;
      fetch('notes/order.json').then(r => r.ok ? r.json() : Promise.reject(r.status)).then(j => { ordData = j && j.sets ? j : null; if (!ordData) throw 0; })
        .catch(() => { ord = null; toast('排排看讀不到，等一下再試'); }).then(() => { ordBusy = false; paintInfo(); });
    }
    paintInfo();
  };
  window.mainOrderPick = function (i) {   // 點下面的事放到下一格；點上面排好的拿回來。只換掉排排看那一塊，不重畫
    const Z = ord && ordData && ordData.sets[ord.set]; if (!Z || !ord.pool) return;
    const k = ord.picked.indexOf(i);
    if (k >= 0) ord.picked.splice(k, 1); else if (ord.picked.length < Z.items.length) ord.picked.push(i);
    const el = document.getElementById('miOrder'); if (el) el.innerHTML = orderBody();
  };
  const ordBtn = 'display:block;width:100%;min-height:44px;text-align:left;margin-top:6px';
  // 中文只在「，」後面換行（美術 10/31）：每段包 nowrap＋inline-block；太長的段（超過 11 字）照常換行，免得撐出按鈕，但專有名詞不拆開（美術 10/31：黑水溝）
  const ORD_KEEP = ['黑水溝', '湄洲', '西來庵', '總督府', '皇民化', '馬雅各', '巴克禮', '台灣府城教會報', '淡水禮拜堂', '公東教堂'];
  const ordTxt = e => String(e).split('，').map((t, i, a) => { const s = esc(t) + (i < a.length - 1 ? '，' : ''); return t.length <= 11 ? `<span style="white-space:nowrap;display:inline-block">${s}</span>` : ORD_KEEP.reduce((x, w) => x.split(w).join(`<span style="white-space:nowrap">${w}</span>`), s); }).join('');
  function orderBody() {
    const Z = ordData.sets[ord.set], n = Z.items.length, full = ord.picked.length === n, ok = full && ord.picked.every((x, i) => x === i);
    if (ok) {
      const row = x => `<div style="display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-bottom:1px dashed #d8d4ce">
        <span style="flex:none;padding:2px 8px;border-radius:10px;background:#f7f1e5;color:var(--c-nezumi-39);font-size:13px;font-weight:700">${esc(x.p)}</span>
        <div style="flex:1;min-width:0"><b>${esc(x.t)}</b><div>${ordTxt(x.e)}</div>${x.b === ord.b ? `<a class="tlink" href="javascript:void 0" onclick="mainBook('${x.b}',0,${x.c})">看第 ${x.c + 1} 張 →</a>` : `<div style="font-size:12px;color:var(--c-nezumi-39)">出自${ORD_BOOK[x.b]}第 ${x.c + 1} 張</div>`}</div></div>`;
      const more = ord.set !== 'mix' && OPEN.temple && OPEN.church ? `<button class="ghost" style="${ordBtn}" onclick="mainOrder('${ord.b}','mix')">再排一組：廟和教會一起</button>` : '';
      return `<div style="margin-top:6px"><b>排好了！</b>由早到晚是這樣：</div>${Z.items.map(row).join('')}
        ${Z.note ? `<div style="margin-top:8px">${esc(Z.note)}</div>` : ''}${more}
        <button class="ghost" style="${ordBtn}" onclick="mainOrder('${ord.b}','${ord.set}')">打散再排一次</button>`;
    }
    const slot = (k) => { const i = ord.picked[k]; return i == null ? `<div style="${ordBtn};box-sizing:border-box;padding:10px 12px;border:1.5px dashed #d8d4ce;border-radius:12px;color:#8a8580">${k + 1}.</div>`
      : `<button class="ghost" style="${ordBtn}" aria-label="第 ${k + 1} 個：${esc(Z.items[i].e)}，點了拿回來" onclick="mainOrderPick(${i})">${k + 1}. ${ordTxt(Z.items[i].e)}</button>`; };
    const left = ord.pool.filter(i => ord.picked.indexOf(i) < 0);
    return `<div style="margin-top:4px">${ord.set === 'mix' ? '廟和教會的事放在一起。' : ''}照發生的先後，從最早的開始點。</div>
      <div class="muted" style="font-size:12px">想換的話，點上面排好的就能拿回來。</div>
      ${Array.from({ length: n }, (_, k) => slot(k)).join('')}
      ${left.length ? `<div class="muted" style="margin-top:10px">還沒排的</div>${left.map(i => `<button style="${ordBtn}" onclick="mainOrderPick(${i})">${ordTxt(Z.items[i].e)}</button>`).join('')}` : ''}
      ${full ? '<div id="miOrderTry" role="status" style="margin-top:10px;padding:8px 10px;border-radius:12px;background:var(--c-kinari-95_13);color:#2f2a26"><b style="white-space:nowrap;display:inline-block">💭 再想想看。</b><span style="white-space:nowrap;display:inline-block">也可以回去翻翻卡片。</span></div>' : ''}`;
  }
  function orderHtml() {
    const t = ord.set === 'mix' ? '🧩 排排看先後・廟和教會一起' : '🧩 排排看先後';
    const head = `<div class="row" style="flex-wrap:nowrap"><b class="grow" style="flex:1 1 auto;min-width:0">${t}</b><button class="ghost" style="flex:none" onclick="mainOrder('${ord.b}')">收起</button></div>`;
    if (!ordData) return head + '<div class="muted" style="margin-top:4px">讀題目中…</div>';
    const Z = ordData.sets[ord.set]; if (!Z) return head;
    if (!ord.pool) ord.pool = ordShuffle(Z.items.length);
    return head + `<div id="miOrder">${orderBody()}</div>`;
  }
  function bookHtml(b) {
    const B = BOOK[b]; if (!bookOn(b)) return '';
    const box = s => `<div id="${B.id}" style="margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--c-white-97_4)">${s}</div>`, one = b !== 'shanhai', nb = B.nb;
    if (ord && ord.b === b && ORD_BOOK[b]) return box(orderHtml());   // ORDER_v1
    if (!nb) return box(`<div class="row"><b class="grow">${B.name}</b><button class="ghost" onclick="${one ? `mainBook('${b}',0,-1)` : 'mainNotes(-1)'}">打開</button></div>
      <div class="muted" style="margin-top:2px">${B.lead}</div>${ORD_BOOK[b] ? `<div class="row" style="margin-top:8px"><span class="grow">🧩 排排看先後</span><button class="ghost" onclick="mainOrder('${b}','${b}')">排排看</button></div>
      <div class="muted" style="margin-top:2px">把卡片上的事照時間排排看。</div>` : ''}`);
    if (!B.data) return box(`<b>${B.name}</b><div class="muted" style="margin-top:4px">讀${one ? '故事' : '筆記'}中…</div>`);
    const U = B.data.units;
    if (one && nb.c < 0) nb.c = festPick(S && S.today, B.data);   // 廟、教會只有一個單元：打開就是卡片，節期前後從那一張開始
    if (!one && (nb.u < 0 || !U[nb.u])) {
      const p = notesPick(S && S.today, U), pu = U[p.u];
      return box(`<div class="row"><b class="grow">📚 山海筆記</b><button class="ghost" onclick="mainNotes()">收起</button></div>
        <div class="muted" style="margin-top:6px">今天的推薦</div><button style="margin-top:4px" onclick="mainNotes(${p.u},${p.c})">${pu.ic} ${esc(pu.title)}・${esc(pu.cards[p.c].t)}</button>
        <div class="muted" style="margin-top:10px">全部單元</div>${U.map((x, u) => `<button class="ghost" style="margin:4px 4px 0 0" onclick="mainNotes(${u},0)">${x.ic} ${esc(x.title)}（${x.cards.length}）</button>`).join('')}`);
    }
    const tb = `style="flex:none${innerWidth <= 360 ? ';padding:10px 12px' : ''}"`;   // PARA_v1 標題列的按鈕
    const mapBtn = one && Array.isArray(B.data.map) && B.data.map.length ? `<button class="ghost" ${tb} onclick="mainMap('${b}')">台灣地圖</button>` : '';
    const cal = one ? calHtml(B.data.cal, S && S.today) : '';
    if (one && nb.map && mapBtn) return box(`<div class="row"><b class="grow">台灣地圖</b><button class="ghost" onclick="mainBook('${b}',0,0)">看卡片</button><button class="ghost" onclick="mainBook('${b}')">收起</button></div>${mapHtml(b)}`);
    const x = U[one ? 0 : nb.u], c = Math.max(0, Math.min(nb.c, x.cards.length - 1)), k = x.cards[c], last = c === x.cards.length - 1;
    const go = (cc, label, off) => `<button class="ghost" onclick="${one ? `mainBook('${b}',0,${cc})` : `mainNotes(${nb.u},${cc})`}"${off ? ' disabled' : ''}>${label}</button>`;
    const img = k.img && /^[a-z0-9-]+\.svg$/.test(k.img) ? `<img src="notes/${k.img}" alt="${esc(k.alt || k.t)}" style="width:100%;max-width:420px;display:block;margin:8px auto 0;border-radius:10px">` : '';   // 示意圖是單獨的 svg 檔，用 img 載（工程顧問 10/30）
    const tt = one ? `<div class="row" style="flex-wrap:nowrap"><b class="grow" style="flex:1 1 auto;min-width:0"><span style="white-space:nowrap;display:inline-block">${esc(x.title)}</span><span style="white-space:nowrap;display:inline-block">・${c + 1}／${x.cards.length}</span></b>${mapBtn}<button class="ghost" ${tb} onclick="mainBook('${b}')">收起</button></div>` : `<div class="row"><b class="grow">${x.ic} ${esc(x.title)}・${c + 1}／${x.cards.length}</b><button class="ghost" onclick="mainNotes(-1)">單元列表</button></div>`;   // PARA_v1：山海筆記已經開門，標題列逐字不變
    return box(`${tt}${cal}
      <div style="margin-top:6px"><b>${esc(k.t)}</b></div>${img}
      ${/* PARA_v1：核心句一段，空一行再接例子 */ String(k.b).split('\n').map((t, i) => `<div style="margin-top:${i ? 12 : 6}px">${esc(t)}</div>`).join('')}
      <div class="muted" style="margin-top:6px;font-size:12px">課本裡叫什麼：${esc(k.k)}</div>
      <div class="muted" style="font-size:11px">出處：${esc(k.src)}</div>${b === 'exchange' && k.calc ? calcHtml() : ''}${k.q && Array.isArray(k.q.o) ? quizHtml(b, c, k.q) : ''}
      ${last ? `<div class="speech" style="margin-top:10px">${esc(x.ask)}</div>` : ''}
      <div class="row" style="margin-top:8px">${go(c - 1, '◀ 上一張', !c)}<span class="grow"></span>${go(c + 1, '下一張 ▶', last)}</div>`);
  }
  const notesHtml = () => bookHtml('shanhai');
  // 列島的方位（爸爸 2026-10-26）：角度÷π，0 東、0.5 南、1 西、-0.5 北；她東、爸爸西、媽媽南、姐姐東北（爸爸 10/27 從北邊改過來）、姑姑西南，智慧島東南，新加入的家人依序用預留的五個位置
  const ISLE_DIR = { 爸爸: 1, 媽媽: 0.5, 姐姐: -0.25, 姑姑: 0.75 }, SPARE = [-0.5, -0.75, 0.38, -0.38, 0.88];
  let isles = null, herBg = null, herNm = null, loading = false, info = null, board = null, boardBusy = false;

  function met(k) { return local.get('mainMet:' + k) === '1'; }
  function meet(k) { local.set('mainMet:' + k, '1'); }
  function her() { return !ownMode() && !isFamily(); }
  const famKey = () => 'f' + (isles || []).findIndex(x => x.name === S.who.name);   // 家人自己的那座島
  function myIsle() { return ownMode() ? famKey() : 'her'; }   // 「回到」的那座島：家人觀看時是她的島
  const backLabel = () => isFamily() ? '回到' + (D.cfg && D.cfg.islandName || (typeof herIsle === 'function' ? herIsle() : '島上')) : '回到我的島';   // COPY55_v1：家人看她的島時用她的島名（文案審查 44、55）
  function isleList() {
    const herKnown = !ownMode() && D.cfg && D.cfg.islandName ? D.cfg.islandName : herNm && herNm.n ? herNm.n : '';   // ISLE_NAMES_v1：她自訂的島名（互訪開著才拿得到）
    const herName = herKnown || (typeof herIsle === 'function' ? herIsle() : '她的島');   // 拿不到島名：和 family.js 一樣照稱呼說關係「女兒的島」（工程顧問 10/29）
    const herCall = herKnown && herNm && herNm.c ? herKnown + '（' + herNm.c + '）' : herName;
    const out = [{ key: 'her', slot: 'her', a: 0, name: herName, label: herCall, mine: her(), bg: herBg || (D.cfg && !ownMode() ? D.cfg.bg : '') || 'sea' }];
    if (her() || (ownMode() && typeof wisdomOn === 'function' && wisdomOn())) out.push({ key: 'wisdom', slot: 'wisdom', a: 0.25, name: '智慧島' });   // FAMWIS_ISLE_v1：家人自己的島開了智慧島也畫（和渡船屋一致）
    let spare = 0;
    (isles || []).forEach((x, i) => {
      const mine = (ownMode() || isFamily()) && x.name === S.who.name;
      const a = ISLE_DIR[x.name] != null ? ISLE_DIR[x.name] : SPARE[spare++];
      if (a == null) return;
      out.push({ key: 'f' + i, slot: 'f' + i, a, name: mine && D.cfg && ownMode() ? D.cfg.islandName : x.islandName || (x.callMe || x.name) + '的島', label: !mine && x.islandName ? x.islandName + '（' + (x.callMe || x.name) + '）' : undefined, sub: x.open ? '' : '還沒開島', open: x.open, mine, bg: x.bg || 'sea', visit: !!x.visit && !mine, who: x.name });
    });
    return out;
  }
  // ---------- 島民輪流出任務 ISLE_QUEST_v1（爸爸 11/1；學習策略、美術、文案 102、工程顧問 11/1 審過） ----------
  // 一週輪值：一 阿台婆婆國文、二 阿黛阿嬤數學、三 沙沙船長 外文、四 阿黛阿嬤自然／社會（隔週）、五 高姨媽閱讀／家務（隔週）、六 阿台婆婆和家人一起動、日 Elisha 牧師音樂
  // 接了才算；學科、家務自己按「做了」；一起動（move 沒有 k、或 ex: 集章變多）、閱讀（k:'read'）、音樂（k:'art'）接了以後有紀錄就自動完成，後端會再驗一次
  // 完成送 1 個素材（matsOf 來源 'iq'，一天一次），事先不講謝禮；她寫的那句 ≤60 字，只有她自己看得到，經本機擔心過濾、不送 AI
  // 存檔 iq:日期 = { who, cat, took, base, done, note, src, c, help, at }；「看過」只記本機；家人島第一版只開週五～日；家人碼、訪客沒有
  const IQ_ROTA = [['church', 'music'], ['hall', 'chi'], ['exchange', 'math'], ['port', 'eng'], ['exchange', ['sci', 'soc']], ['temple', ['read', 'chore']], ['hall', 'fam']];   // 索引是星期：0 週日
  const IQ_FAM = ['read', 'chore', 'fam', 'music'];   // 家人島第一版只有這四類（工程顧問 11/1：家人版不能出現讀書、科）
  const IQ_LINES = {   // 任務句輪替（任務句_草稿.md，學習策略、文案 102 審過）：學科是換一種讀法、講給島民聽，不是多讀多少
    chi: ['讀一段文言文，用白話講成一個小故事給婆婆聽。', '找一句古人寫得好的句子，說說好在哪裡。', '挑一個成語，把它背後的故事講給婆婆聽。', '讀一篇課文裡的一小段，換成你自己的話說一遍。', '找一個常寫錯的字，說說你怎麼分清楚。', '讀一首短詩，跟婆婆說它讓你想到什麼。', '讀兩段短文，先各用一句話說說在講什麼，再跟婆婆說它們哪裡不一樣。'],   // 最後一句：爸爸 11/1 說雙文本比對題組還卡，國文串 11/1 12:57 擬、文案 13:08 潤
    math: ['挑一題錯過的題目，把你現在的解法講給阿嬤聽。', '找一題你會的，換一種方法再算一次。', '一題算完，回頭檢查一個最容易算錯的地方。', '把一個公式用自己的話說出它在算什麼。', '畫一張圖，把一題應用題的關係畫出來。', '挑一題，只說第一步要做什麼就好。'],
    sci: ['找一個課本裡的現象，用生活裡的例子說給阿嬤聽。', '挑一個實驗，說說每一步為什麼要這樣做。', '畫一張小圖，把一個循環或流程畫出來。'],
    soc: ['用一條時間線，整理一段歷史的先後。', '找一張地圖，說說兩個地方的差別在哪裡。', '把一個名詞，用一句白話解釋給阿嬤聽。'],
    eng: ['聽一首英文歌，挑一句你喜歡的唱給我聽。', '看一段短片，學一個片裡用到的說法。', '找一個英文單字，說說它和中文哪裡不一樣。', '用英文寫一句今天發生的事。', '念一小段英文，錄給自己聽聽看。', '把一個常用的英文句子，換三種說法。'],
    read: ['讀完一篇，用一句話告訴高姨媽在講什麼。', '找一段你喜歡的，念給家人聽。', '讀一段，說說裡面你最在意的那個人。', '讀完一篇，想一個你想問作者的問題。'],
    chore: ['幫忙收一次碗筷。', '把自己的桌面整理乾淨。', '幫家人摺一次衣服。', '倒一次垃圾，順便把能回收的分出來。'],
    fam: ['找一位家人或朋友，一起出去散步一圈。', '和家人一起騎一段腳踏車。', '和家人打一場球，誰贏都可以。', '和家人一起做一套伸展操。', '和家人去爬一段樓梯或小山坡。', '和家人一起去買個東西，走路去。'],
    music: ['練一小段你正在學的曲子。', '聽一首沒聽過的曲子，說說它像什麼天氣。', '哼一段旋律，想想它是快還是慢。', '找一首你小時候喜歡的歌，再聽一次。', '跟著一首歌打拍子，數數看是幾拍。', '選一首歌，送給今天的心情。'] };
  const IQ_ASK = { chi: '婆婆在聽喔，你是怎麼讀懂的？', math: '阿嬤想聽，你是怎麼想的？', sci: '說給阿嬤聽聽，你是怎麼整理的？', soc: '說給阿嬤聽聽，你是怎麼整理的？', eng: 'Tell me！你學到了什麼？', read: '跟高姨媽說說，做起來怎麼樣？', chore: '跟高姨媽說說，做起來怎麼樣？', fam: '今天和誰一起動的呀？', music: '願意跟我說說，聽起來怎麼樣嗎？' };
  const IQ_TOOK = { hall: '好，有空再說給婆婆聽。', exchange: '好，什麼時候做都可以。', port: 'OK！Take your time.', temple: '好，不急，慢慢來。', church: '好，做完想說的話，再跟我說。' };   // 接了以後（文案 102，11/1 03:24）
  const IQ_REPLY = { chi: ['謝謝你講給婆婆聽。', '好聽，婆婆記住了。'], math: ['謝謝你說給阿嬤聽。', '嗯，你這樣一講，阿嬤也跟上了。'], sci: ['謝謝你，阿嬤又多知道一件事。', '原來如此，阿嬤又學到了。'], soc: ['謝謝你，阿嬤又多知道一件事。', '原來如此，阿嬤又學到了。'],
    eng: ['Thanks！今天也學了一點。', 'Nice！這個我也要學起來。'], read: ['辛苦了，謝謝你。', '謝謝你跟我說。'], chore: ['辛苦了，謝謝你。', '真好，家裡因為你更舒服了。'], fam: ['一起動最開心。', '有家人陪，路都變短了。'], music: ['謝謝你分享。', '音樂讓今天溫柔了一點。'] };   // [沒寫時, 有寫時]
  const IQ_SAY = { hall: '跟婆婆說一句', exchange: '跟阿嬤說一句', port: '跟沙沙船長說一句', temple: '跟高姨媽說一句', church: '跟牧師說一句' };   // 自動完成後補一句
  const IQ_AUTO_ONLY = { music: '接了以後，到「音樂廳」開始計時（練琴、上課、聽音樂會、排練都算），這裡就會自己完成。', read: '接了以後，用「⏱️ 閱讀計時」計時，這裡就會自己完成。' };   // 文案 102（11/1 04:39）；音樂那句照 App 實際：音樂廳四張卡都記 k:'art'，不是只有畫畫那張。閱讀那句的卡名靠 App 主工作串的「讀書計時→閱讀計時」改名先上
  // 隱私小字：字詞比對那條路寄不寄信看後端 getState.concernMail（CONCERN_LOCAL_MAIL，工程顧問 11/3）；開＝文案 102 短版，關／舊後端沒給＝文案 151（和 PORT_NOTE 關版同一句）
  const IQ_HINT_ON = '在 App 裡只有你自己看得到；寫到讓人擔心的話，' + (typeof GUARDIAN_ !== 'undefined' ? GUARDIAN_ : '家人') + '會收到提醒（不含你寫的字）。';   // 稱謂用 index.html 的 GUARDIAN_，沒有就寫家人（美術 11/8）
  const IQ_HINT_OFF = '在 App 裡只有你自己看得到；寫到讓人擔心的話，畫面上會出現輔導室、1925 安心專線這些可以找人聊聊的方式，不會通知任何人。';
  const iqHint = () => (S && S.concernMail === true ? IQ_HINT_ON : IQ_HINT_OFF);
  let iqUi = null;   // 'skip' 這次先不要｜'write' 輸入框打開｜'say' 自動完成後補一句（只放記憶體，不存）
  function iqIsoWeek(s) { const p = s.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2])); d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7)); const y1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 4)); return 1 + Math.round(((d - y1) / 864e5 - 3 + ((y1.getUTCDay() + 6) % 7)) / 7); }   // ISO 週數，和 Code.gs 的 isoWeek_ 一樣
  function iqOn() { return !!(S && S.iqOk && S.today && S.save) && !isFamily() && (ownMode() || her()); }   // 舊後端沒有 iqOk 就整個不出現；家人碼看她的島不出現
  function iqRota(date) {   // 當天輪到誰、哪一類（和 Code.gs 的 iqRota_ 一樣算）
    const p = date.split('-').map(Number), r = IQ_ROTA[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()], w = iqIsoWeek(date), alt = Array.isArray(r[1]);
    return { who: r[0], cat: alt ? r[1][w % 2] : r[1], n: alt ? Math.floor(w / 2) : w };
  }
  function iqToday() {
    if (!iqOn()) return null;
    const r = iqRota(S.today); if (ownMode() && IQ_FAM.indexOf(r.cat) < 0) return null;
    if (r.who === 'exchange' && !OPEN.exchange) { r.who = 'hall'; r.sub = 1; }   // 交易所還沒開（和名牌畫灰色「準備中」同一個條件）：週二、週四改由婆婆出，科目照排；開張那天起自動換回阿嬤（工程顧問 11/8）
    const L = IQ_LINES[r.cat]; return { who: r.who, cat: r.cat, sub: r.sub, line: iqT(r, L[r.n % L.length]) };
  }
  const iqT = (q, t) => (q && q.sub ? String(t).replace(/阿嬤/g, '婆婆') : t);   // 婆婆代班時，句子裡的「阿嬤」改叫「婆婆」
  const iqRec = () => S.save['iq:' + S.today] || null;
  function iqBadge(k) { const q = iqToday(); if (!q || q.who !== k) return null; const r = iqRec(); if (r && r.done) return null; return (r && r.took) || local.get('iqSeen:' + S.today) === '1' ? 'seen' : 'new'; }
  function iqSync() { if (window.MainIsle3D && MainIsle3D.setPlaces) MainIsle3D.setPlaces(places()); }
  function iqSave(part, data) { const key = 'iq:' + S.today; S.save[key] = Object.assign({}, S.save[key] || {}, data); queueSave(key, 'saveIq', S.today, part, data); flush().then(() => { if (info && info.kind === 'place') paintInfo(); }).catch(() => {}); D = derive(S); }   // 馬上送，接了和做了不會互相蓋掉；送完重畫一次（後端可能補上 help）
  function iqAuto(r, cat) {   // 接了以後的紀錄才算：end 要在 took 之後；一起動也看 ex: 集章有沒有比接的時候多
    const list = ((S.save['move:' + S.today] || {}).list || []).filter(m => (m.end || 0) > r.took);
    if (cat === 'music') return list.some(m => m.k === 'art');
    if (cat === 'read') return list.some(m => m.k === 'read');
    if (cat === 'fam') return list.some(m => !m.k) || (S.save['ex:' + S.today] ? 1 : 0) > (r.base || 0);
    return false;
  }
  // 信封小圖（美術 11/1 02:06、03:25、04:01）：256×128 一張（2 倍解析度），左半封著（washi 底、sumi 框、hinoki 封口、山吹封蠟），右半打開（封口翻上、沒封蠟、框 nezumi）；2D 泡泡和 3D 名牌共用
  let iqEnv = null;   // 11/8：任務泡泡前面的信封小圖拿掉（美術 11/3），信封只畫在 3D 名牌上
  function iqEnvCanvas() {
    if (iqEnv) return iqEnv;
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.scale(2, 2);
    // 美術 11/1 04:25：sumi 外框 4px（畫面）→ 2 倍 canvas 上 6.4；外框外面再一圈 washi #fffdf8 外暈（約 2px），白天晚上同一張，夜色裡輪廓才撐得出來
    const LW = 3.2, HALO = LW * 2;
    const bodyPath = ox => { g.beginPath(); if (g.roundRect) g.roundRect(ox + 8, 20, 48, 34, 4); else g.rect(ox + 8, 20, 48, 34); };
    const flapPath = (ox, up) => { g.beginPath(); g.moveTo(ox + 8, 22); g.lineTo(ox + 32, up ? 6 : 40); g.lineTo(ox + 56, 22); g.closePath(); };
    const halo = (ox, up) => { g.strokeStyle = '#fffdf8'; g.lineWidth = HALO; g.lineJoin = 'round'; bodyPath(ox); g.stroke(); flapPath(ox, up); g.stroke(); };
    const body = (ox, line) => { g.fillStyle = '#fffdf8'; g.strokeStyle = line; g.lineWidth = LW; g.lineJoin = 'round'; bodyPath(ox); g.fill(); g.stroke(); };
    halo(0, false); body(0, '#2f2a26'); g.fillStyle = '#c9a273'; g.strokeStyle = '#2f2a26'; flapPath(0, false); g.fill(); g.stroke();
    g.fillStyle = '#f0a830'; g.beginPath(); g.arc(32, 38, 5, 0, Math.PI * 2); g.fill();
    halo(64, true); body(64, '#5f5a55'); g.fillStyle = '#c9a273'; g.strokeStyle = '#5f5a55'; flapPath(64, true); g.fill(); g.stroke();
    g.lineWidth = 2.4; g.beginPath(); g.moveTo(74, 24); g.lineTo(96, 40); g.lineTo(118, 24); g.stroke();
    return (iqEnv = c);
  }
  function iqWrap(t) { return (String(t == null ? '' : t).match(/[^，、。・！？]*[，、。・！？]?/g) || []).filter(Boolean).map(x => x.length <= 15 ? `<span style="display:inline-block;max-width:100%">${esc(x)}</span>` : esc(x)).join(''); }   // 只在標點後面換行（美術 11/1 03:25）：短段用 inline-block，放得下就整段一起換行，放不下（美術 04:25：320 寬 15 字會超出泡泡）就在段內折，不溢出；超過 15 字的一段照常折
  function iqHtml(k) {   // null：今天沒有這位島民的任務（或她按了下次吧），照常打招呼
    const q = iqToday(); if (!q || q.who !== k) return null;
    const r = iqRec(), bub = (ic, t) => `<div class="speech" style="margin-top:8px;text-wrap:balance">${ic ? ic + ' ' : ''}${t}</div>`;   // text-wrap:balance：折兩行時長度接近，不會剩一個字（美術 11/1 04:39；舊瀏覽器自動忽略）
    const btn = (t, fn, ghost) => `<button${ghost ? ' class="ghost"' : ''} style="min-height:44px;margin:8px 8px 0 0" onclick="${fn}">${t}</button>`;
    const box = (fn, label) => `<textarea id="iqNote" maxlength="60" rows="2" style="width:100%;box-sizing:border-box;margin-top:8px"></textarea><div class="muted" style="font-size:12px;margin-top:4px">${iqWrap(iqHint())}</div><div>${btn(label, fn)}</div>`;
    if (r && r.done) {
      const mat = typeof iqMat === 'function' ? iqMat(S.today) : null, m = mat && typeof MATS !== 'undefined' ? MATS[mat] : null, rep = iqT(q, IQ_REPLY[q.cat][r.note ? 1 : 0]);
      return bub('', (r.note ? `「${iqWrap(r.note)}」<br>` : '') + iqWrap(rep))
        + (r.help ? `<div class="muted" style="margin-top:6px">${esc(r.help)}</div>` : '')
        + (m ? `<div style="font-size:12px;color:var(--c-nezumi-39);margin-top:4px">（收到 1 個 ${m.ic} ${esc(m.n)}）</div>` : '')
        + (r.note || r.src !== 'auto' ? '' : iqUi === 'say' ? bub('', iqWrap(iqT(q, IQ_ASK[q.cat]))) + box('iqNoteSave()', '做了') : `<div>${btn(IQ_SAY[k], "iqOpen('say')", 1)}</div>`);
    }
    if (r && r.took) {
      if (iqAuto(r, q.cat)) { iqSave('done', { done: Date.now(), src: 'auto' }); setTimeout(iqSync, 0); return iqHtml(k); }   // 接了以後有紀錄：自動完成
      if (iqUi === 'write') return bub('', iqWrap(iqT(q, IQ_ASK[q.cat]))) + box('iqDone()', '做了');
      if (IQ_AUTO_ONLY[q.cat]) return bub('', iqWrap(IQ_TOOK[k])) + `<div style="font-size:12px;color:var(--c-nezumi-39);margin-top:6px">${iqWrap(IQ_AUTO_ONLY[q.cat])}</div>`;   // 音樂、閱讀只能自動完成，不給「做了」（工程顧問 11/1 04:26；後端同樣擋）
      return bub('', iqWrap(IQ_TOOK[k])) + `<div>${btn('做了', "iqOpen('write')")}</div>`;
    }
    if (iqUi === 'skip') return null;
    if (local.get('iqSeen:' + S.today) !== '1') { local.set('iqSeen:' + S.today, '1'); setTimeout(iqSync, 0); }   // 看過了：3D 的信封換成打開的
    return bub('', iqWrap(q.line)) + `<div>${btn('好，我來', 'iqTake()')}${btn('下次吧', 'iqSkip()', 1)}</div>`;
  }
  const iqText = () => { const el = document.getElementById('iqNote'); return el ? el.value.replace(/\s+/g, ' ').trim().slice(0, 60) : ''; };
  window.iqTake = function () { const q = iqToday(), r = iqRec(); if (!q || (r && r.took)) return; iqSave('take', { who: q.who, cat: q.cat, took: Date.now(), base: S.save['ex:' + S.today] ? 1 : 0 }); iqUi = null; iqSync(); paintInfo(); };
  window.iqSkip = function () { iqUi = 'skip'; paintInfo(); };
  window.iqOpen = function (m) { iqUi = m; paintInfo(); const el = document.getElementById('iqNote'); if (el) el.focus(); };
  window.iqDone = function () { const r = iqRec(); if (!r || !r.took || r.done) return; const note = iqText(); iqSave('done', Object.assign({ done: Date.now(), src: 'press' }, note ? { note } : {})); iqUi = null; iqSync(); paintInfo(); };
  window.iqNoteSave = function () { const r = iqRec(); if (!r || !r.took) return; const note = iqText(); if (note) iqSave('note', { note }); iqUi = null; paintInfo(); };
  function places() {
    const o = {};
    Object.keys(KEEPER).forEach(k => { const kp = KEEPER[k]; o[k] = OPEN[k] ? { name: kp.place, sub: (kp.ic ? kp.ic + ' ' : '') + kp.name } : { name: kp.place, sub: '準備中', closed: 1 }; const q = iqBadge(k); if (q) o[k].quest = q; });   // ISLE_QUEST_v1：今天輪到的島民名牌上有信封
    return o;
  }
  function sail(fn) {   // 搭飛船：轉場一兩秒（工程顧問建議）
    const o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:60;background:rgba(207,232,243,.92);display:flex;align-items:center;justify-content:center;font-size:22px';
    o.innerHTML = '<div style="text-align:center"><div style="font-size:48px">🎈</div>起飛囉…</div>';
    document.body.appendChild(o);
    setTimeout(() => { o.remove(); fn(); }, 1200);
  }
  window.mainSail = function (key) {
    if (key === myIsle()) return sail(() => go('home'));
    if (isFamily() && key === famKey()) return sail(() => famOwnSwitch(true));
    if (key === 'her') return sail(() => ownMode() ? famOwnSwitch(false) : go('home'));
    if (key === 'wisdom') return sail(() => go('wisdom'));
    const fv = isleList().find(x => x.key === key && x.visit);   // 互訪（11/6）：島主開放參觀的家人島，只能看
    if (fv && typeof openFamVisit === 'function') return sail(() => openFamVisit(fv.who));
  };
  window.mainFocus = function (key) { if (window.MainIsle3D && MainIsle3D.focus) MainIsle3D.focus(key); mainInfo('isle', key); };   // 點下面的島名：鏡頭轉過去（工程顧問 10/27）
  function mapScroll_(id) {   // MAPSCROLL_v1：手機上 3D 地圖吃單指滑動，點了以後說明卡不在畫面內就捲進來
    const el = document.getElementById(id); if (!el) return;
    const r = el.getBoundingClientRect(), h = window.innerHeight || document.documentElement.clientHeight;
    if (r.top >= 0 && r.bottom <= h) return;
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }
  window.mainInfo = function (kind, key, greeted) {
    iqUi = null;   // ISLE_QUEST_v1：換一個地方看（或再點一次島民），下次吧、打開的輸入框都重來
    ord = null;   // ORDER_v1：換地方就清掉
    info = { kind, key, first: kind === 'place' && !met(key) && !greeted };   // greeted：港口的招呼卡已經說過第一次的台詞   // 第一次見面要在 meet() 之前記下來，才會說第一次的台詞
    if (info.first) meet(key);
    if (kind === 'place' && key === 'hall') loadBoard();
    paintInfo();
    mapScroll_('miInfo');   // MAPSCROLL_v1
  };

  // ---------- 玉山聚會所的公告（2b-2）：只在點聚會所時讀 ----------
  const canPost = () => ownMode() || isFamily();   // 家人「我的島」和「看她的島」都可以貼；她只能看
  window.mainBoardNow = () => board && { items: (board.items || []).map(x => Object.assign({}, x)) };   // DAYLOG_v1：「這一天做了什麼」沿用已讀過的公告（唯讀複本）
  function loadBoard() {
    if (boardBusy) return;
    boardBusy = true;
    call('getBoard').then(r => { board = r || { items: [], left: 0 }; }).catch(e => { board = board || { items: [], left: 0 }; toast('公告讀不到：' + (e.message || e)); })
      .then(() => { boardBusy = false; paintInfo(); });
  }
  window.hallPost = function () {
    const el = document.getElementById('hallText'), text = el ? el.value.trim() : '';
    if (!text || boardBusy) return;
    boardBusy = true;
    call('postBoard', text).then(r => { board = r; toast('貼好了'); }).catch(e => toast(e.message || String(e)))
      .then(() => { boardBusy = false; paintInfo(); });
  };
  window.hallDel = function (id) {
    if (boardBusy || !confirm('要刪掉這則公告嗎？刪掉就找不回來了。')) return;
    boardBusy = true;
    call('delBoard', id).then(r => { board = r; }).catch(e => toast(e.message || String(e)))
      .then(() => { boardBusy = false; paintInfo(); });
  };
  function boardHtml() {
    if (!board) return '<div class="muted" style="margin-top:8px">讀公告中…</div>';
    const list = board.items.length ? board.items.map(x => `<div style="margin-top:10px;padding-top:8px;border-top:1px solid #eee">
        <div class="row"><b class="grow">${esc(x.name)}</b><span class="muted">${esc(String(x.at).slice(5))}</span></div>
        <div style="white-space:pre-wrap;word-break:break-word">${esc(x.text)}</div>
        ${x.mine ? `<button class="ghost" style="margin-top:4px" data-id="${esc(x.id)}" onclick="hallDel(this.dataset.id)">刪掉</button>` : ''}</div>`).join('')
      : '<div class="muted" style="margin-top:8px">還沒有人貼公告。</div>';
    if (!canPost()) return `<h3 style="margin:12px 0 0">📌 公告</h3>${list}`;
    const full = board.left <= 0;
    return `<h3 style="margin:12px 0 0">📌 公告</h3>
      <div style="margin-top:8px"><textarea id="hallText" maxlength="100" rows="2" style="width:100%" placeholder="想跟大家說什麼？（最多 100 字）"${full ? ' disabled' : ''}></textarea>
      <div class="row"><span class="muted grow">${full ? '今天已經貼了 3 則，明天再來吧。' : '今天還可以貼 ' + board.left + ' 則'}</span><button onclick="hallPost()"${full ? ' disabled' : ''}>貼上</button></div></div>${list}`;
  }

  function keeperCard(k, first) {
    const kp = OPEN[k] && KEEPER[k].open ? Object.assign({}, KEEPER[k], KEEPER[k].open) : KEEPER[k]; if (first === undefined) first = !met(k);   // 開門以後換開門的台詞
    const grand = kp.firstGrand && isFamily() && S.who && S.who.name === '姐姐';
    const line = first || !kp.hello ? (kp.firstHer && !canPost() ? kp.firstHer : grand ? kp.firstGrand : kp.first) : kp.hello[daySeed() % kp.hello.length];
    const iq = iqHtml(k);   // ISLE_QUEST_v1：今天輪到這位島民出任務時，招呼換成任務（null 就照常打招呼）
    return `<div class="resident"><span class="avatar">${kpFace(kp)}</span><div><b>${esc(kp.name)}</b><div class="muted">${iqWrap(kp.intro.indexOf(kp.role) >= 0 ? kp.intro : kp.role + '・' + kp.intro)}</div></div></div>
      ${iq != null ? iq : `<div class="speech" style="margin-top:8px">${esc(line)}</div>`}`;
  }
  function ferryRows() {   // 爸爸 10/28：自己的島、主島、智慧島、其他家人的島（她是家人之一）
    const L = isleList(), btn = (key, label) => `<button class="ghost" style="margin:4px 4px 0 0" onclick="mainSail('${key}')">🎈 ${esc(label)}</button>`;
    const own = her() ? L.find(x => x.key === 'her') : L.find(x => x.key === famKey() && x.open);
    const out = [];
    if (own) out.push(btn(own.key, '我的島'));
    out.push(`<button class="ghost" style="margin:4px 4px 0 0" disabled>⛰️ 主島（你在這裡）</button>`);
    if (her() || (typeof wisdomOn === 'function' && wisdomOn())) out.push(btn('wisdom', '智慧島'));
    L.filter(x => x !== own && (x.key === 'her' || x.visit)).forEach(x => out.push(btn(x.key, x.label || x.name)));
    return out.join('');
  }
  // COINBOOK_v1 自己的島幣帳本：只有島主（她，或家人在自己的島）看得到
  function coinBtn() {
    if (isFamily() || typeof viewCoins !== 'function') return '';
    return `<div style="margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--c-white-97_4)"><div class="row"><b class="grow">🪙 我的島幣帳本</b><button class="ghost" onclick="coinFrom='mainisle';go('coins')">打開</button></div>
      <div class="muted" style="margin-top:2px">看看自己的島幣從哪裡來、去了哪裡，也可以訂一個存錢目標。</div></div>`;
  }
  // ---------- WEEKBUY_v1 交易所「🍂 阿嬤的本週收購」（交易所設計串 11/14，文案 223、250 定稿；爸爸 11/20 選 A）----------
  // 每個星期一換一張單（後端算，getState 帶 weekBuy），2～3 道比平常多 1～2 枚；賣出和平常收購共用每天上限。只有她自己看得到：不推、不紅點、不倒數、不排行。
  let wbBusy = false, wbSay = '';
  const wbLs = (k, v) => { try { if (v === undefined) return localStorage.getItem('wb:' + k); localStorage.setItem('wb:' + k, v); } catch (e) { return null; } };
  function wbHtml() {
    if (!her() || typeof wbOn !== 'function' || !wbOn()) return '';
    const W = S.weekBuy, left = Math.max(0, (typeof sellCap === 'function' ? sellCap() : 0) - D.shop.soldToday);
    const rows = W.items.map(x => {
      const d = DISHES.filter(y => y.id === x.dish)[0]; if (!d) return '';
      const have = (D.mats && D.mats.left && D.mats.left[x.dish]) || 0, can = have > 0 && x.price <= left && !wbBusy;
      return `<div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid #e9dcc4;min-width:0"><span style="font-size:22px">${d.ic}</span>
        <span style="flex:1;min-width:0;font-size:15px;line-height:1.3">${esc(d.n)}${have ? '<span class="muted" style="font-size:12px"> ×' + have + '</span>' : ''}<br><span class="muted" style="font-size:12px">平常 ${DISH_PRICE[x.dish]}</span></span>
        <b style="font-size:16px;white-space:nowrap">🪙 ${x.price}</b>
        ${have ? `<button class="ghost" style="min-height:44px;padding:0 14px;white-space:nowrap" ${can ? '' : 'disabled'} onclick="wbSell('${x.dish}')">賣一個</button>` : '<button disabled style="min-height:44px;padding:0 14px;white-space:nowrap;background:var(--c-kinari-95_13);color:#5f5a55;border:1px dashed #d8d4ce;border-radius:12px">手邊沒有</button>'}</div>`;
    }).join('');
    const none = W.items.every(x => !((D.mats && D.mats.left && D.mats.left[x.dish]) || 0));
    const intro = wbLs('intro') ? '' : `<div class="speech" style="margin-top:6px;font-size:14px">每個星期一，阿嬤會換一張收購單。季節不一樣，大家想要的東西就不一樣；想要的人多，阿嬤就願意多付一點。<div style="margin-top:6px"><button class="ghost" style="min-height:44px" onclick="wbLs2('intro','1')">知道了</button></div></div>`;
    const say = wbSay ? `<div class="speech" style="margin-top:6px;font-size:14px">${esc(wbSay)}</div>` : none ? '<div class="speech" style="margin-top:6px;font-size:14px">這週單子上的料理，你手邊剛好沒有。沒關係，下週會換一張。</div>' : '';
    return `<div style="margin-top:10px;padding:10px 12px;border-radius:14px;background:#f7f1e5" id="wbBox"><div style="font-size:16px;font-weight:700">🍂 阿嬤的本週收購</div>
      <div class="muted" style="font-size:13px;margin-top:2px">${esc(W.say)}</div>${intro}${say}<div style="margin-top:6px">${rows}</div>
      <div class="muted" style="font-size:12px;margin-top:4px">${left > 0 ? '和平常一樣，賣料理一天能拿到的島幣有上限；今天還可以再拿到 🪙 ' + left + '。' : '和平常一樣，賣料理一天能拿到的島幣有上限；今天的已經到了，明天會恢復。'}</div></div>`;   // 文案 250 追記定稿
  }
  function wbPaint() { const el = document.getElementById('wbBox'); if (el) el.outerHTML = wbHtml(); }
  window.wbLs2 = function (k, v) { wbLs(k, v); wbPaint(); };
  window.wbSell = async function (dish) {
    if (wbBusy || !S.weekBuy) return; wbBusy = true; wbSay = ''; wbPaint();
    const rid = 'w' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    try { await flush(); S = await call('sellWeekBuy', dish, S.weekBuy.mon, rid, D.coins); D = derive(S); wbSay = '謝謝，剛好有人在等這一道。'; }
    catch (e) { wbSay = String(e.message || e); }
    wbBusy = false; wbPaint();
  };
  // ---------- BANK_ETF_v1 交易所：阿嬤的銀行、阿嬤的股票（主島串 11/12；畫面文字 交易所設計串、文案 213 定稿）----------
  // 只給她自己（家人碼、家人自己的島都不畫；家人島版 12/1）。價錢只在這一頁：不推、不紅點、不排行；漲跌不用紅綠。
  // 帳都用 index.html 的 finCalc_（和後端 ledger_ 同一段）；成交、補登都在後端，這裡只送枚數。
  let finTab = '', finCf = null, finMsg = '', finBusy = false, finSay = '';
  const FIN_SAY = ['漲跌每天都有，看久一點才看得清楚。', '先想好這筆錢多久不用，再決定放多少。', '分散、放得久、不借錢，這三件事比猜漲跌重要。', '買之前先想好為什麼買，這就是在練習。'];
  const FIN_INTRO = {
    bank: '這是阿嬤的銀行。島幣存進來，每個星期一算一次利息，隨時都能領出來，不會變少。遊戲裡的利率故意調得比較高，一週 0.5%，讓你看得到複利；真實銀行的定期存款大約一年 1～2%，活期更低。',
    etf: '這裡可以用島幣買一種追蹤台灣市值最大 50 家公司的 ETF，買賣用前一天的收盤價，這一頁的價錢每個星期一更新一次。它會漲也會跌，沒有人能保證。先想好這筆錢多久不用，再決定要放多少。這裡只是用來練習，不是建議你買哪一種。' };
  const finLs = (k, v) => { try { if (v === undefined) return localStorage.getItem('fin:' + k); localStorage.setItem('fin:' + k, v); } catch (e) { return null; } };
  const finMk = () => S.market || { px: [], div: [] };
  const finF = () => D.fin || finCalc_(S.save || {}, S.today, finMk().px, finMk().div);
  const finMon = () => finDay_(S.today, 1 - finWd_(S.today));
  const finUnits = u => (Math.floor(u / 10000) / 100).toFixed(2);
  const finD = d => { const p = d.split('-'); return (+p[1]) + '/' + (+p[2]); };
  // 美術 11/12：一個畫面只有一顆實心鈕；選中的分頁是淡紫底＋2px 紫框＋✓；不能按的一律 off（生成色底、鼠灰字、虛線框，字對比 ≥ 4.5:1），不用透明度
  const FIN_OFF = 'background:#f7f1e5;color:#5f5a55;border:1px dashed #d8d4ce;opacity:1';
  const finBtn = (t, on, dis, kind) => `<button class="${(kind === 1 || kind === 'sel') && !dis ? '' : 'ghost'}" style="min-height:44px;white-space:nowrap;padding:0 8px;${kind === 'sel' || kind === 0 ? 'font-size:14px;' : ''}${dis ? FIN_OFF : ''}"${dis ? ' disabled' : ''}${kind === 'sel' ? ' aria-current="page"' : ''} onclick="${on}">${t}</button>`;   // ICON_OFF_v1 第九節：分頁選中＝實心＋aria-current
  const finNarrow = () => (window.innerWidth || 400) <= 360;   // 美術 11/12：≤360 寬時分頁拿掉圖示、三顆按鈕字 14px
  const finRow = (n, html) => { if (n === 3 && finNarrow()) html = html.replace(/style="min-height:44px;/g, 'style="min-height:44px;font-size:14px;'); return `<div style="display:grid;grid-template-columns:repeat(${n},minmax(0,1fr));gap:8px;margin-top:8px">${html}</div>`; };
  const finIn = (id, ph) => `<input id="${id}" type="number" inputmode="numeric" min="1" step="1" placeholder="${ph}" style="width:100%;min-height:44px;margin-top:8px">`;
  const finVal = id => { const el = document.getElementById(id), n = el ? Number(el.value) : NaN; return Math.floor(n) === n && n >= 1 ? n : 0; };
  function finIntro(k) {
    if (finLs('intro:' + k)) return '';
    return `<div style="margin-top:8px;padding:8px 10px;border-radius:12px;background:var(--c-kinari-94_7)"><b>🧮 阿黛阿嬤</b><div style="margin-top:4px">${FIN_INTRO[k]}</div>
      <div class="row" style="margin-top:6px"><button class="ghost" style="min-height:44px" onclick="finIntroOk('${k}')">知道了</button></div></div>`;
  }
  function finBankHtml() {
    const F = finF(), bal = F.bal, mon = finMon(), lastInt = F.hist.filter(h => h[1] === 'int' && h[0] === mon).reduce((a, h) => a + h[2], 0);
    const room = Math.max(0, Math.floor((FIN_IN_MAX_ - bal) / 10)), rec = F.hist.slice(-6).reverse();
    const t = n => (n / 10).toFixed(1).replace(/\.0$/, '');
    return `<h3 style="margin-top:12px">🏦 阿嬤的銀行</h3>${finIntro('bank')}
      <div style="margin-top:6px"><b>存款 ${t(bal)} 枚・上週利息 ${t(lastInt)} 枚</b></div>
      ${finIn('finBankN', '幾枚')}
      <div class="muted" style="font-size:12px;margin-top:4px">最多存到 500 枚，現在還能存 ${room} 枚。</div>
      ${finRow(3, finBtn('存入', 'finBank(\'in\')', finBusy || !room, 1) + finBtn('領出', 'finBank(\'out\')', finBusy || bal < 10) + finBtn('全部領出', 'finBank(\'all\')', finBusy || bal < 10))}
      ${finMsg ? `<div style="margin-top:8px">${esc(finMsg)}</div>` : ''}
      ${rec.length ? `<div style="margin-top:8px">${rec.map(h => `<div class="muted" style="font-size:13px">${h[1] === 'int' ? `${finD(h[0])} 利息 +${t(h[2])} 枚` : `${finD(h[0])} 配息 ${t(h[2])} 枚，存進銀行`}</div>`).join('')}</div>` : ''}
      ${bal > FIN_CAP_ ? '<div class="muted" style="font-size:12px;margin-top:6px">配息和利息都放進銀行；超過 500 枚的部分不算利息。</div>' : ''}
      <div class="muted" style="font-size:12px;margin-top:8px">遊戲裡的利率故意調高，真實銀行的定期存款大約一年 1～2%，活期更低。</div>`;
  }
  function finTrend(F) {   // 一週一個點：每個星期一以前最後一個收盤，最近 26 週。美術 11/12：上下至少留平均價 ±5%，小漲跌看起來就小；每點 3px 圓點、頭尾標價錢；有持有時加買進均價虛線
    const px = finMk().px, pts = [];
    for (let i = 25; i >= 0; i--) { const p = finPx_(px, finDay_(finMon(), -7 * i)); if (p && (!pts.length || pts[pts.length - 1][0] !== p[0])) pts.push(p); }
    if (pts.length < 2) return '';
    const avg = pts.reduce((a, p) => a + p[1], 0) / pts.length, paid = F && F.u > 0 ? F.cost * FIN_U_ / F.u : 0;
    let lo = Math.min(avg * 0.95, ...pts.map(p => p[1])), hi = Math.max(avg * 1.05, ...pts.map(p => p[1]));
    if (paid) { lo = Math.min(lo, paid); hi = Math.max(hi, paid); }
    const W = 300, H = 96, L = 6, R = 6, x = i => L + i * (W - L - R) / (pts.length - 1), y = v => 22 + (hi - v) * (H - 44) / (hi - lo), last = pts.length - 1;
    const lab = (i, nb, anchor, dx) => { const yy = y(pts[i][1]), up = y(pts[nb][1]) >= yy; return `<text x="${(x(i) + dx).toFixed(1)}" y="${(up ? yy - 7 : yy + 17).toFixed(1)}" font-size="14" fill="var(--muted)" text-anchor="${anchor}">${pts[i][1].toFixed(1)}</text>`; };   // 頭尾標價錢：線往下走就標在點上方，往上走就標在下方，不壓到線；一律一位小數
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:100%;height:auto;margin-top:8px" role="img" aria-label="一週一個點的走勢，從 ${pts[0][1]} 到 ${pts[last][1]} 元">
      ${paid ? `<line x1="${L}" x2="${W - R}" y1="${y(paid).toFixed(1)}" y2="${y(paid).toFixed(1)}" stroke="#d8d4ce" stroke-width="1.5" stroke-dasharray="4 3"/>` : ''}
      <polyline fill="none" stroke="var(--plum)" stroke-width="2" points="${pts.map((p, i) => x(i).toFixed(1) + ',' + y(p[1]).toFixed(1)).join(' ')}"/>
      ${pts.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="3" fill="var(--plum)"/>`).join('')}
      ${lab(0, 1, 'start', 4)}${lab(last, last - 1, 'end', -4)}</svg>
      <div class="muted" style="font-size:12px">一週一個點，不用每天看。${paid ? '虛線是你買進的平均價。' : ''}</div>`;
  }
  function finEtfHtml() {
    const F = finF(), mk = finMk(), wk = finPx_(mk.px, finMon()), plan = (S.save.etfPlan && S.save.etfPlan.hist || []).slice(-1)[0];
    const val = wk ? Math.floor(F.u * wk[1] / FIN_U_) : 0, pct = F.cost ? Math.round((val - F.cost) / F.cost * 1000) / 10 : 0, done = F.trades >= 1;
    const exNear = (mk.div || []).some(x => x && x.ex <= S.today && x.ex > finDay_(S.today, -30));
    const skips = finLog_(S.save, 'etf:').filter(e => e.t === 'skip').slice(-3).reverse();
    let cf = '';
    if (finCf && finCf.kind === 'buy') {
      const p = finPx_(mk.px, S.today), amt = finCf.amt, after = F.cost + amt;
      cf = p ? `<div style="margin-top:8px;padding:12px;border-radius:12px;background:#fff;border:1px solid #d8d4ce">用前一天收盤 ${p[1]} 元買進，大約 ${finUnits(Math.floor(amt * FIN_U_ / p[1]))} 單位。這筆是你島幣的 ${Math.round(amt / Math.max(1, D.coins) * 100)}%；如果跌一半，這筆會剩 ${Math.floor(amt / 2)} 枚；投入的島幣在賣出前不能拿去商店用。確定要買嗎？
        ${after * 2 > D.coins + F.cost ? '<div style="margin-top:8px">買了以後，你一半以上的島幣都在股票裡。</div>' : ''}
        ${finRow(2, finBtn('確定', 'finGo()', finBusy, 1) + finBtn('再想想', 'finCancel()'))}</div>` : '';
    }
    if (finCf && finCf.kind === 'sell') {
      const p = finPx_(mk.px, S.today), u = finCf.all ? F.u : Math.min(F.u, Math.ceil(finCf.amt * FIN_U_ / p[1])), got = Math.floor(u * p[1] / FIN_U_);
      cf = `<div style="margin-top:8px;padding:12px;border-radius:12px;background:#fff;border:1px solid #d8d4ce">用前一天收盤 ${p[1]} 元賣出，大約 ${got} 枚，明天會進到你的島幣。確定要賣嗎？
        ${finRow(2, finBtn('確定', 'finGo()', finBusy, 1) + finBtn('再想想', 'finCancel()'))}</div>`;
    }
    return `<h3 style="margin-top:12px">📈 阿嬤的股票</h3>${finIntro('etf')}
      ${finSay ? `<div class="muted" style="margin-top:4px">阿嬤：「${finSay}」</div>` : ''}
      <div style="margin-top:6px">${wk ? `上週收盤 ${wk[1]} 元（${finD(wk[0])}，每個星期一更新）` : '還沒有收盤價，下個星期一再來看。'}</div>
      ${F.u > 0 ? `<div style="margin-top:6px"><b>你有 ${finUnits(F.u)} 單位，投入 ${F.cost} 枚，照上週收盤，約值 ${val} 枚（${pct > 0 ? '+' : ''}${pct}%）</b></div>
        ${val < F.cost * 0.8 ? '<div class="muted" style="margin-top:4px">價錢本來就會上下，跌了不代表做錯。要繼續放還是賣掉，兩種都是練習。</div>' : ''}` : ''}
      ${exNear ? '<div class="muted" style="font-size:12px;margin-top:4px">除息後價錢會少一截，那部分已經用配息放進你的銀行了。</div>' : ''}
      ${finTrend(F)}
      ${finIn('finEtfN', '要投入幾枚')}
      ${finRow(3, finBtn('買進', 'finAsk(\'buy\')', finBusy || done || !wk || !!finCf, 1) + finBtn('賣出', 'finAsk(\'sell\')', finBusy || done || !(F.u > 0)) + finBtn('全部賣出', 'finAsk(\'all\')', finBusy || done || !(F.u > 0)))}
      <div class="muted" style="margin-top:6px">${done ? '買賣一天一次，明天會恢復。' : '買賣一天一次。'}</div>
      ${cf}${finMsg ? `<div style="margin-top:8px">${esc(finMsg)}</div>` : ''}
      ${F.pending ? `<div class="muted" style="margin-top:6px">${F.pending} 枚明天入帳。</div>` : ''}
      <h3 style="margin-top:14px">定期定額</h3>
      <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap;align-items:center">每
        <select id="finPer" style="width:auto;min-height:44px" onchange="finPerUi()"><option value="w"${!plan || plan.per !== 'm' ? ' selected' : ''}>週</option><option value="m"${plan && plan.per === 'm' ? ' selected' : ''}>月</option></select>
        <select id="finWd" style="width:auto;min-height:44px${plan && plan.per === 'm' ? ';display:none' : ''}">${['一', '二', '三', '四', '五', '六', '日'].map((w, i) => `<option value="${i + 1}"${(plan ? plan.wd : 1) === i + 1 ? ' selected' : ''}>星期${w}</option>`).join('')}</select>
        <select id="finMd" style="width:auto;min-height:44px${plan && plan.per === 'm' ? '' : ';display:none'}">${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}"${(plan ? plan.md : 1) === i + 1 ? ' selected' : ''}>${i + 1} 號</option>`).join('')}</select>
        投入 <input id="finAmt" type="number" inputmode="numeric" min="1" step="1" value="${plan ? plan.amt : ''}" style="width:5.5em;min-height:44px"> 枚</div>
      ${finRow(2, finBtn(plan && plan.on ? '儲存' : '開始', 'finPlan(true)', finBusy) + (plan && plan.on ? finBtn('暫停', 'finPlan(false)', finBusy) : ''))}
      <div class="muted" style="font-size:12px;margin-top:6px">${plan && plan.on ? '你照自己訂的方式在投。' : ''}時間到會用前一天收盤自動買，不會通知你。價錢低時買到的單位比較多，高時比較少；一樣有賠錢的時候。</div>
      ${skips.map(e => `<div class="muted" style="font-size:13px">${finD(e.at)} 島幣不夠，這期沒買</div>`).join('')}`;
  }
  function finHtml() {
    if (!her() || typeof finCalc_ !== 'function') return '';
    return `<div style="margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--c-white-97_4)" id="finBox">
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${finBtn((finNarrow() ? '' : '🏦 ') + '阿嬤的銀行', 'finOpen(\'bank\')', false, finTab === 'bank' ? 'sel' : 0)}${finBtn((finNarrow() ? '' : '📈 ') + '阿嬤的股票', 'finOpen(\'etf\')', false, finTab === 'etf' ? 'sel' : 0)}</div>
      ${finTab === 'bank' ? finBankHtml() : finTab === 'etf' ? finEtfHtml() : ''}</div>`;
  }
  function finPaint() { const el = document.getElementById('finBox'); if (el) el.outerHTML = finHtml(); }
  let finXo = null;   // 股票頁：今天打開幾次、前景幾分鐘（學習策略 11/12）；只記數字，送 saveXo
  function finXoTick(open) {
    const k = 'xo:' + S.today; let v = [0, 0]; try { v = JSON.parse(finLs(k) || '[0,0]'); } catch (e) { v = [0, 0]; }
    if (open) v[0]++; else if (document.visibilityState === 'visible' && finTab === 'etf' && document.getElementById('finBox')) v[1] = Math.min(1440, v[1] + 1); else return;
    finLs(k, JSON.stringify(v));
    const f = Math.min(99, Number(finLs('xof:' + S.today)) || 0);   // XO_FIX_v1：這天已經失敗幾次（只記數字），有的話這次一起送
    if (open || v[1] % 5 === 0) call('saveXo', S.today, v[0], v[1], ...(f ? [f] : [])).catch(() => { finLs('xof:' + S.today, String(Math.min(99, f + 1))); });
  }
  window.finOpen = function (k) {
    finTab = finTab === k ? '' : k; finCf = null; finMsg = '';
    if (finTab === 'etf') { finSay = FIN_SAY[Math.floor(Math.random() * FIN_SAY.length)]; finXoTick(true); if (!finXo) finXo = setInterval(() => finXoTick(false), 60000); }
    finPaint();
  };
  window.finIntroOk = function (k) { finLs('intro:' + k, '1'); finPaint(); };
  window.finCancel = function () { finCf = null; finPaint(); };
  window.finPerUi = function () { const m = document.getElementById('finPer').value === 'm'; document.getElementById('finWd').style.display = m ? 'none' : ''; document.getElementById('finMd').style.display = m ? '' : 'none'; };
  async function finRun(fn, args, ok) {
    finBusy = true; finMsg = ''; finPaint();
    try { S = await call(fn, ...args); D = derive(S); finCf = null; finMsg = ok || ''; }
    catch (e) { finMsg = String(e.message || e); }
    finBusy = false; finPaint();
  }
  window.finBank = function (how) {
    const F = finF(), n = how === 'all' ? Math.floor(F.bal / 10) : finVal('finBankN');
    if (!n) { finMsg = '寫一下要幾枚（整數）'; return finPaint(); }
    const left = how === 'all' ? F.bal - n * 10 : 0;
    finRun(how === 'in' ? 'bankIn' : 'bankOut', [n, D.coins], how === 'all' && left > 0 ? '不到 1 枚的零頭 ' + (left / 10).toFixed(1) + ' 枚留在銀行，會繼續長利息。' : '');
  };
  window.finAsk = function (k) {
    const n = k === 'all' ? 0 : finVal('finEtfN');
    if (k !== 'all' && !n) { finMsg = '寫一下要投入幾枚（整數）'; return finPaint(); }
    if (k === 'buy' && n > D.coins) { finMsg = '島幣不夠，錢包現在有 ' + Math.max(0, D.coins) + ' 枚'; return finPaint(); }
    finCf = k === 'buy' ? { kind: 'buy', amt: n } : { kind: 'sell', amt: n, all: k === 'all' }; finMsg = ''; finPaint();
  };
  window.finGo = function () {
    if (!finCf) return;
    if (finCf.kind === 'buy') return finRun('buyEtf', [finCf.amt, D.coins]);
    const F = finF(), p = finPx_(finMk().px, S.today), u = finCf.all ? F.u : Math.min(F.u, Math.ceil(finCf.amt * FIN_U_ / p[1])), got = Math.floor(u * p[1] / FIN_U_), basis = F.u ? Math.round(F.cost * u / F.u) : 0;
    finRun('sellEtf', [finCf.all ? 'all' : finCf.amt, D.coins], got < basis ? '這次的經驗也算數。' : '');
  };
  window.finPlan = function (on) {
    const per = document.getElementById('finPer').value, amt = finVal('finAmt');
    if (!amt) { finMsg = '寫一下每次投入幾枚（整數）'; return finPaint(); }
    finRun('saveEtfPlan', [{ amt, per, wd: Number(document.getElementById('finWd').value), md: Number(document.getElementById('finMd').value), on }]);
  };
  function infoHtml() {
    if (!info) return '<div class="muted">👆 點飛船碼頭搭飛船；點其他建物看看它們什麼時候開門。用手指拖曳可以轉動，兩指可以縮放。</div>';
    if (info.kind === 'place') {
      const k = info.key;
      return keeperCard(k, info.first) + (k === 'port' ? worldHtml() + `<div style="margin-top:8px">${ferryRows()}</div>` : k === 'hall' ? summitHtml() + voyageHtml() + notesHtml() + boardHtml() : OPEN[k] ? (BOOK[k] ? bookHtml(k) : '') + (k === 'exchange' ? wbHtml() + coinBtn() + finHtml() : '') : '<div class="muted" style="margin-top:6px">準備中</div>');
    }
    const x = isleList().find(i => i.key === info.key); if (!x) return '';
    if (x.mine) return `<b>🏝️ ${esc(x.name)}</b><div class="muted">這是你的島。</div>${x.open !== false ? `<button style="margin-top:8px" onclick="mainSail('${x.key}')">🎈 ${isFamily() ? '去我的島' : '回到我的島'}</button>` : ''}`;
    if (x.key === 'her' || x.key === 'wisdom') return `<b>🏝️ ${esc(x.name)}</b><div style="margin-top:8px">${`<button onclick="mainSail('${x.key}')">🎈 搭飛船過去</button>`}</div>`;
    if (x.visit) return `<b>🏝️ ${esc(x.name)}</b><div style="margin-top:8px"><button onclick="mainSail('${x.key}')">🎈 搭飛船過去</button></div>`;
    return `<b>🏝️ ${esc(x.name)}</b><div class="muted">${x.open ? '島主同意分享以後，才能搭飛船過去拜訪。' : '還沒開島。'}</div>`;
  }
  function paintInfo() { const el = document.getElementById('miInfo'); if (el) el.innerHTML = infoHtml(); }

  function view() {
    loadCredits();   // 碼頭照片的授權清單，進主島時先讀（清單版和 3D 版都要），點碼頭才載當天那張照片
    if (!isles && !loading) {
      loading = true;
      call('getIsles', { bg: 1 }).then(r => { if (Array.isArray(r)) isles = r; else { isles = (r && r.isles) || []; herBg = r && r.herBg; herNm = r && (r.herName || r.herCall) ? { n: r.herName || '', c: r.herCall || '' } : null; } })   // 舊後端回傳陣列，照舊畫（沒有背景）
        .catch(e => { isles = []; toast('列島清單讀不到：' + (e.message || e)); })
        .then(() => { loading = false; if (tab === 'mainisle') render(); });
    }
    const greet = met('port') ? '' : `<div class="card" id="miHello">${keeperCard('port')}
      <div class="row" style="margin-top:8px"><button class="grow" onclick="mainInfo('place','port',1);document.getElementById('miHello').remove()">好</button></div></div>`;
    const body = use3D() ? `<div id="mi3d" style="height:min(66vh,560px);border-radius:24px;overflow:hidden;background:${env.phase === 'night' ? '#1f2f4f' : '#cfe8f3'};position:relative">
        <div class="loading" style="padding-top:120px">☁️ 主島從雲裡浮出來…</div></div>
        <div style="margin-top:8px">${isleList().filter(x => x.open !== false).map(x => `<button class="ghost" style="margin:4px 4px 0 0" onclick="mainFocus('${x.key}')">🏝️ ${esc(x.name)}</button>`).join('')}</div>`
      : `<div class="card"><h3>🏛️ 主島上的地方</h3>${Object.keys(KEEPER).map(k => `<button class="ghost" style="margin:4px 4px 0 0" onclick="mainInfo('place','${k}')">${KEEPER[k].ic && k !== 'temple' && k !== 'church' ? KEEPER[k].ic + ' ' : ''}${KEEPER[k].place}${OPEN[k] ? '' : '（準備中）'}${iqBadge(k) ? ' 📩' : ''}</button>`   /* IQ_LIST_v1 */).join('')}
        <h3 style="margin-top:12px">🏝️ 列島</h3>${isleList().map(x => `<button class="ghost" style="margin:4px 4px 0 0" onclick="mainInfo('isle','${x.key}')">${esc(x.name)}${x.sub ? '（' + esc(x.sub) + '）' : ''}</button>`).join('')}</div>`;
    const toggle = typeof BETA3D !== 'undefined' && BETA3D ? `<div class="row" style="margin-bottom:10px"><button class="${use3D() ? '' : 'ghost'}" onclick="local.set('islandView','3d'); render()">🏝️ 3D 小島</button><button class="${use3D() ? 'ghost' : ''}" onclick="local.set('islandView','list'); render()">📋 清單</button></div>` : '';   // MAINISLE_TOGGLE_v1：和個人島首頁同一組（islandView 兩邊共用）
    return `<div class="card"><div class="row"><h2 class="grow" style="margin:0">⛰️ 核心主島</h2><button class="ghost" onclick="mainSail('${myIsle()}')">🎈 ${backLabel()}</button></div>
      <div class="muted">浮在列島中間的天上，從這裡的飛船碼頭可以飛去每座島。</div></div>
      ${greet}${toggle}${body}<div class="card" id="miInfo" style="margin-top:12px">${infoHtml()}</div>`;
  }
  async function after() {
    const el = document.getElementById('mi3d'); if (!el || !isles) return;
    try {
      if (!window.THREE) await loadScript('three.min.js');
      if (!THREE.OrbitControls) await loadScript('OrbitControls.js');
      if (!window.FpsGuard) await loadScript('fpsguard.js').catch(() => {});   // 自動調畫質（v2.39）；載不到就照原本畫質畫，不擋主島
      if (!window.MainIsle3D) await loadScript('mainisle3d.js');
      if (!document.getElementById('mi3d')) return;
      el.innerHTML = '';
      MainIsle3D.mount(el, { env: { phase: env.phase, weather: env.weather }, season: typeof solarTerm === 'function' ? solarTerm(S.today) : null, places: places(), isles: isleList(), badge: iqEnvCanvas(),   // 時間、台北天氣、節氣都跟她的島一樣
        onPlace: k => mainInfo('place', k), onIsle: k => mainInfo('isle', k) });
    } catch (e) { local.set('islandView', 'list'); toast('這支手機開不了 3D，先用清單模式'); render(); }
  }
  window.MainIsle = { view, after };
})();
