// 八门手艺的全部内容。改文案、换款式名、接入 3D 模型都在这里。
// model: 填 GLB 路径（例如 'models/lan.glb'）就会替换代码生成的占位模型；留 null 用占位模型。
// ground: 内置模型换款时地子的颜色，顺序对应 styles；null 表示保持原色。
// mask: 换款时染哪部分、那部分原来的明度；finish / sss: 材质光泽、透光；sway: 只左右摆动的幅度，不写就转整圈。
// 模型旁的 -c.webp / -n.webp 是 4K 颜色和凹凸，走到那一件时才加载。
// styles: 划过切换的款式名，顺序对应 art.js / models.js 里的配色。
// at: 每道工序对应场景做到几成（0 到 1.05）；null 表示场景里没有单独一步，停在完成。
const MUSEUM = 'https://www.chnmuseum.cn/zp/zpml/';
const CRAFTS = [
  { id: 'lan', name: '景泰蓝', en: 'Cloisonné', model: 'models/lan.glb', mask: ['blue', .25], ground: [null, '#1d3a8c', '#d9d6c8'], wall: '#171c20', year: '2006 年列入国家级非遗',
    say: '铜胎上掐丝成纹，填釉，入窑。成熟于明代景泰年间，又多以蓝釉作地，因此得名。',
    styles: ['天蓝地', '宝蓝地', '月白地'],
    at: [0, .5, .82, .92, .98, 1.05], kind: '工序', steps: [['制胎', '紫铜打成器形'], ['掐丝', '扁铜丝弯成纹样，焊在胎上'], ['点蓝', '把釉料填进丝格'], ['烧蓝', '入窑烧结，填一遍烧一遍'], ['磨光', '磨到丝与釉齐平'], ['镀金', '给露出的铜丝镀上金']],
    item: ['掐丝珐琅龙耳罍', '清乾隆', '201812/t20181218_26889.shtml'] },
  { id: 'yu', name: '玉雕', en: 'Jade carving', model: 'models/yu.glb', mask: ['all', .3, 1.7], ground: ['#a3b592', '#d8d2bf', '#27452f', '#25292a'], sss: .1, finish: { metalness: 0, roughness: 1, clearcoat: .5, clearcoatRoughness: .22, envMapIntensity: .6 }, wall: '#191c19', year: '2008 年列入国家级非遗',
    say: '玉质坚硬，要靠砣具带砂慢慢磨。明代御用监设玉作，到清代，琢玉达到高峰。',
    styles: ['青玉', '白玉', '碧玉', '墨玉'],
    at: [-.03, .06, .13, .22, .92, 1.05], kind: '工序', steps: [['相料', '看皮色与绺裂，定题材'], ['清料', '去掉杂质和有裂的部分'], ['开料', '切出大形'], ['设计', '在玉料上画样'], ['磨活', '用砣具一层层磨出形'], ['抛光', '磨到温润有光']],
    item: ['白玉执壶', '清乾隆，清宫旧藏', 'csp/202209/t20220905_257241.shtml'] },
  { id: 'ya', name: '牙雕', en: 'Ivory carving', model: 'models/ya.glb', mask: ['pale', .35], ground: [null, '#c69c62', '#b8584c'], sss: .1, sway: .6, finish: { metalness: 0, roughness: 1.1, clearcoat: .22, clearcoatRoughness: .3, envMapIntensity: .6 }, wall: '#1d1915', year: '2006 年列入国家级非遗',
    say: '圆雕花卉，瓣薄如纸。2017 年底，中国全面停止商业性加工销售象牙，如今看到的多是旧作。',
    styles: ['素白', '薰旧', '茜色'],
    at: [.28, .7, .86, 1.05, null, null], kind: '技法', steps: [['取胎', '依材料定大形'], ['雕刻', '圆雕、浮雕、镂雕并用'], ['镶嵌', '小料拼成大件'], ['平刻', '浅刀刻线'], ['彩绘', '局部设色'], ['薰旧', '薰染出旧色']],
    item: ['镂雕旋纹象牙梳', '大汶口文化', 'kgfjp/202008/t20200824_247245.shtml'] },
  { id: 'zhu', name: '雕漆', en: 'Carved lacquer', model: 'models/zhu.glb', mask: ['red', .055], ground: [null, '#b07a1e', '#1f1715'], sway: .45, finish: { metalness: 0, roughness: 1.1, clearcoat: .3, clearcoatRoughness: .25, envMapIntensity: .6 }, wall: '#1d1613', year: '2006 年列入国家级非遗',
    say: '胎上反复髹漆，少则数十层，多则上百层，再在漆上雕刻。用红漆的叫剔红，用黄漆的叫剔黄。',
    styles: ['剔红', '剔黄', '剔黑'],
    at: [-.03, .38, .45, .92, 1.05], kind: '工序', steps: [['制胎', '木胎或铜胎做出器形'], ['髹漆', '一道干了，再上一道'], ['描样', '把图稿描上漆面'], ['雕刻', '趁漆未硬透时下刀'], ['打磨', '磨去刀痕，纹样圆润']],
    item: ['剔红花鸟纹长方盒', '明', 'csp/201812/t20181218_25430.shtml'] },
  { id: 'jin', name: '金漆镶嵌', en: 'Gilt lacquer inlay', model: 'models/jin.glb', mask: ['black', .0106, 1.5], ground: ['#120e0c', '#5c1510', '#32142a'], sway: .7, finish: { roughness: 1.3, clearcoat: .12, clearcoatRoughness: .2, envMapIntensity: .6, specularIntensity: .4 }, wall: '#1b1715', year: '2008 年列入国家级非遗',
    say: '漆地上描金、雕填，嵌入螺钿与玉石。大到屏风宝座，小到盒匣，都是它的用武之地。',
    styles: ['黑漆', '朱漆', '紫漆'],
    at: [.34, .68, 1.05, null, null, null], kind: '门类', steps: [['镶嵌', '螺钿、玉石嵌成画面'], ['彩绘', '用金和色漆描画'], ['雕填', '刻出纹样，再填色漆'], ['刻灰', '刻去漆灰，凹处着色'], ['断纹', '做出古漆的自然裂纹'], ['虎皮漆', '多色漆层磨出斑纹']],
    item: ['朱漆描金百宝嵌顶箱柜', '明万历', 'csp/202208/t20220812_256963.shtml'] },
  { id: 'si', name: '花丝镶嵌', en: 'Filigree', model: null, wall: '#171a19', year: '2008 年列入国家级非遗',
    say: '金银抽成细丝，掐、编、堆、垒成形，再嵌宝石。北京的花丝以编织和堆垒见长。',
    styles: ['金', '银'],
    at: [.26, .46, .6, .78, null, null, .92, 1.05], kind: '手法', steps: [['掐', '花丝弯成纹样的轮廓'], ['填', '轮廓里填满细卷'], ['攒', '把零件拼成整件'], ['焊', '用焊药固定每个接点'], ['堆', '一圈圈盘高'], ['垒', '一层压一层'], ['织', '经纬交错，像织布'], ['编', '几股丝绕成辫']],
    item: ['孝端皇后九龙九凤冠', '明，嵌宝石 115 块、珍珠 4414 颗', 'kgfjp/202111/t20211126_252409.shtml'] },
  { id: 'tan', name: '宫毯', en: 'Palace carpet', model: null, wall: '#1c1817', year: '2008 年列入国家级非遗',
    say: '栽绒打结，一结一点，积成纹样。1900 年，北京宫毯在巴黎世博会获金奖。',
    styles: ['驼黄地', '藏青地', '绛红地'],
    at: [-.03, .92, .96, .99, 1.02, 1.05], kind: '工序', steps: [['设计', '画稿，定配色'], ['织造', '在经线上打结，逐行压紧'], ['平活', '修平毯面'], ['剪片', '沿花纹剪出深浅'], ['洗毯', '洗出光泽'], ['整理', '修边、定形']],
    item: null },
  { id: 'xiu', name: '京绣', en: 'Beijing embroidery', model: 'models/xiu.glb', mask: ['navy', .02, 1.7], ground: ['#1b2850', '#b9c7cc', '#6c1a2a'], sway: .45, finish: { metalness: 0, roughness: 1.2, clearcoat: .08, clearcoatRoughness: .5, envMapIntensity: .5 }, wall: '#19191c', year: '2014 年列入国家级非遗',
    say: '旧称宫绣，多用于宫廷服饰。针脚顺着花瓣走，再用金线盘出轮廓。',
    styles: ['石青地', '月白地', '绛色地'],
    at: [.34, .69, .79, 1.05], kind: '针法', steps: [['平针', '线线平行，铺满色面'], ['套针', '长短针相接，颜色渐变'], ['打籽', '绕线成粒，多作花蕊'], ['盘金', '金线盘绕，钉成轮廓']],
    item: null }
];
