export const patternKeywords: Record<string, string> = {
  p0: '左右对称 兽面纹 饕餮纹 良渚文化 金石学 龙纹 凤纹 夔纹 骨架方正 回纹、涡纹、鳞纹 怒目张牙 商代至西周早期 青铜器 牛头兽面纹 景泰蓝',
  p1: '有方有圆 云与雷 云雷纹 云纹 雷纹 弧线卷曲 直线方折回旋 圆形回旋 方形回旋 天圆地方 生生不息 涡纹 四方连续 二方连续 方圆调和 地纹 凤鸟纹 兽面纹 木质建筑',
  p2: '凸起的小圆点 整齐排列 乳钉纹 凸起的乳突 立体 半球状 整齐等距 环状、线状或面状 商周时期 青铜礼乐器 柱状 玉璧 圆润、扁平',
  p3: '尊贵 龙纹 皇权 夔龙纹、螭纹、蟠龙纹、虬龙纹、卷龙纹、走龙纹、飞龙纹、鱼龙纹（摩羯纹）、游龙纹、团龙纹、云龙纹、海水龙纹 由简到繁 由抽象到具象 祥瑞端庄 形有九似 主体装饰纹样 红山文化 画像石 皇室用品',
  p4: '吉祥的云 云纹 步步高升 吉祥如意 农耕文化 卷云纹 旋绕涡形 云气纹 羽毛的形态 如意云纹 三瓣卷云式 团云纹 主体纹样 地纹 瓦当 漆器 叠云纹',
  p5: '花瓣 莲蓬 莲花纹 完美的人格 多子的祈愿 正面、侧面 单瓣、复瓣、重瓣 圆盘状 相依展开 簇拥盛开 缠枝莲花纹 把莲纹 莲花型宝相花纹 壁画、雕塑与建筑装饰',
  p6: '谷物刚发出的小芽 谷纹 谷物发芽 农耕文明 五谷丰登 丰收繁盛 涡纹、卧蚕纹 乳钉纹 e字 逗号样式 蝌蚪纹 均匀的间距 方阵 玉器 周礼·典瑞 子执谷壁，男执蒲璧',
  p7: '芭蕉叶 叶尖与叶根 蕉叶纹 左右对称 叶脉纹路 填充纹样 纵向二方连续 疏密对比 青铜器与瓷器 蝉纹、兽面纹、夔龙纹、鸟纹 云雷纹 主叶脉 子叶脉 定窑、龙泉窑、景德镇窑',
  p8: '四季常青 坚毅 健康长寿 松纹 傲骨铮铮 长寿健康 绘画式构图 形状似针、排列似扇 松鹤延年纹 岁寒三友纹 独立纹样 宋代山水画 瓷器、家具、织物',
  p9: '竹叶 竹节 挺拔坚韧 竹纹 植物纹 正直、坚韧挺拔、宁折不弯 单株或多株 团状 主体纹样 辅助纹样 岁寒三友纹 四君子纹 明清时期 陶瓷器、金石器、建筑装饰',
  p10: '寒冬 高洁 梅花纹 五片圆形花瓣 梅开五福 图案式 绘画式 独立纹样 喜上眉（梅）梢图 竹梅双喜图 岁寒三友图 四君子图 落花流水纹 冰梅纹 战国时期 家具、服饰、瓷器',
};

export default function ArchiveKeywords({text, keywords}: {text: string; keywords: string}) {
  const terms = keywords.split(' ').filter(Boolean).sort((a,b)=>b.length-a.length);
  if (!terms.length) return <>{text}</>;

  const matcher = new RegExp(terms.map(term=>term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  const segments = [];
  let end = 0;
  for (const match of text.matchAll(matcher)) {
    segments.push(text.slice(end, match.index), <strong key={match.index}>{match[0]}</strong>);
    end = match.index + match[0].length;
  }
  segments.push(text.slice(end));
  return <>{segments}</>;
}
