/**
 * 风景模块 - 邮编表 - postalCodes
 *
 * 邮编是「投递局」的编号，不是一个国家只有一种格式：
 * 中国 6 位、冰岛 3 位、瑞士/挪威/新西兰 4 位、美国 5 位、
 * 马尔代夫 5 位、日本 7 位（3+4）、阿根廷则是「字母 + 4 位数字 + 3 位字母」的 CPA。
 * 全球也并非人人都有邮编（爱尔兰、中国香港、中国澳门等至今没有），
 * 所以这里只收录站内作品真正出现过的地方，查不到时由组件退回散列号码。
 *
 * 键用站内 location 原文（分隔符统一为「·」），另建一份去掉分隔符的索引，
 * 兼容「西藏阿里」这类无分隔写法；再兜底按省级前缀匹配。
 */
export const locationPostalCodes: Record<string, string> = {
  // ---------- 中国 · 直辖市 ----------
  上海: '200000',
  上海·武康路: '200031',
  上海·外滩: '200002',
  上海·陆家嘴: '200120',
  上海·田子坊: '200025',
  北京: '100000',
  '北京·798艺术区': '100015',
  北京·南锣鼓巷: '100009',

  // ---------- 中国 · 省份与城市 ----------
  西藏: '850000',
  西藏·拉萨: '850000',
  西藏·纳木错: '851500',
  西藏·当雄: '851500',
  西藏·阿里: '859000',
  西藏·阿里暗夜公园: '859000',
  西藏·羊卓雍错: '850700',
  西藏·南迦巴瓦峰: '860000',
  西藏·林芝: '860000',
  云南: '650000',
  云南·西双版纳: '666100',
  云南·西双版纳野象谷: '666100',
  云南·高黎贡山: '678000',
  云南·斗南花市: '650500',
  新疆: '830000',
  新疆·独库公路: '833600',
  青海: '810000',
  青海·冷湖天文基地: '816400',
  青海·茶卡盐湖: '817100',
  湖北: '430000',
  湖北·神农架: '442400',
  成都: '610000',
  成都·人民公园: '610015',
  成都·宽窄巷子: '610015',
  杭州: '310000',
  杭州·钱江新城: '310016',

  // ---------- 冰岛（3 位）----------
  冰岛: '101',
  冰岛·雷克雅未克: '101',
  冰岛·杰古沙龙冰河湖: '781',
  冰岛·众神瀑布: '640',
  冰岛·维克镇: '870',

  // ---------- 欧洲其他 ----------
  '瑞士·马特洪峰': '3920',
  '瑞士·少女峰': '3801',
  挪威: '6216',
  '挪威·峡湾': '6216',
  '挪威·盖朗厄尔峡湾': '6216',

  // ---------- 美洲 ----------
  '美国·大峡谷国家公园': '86023',
  '美国·大峡谷南缘': '86023',
  巴塔哥尼亚: 'Z9405',
  '阿根廷·巴塔哥尼亚': 'Z9405',

  // ---------- 大洋洲 / 亚洲 / 海岛 ----------
  新西兰: '9300',
  '新西兰·皇后镇': '9300',
  '新西兰·米尔福德': '9679',
  日本: '6008216',
  '日本·京都': '6008216',
  '马尔代夫·马累环礁': '20026',
  '马尔代夫·薇拉瓦鲁岛': '20026',
  '马尔代夫·芭环礁': '20026',
};

/** 去掉分隔符与空格后的索引，兼容「西藏阿里」这类写法 */
const normalizedPostalCodes: Record<string, string> = Object.entries(
  locationPostalCodes,
).reduce<Record<string, string>>((acc, [key, code]) => {
  acc[key.replace(/[·\s]/g, '')] = code;
  return acc;
}, {});

const normalize = (value: string) => value.replace(/[·\s]/g, '');

/**
 * 按地点取邮编；查不到返回 null，由调用方决定兜底号码。
 * 匹配顺序：原文 → 去分隔符 → 「·」前一段（省/国家）→ 最长前缀。
 */
export function resolvePostalCode(location?: string): string | null {
  if (!location) return null;

  const exact = locationPostalCodes[location];
  if (exact) return exact;

  const key = normalize(location);
  const normalized = normalizedPostalCodes[key];
  if (normalized) return normalized;

  if (location.includes('·')) {
    const head = location.split('·')[0];
    const headCode =
      locationPostalCodes[head] ?? normalizedPostalCodes[normalize(head)];
    if (headCode) return headCode;
  }

  let bestKey = '';
  for (const candidate of Object.keys(normalizedPostalCodes)) {
    if (key.startsWith(candidate) && candidate.length > bestKey.length) {
      bestKey = candidate;
    }
  }
  return bestKey ? normalizedPostalCodes[bestKey] : null;
}
