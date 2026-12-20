export const OSS =
  'https://mouthhard-website.oss-cn-hangzhou.aliyuncs.com/landscape';

export const dimensions = [
  { id: 'theme', name: '主题', icon: '🎨' },
  { id: 'location', name: '地点', icon: '📍' },
];

export const mainNavs = [
  { path: '/landscape/home', name: '首页' },
  { path: '/landscape/search', name: '搜索' },
  { path: '/landscape/category', name: '分类' },
  { path: '/landscape/guides', name: '指南攻略' },
  { path: '/landscape/photographers', name: '摄影师' },
  { path: '/landscape/profile', name: '我的' },
];

export const contentTabs = [
  { key: 'all', label: '全部', icon: '⊞' },
  { key: 'photo', label: '图片', icon: '⊡' },
  { key: 'video', label: '视频', icon: '▶' },
  { key: 'guide', label: '攻略', icon: '⊞' },
];

export const sortOptions = [
  { value: 'default', label: '综合推荐' },
  { value: 'followers', label: '最多关注' },
  { value: 'works', label: '最多作品' },
  { value: 'likes', label: '最多点赞' },
  { value: 'views', label: '最多浏览' },
];

export const guideSortOptions = [
  { value: 'latest', label: '最新' },
  { value: 'views', label: '最多浏览' },
  { value: 'likes', label: '最多点赞' },
  { value: 'loves', label: '最多喜爱' },
  { value: 'bookmarks', label: '最多收藏' },
  { value: 'shares', label: '最多分享' },
];

export const rankingTabs = [
  { value: 'works', label: '作品数', icon: '📸' },
  { value: 'followers', label: '粉丝数', icon: '👥' },
  { value: 'likes', label: '点赞数', icon: '❤️' },
  { value: 'views', label: '浏览量', icon: '👁️' },
];

export const mediaTypes: Array<{
  id: 'all' | 'image' | 'video';
  label: string;
  icon: string;
}> = [
  { id: 'all', label: '全部', icon: '📊' },
  { id: 'image', label: '图片', icon: '🖼️' },
  { id: 'video', label: '视频', icon: '🎬' },
];

export const quickFilters: Array<{ id: string; label: string; icon: string }> =
  [
    { id: 'latest', label: '最新', icon: '🆕' },
    { id: 'most-views', label: '最多浏览', icon: '👁️' },
    { id: 'most-likes', label: '最多点赞', icon: '👍' },
    { id: 'most-loves', label: '最多喜爱', icon: '❤️' },
    { id: 'most-favorites', label: '最多收藏', icon: '🔖' },
    { id: 'most-shares', label: '最多分享', icon: '🔗' },
  ];

export const typeFilters = [
  { value: 'image', label: '图片', icon: '🖼️' },
  { value: 'video', label: '视频', icon: '🎬' },
  { value: 'guide', label: '攻略', icon: '📖' },
  { value: 'photographer', label: '摄影师', icon: '👤' },
];

export const userProfile = {
  id: 'user-1',
  name: '风光摄影爱好者',
  handle: '@star_chaser',
  title: '风光摄影 · 星空与城市光影',
  avatar: `${OSS}/1.webp`,
  bio: '用镜头记录宇宙的浩瀚与大地的壮美，在光影中寻找永恒的瞬间',
  location: '中国·北京',
  joinDate: '2024年加入',
  tags: ['风光', '星空', '城市'],
  verified: true,
  experience: '从影 6 年 · 星空与城市风光',
  equipment: ['Sony A7R4', 'FE 24-70mm f/2.8 GM', 'FE 16-35mm f/2.8 GM'],
  website: 'https://star-chaser.example.com',
  awards: ['2025 年度风光作品精选', '国家地理中文网供稿人'],
  socials: [
    { platform: 'weibo', url: '#' },
    { platform: 'xiaohongshu', url: '#' },
    { platform: 'instagram', url: '#' },
    { platform: 'wechat', url: '#' },
    { platform: 'bilibili', url: '#' },
    { platform: 'tuchong', url: '#' },
    { platform: 'mafengwo', url: '#' },
    { platform: 'twitter', url: '#' },
    { platform: 'youtube', url: '#' },
    { platform: 'px500', url: '#' },
    { platform: 'douyin', url: '#' },
  ],
  stats: {
    works: 12,
    followers: 1286,
    following: 0,
    likes: 4620,
    views: 86400,
    bookmarks: 213,
    favorites: 0,
  },
};

export const profileTabs = [
  { key: 'favorites', name: '我的收藏', icon: '❤️' },
  { key: 'likes', name: '我的喜欢', icon: '⭐' },
  { key: 'uploads', name: '我的上传', icon: '📤' },
  { key: 'following', name: '我的关注', icon: '👤' },
];

export const profileCategories = [
  { id: 'image', name: '图片', icon: '🖼️' },
  { id: 'video', name: '视频', icon: '🎬' },
  { id: 'guide', name: '攻略', icon: '📖' },
];

export const seasonMap: Record<string, string> = {
  spring: '春季',
  summer: '夏季',
  autumn: '秋季',
  winter: '冬季',
  all: '四季皆宜',
};

export const difficultyMap: Record<string, string> = {
  beginner: '初级',
  intermediate: '中级',
  advanced: '高级',
  expert: '专家级',
};

export const travelModeMap: Record<
  string,
  { class: string; icon: string; title: string; subtitle: string }
> = {
  self: {
    class: 'self-drive',
    icon: '🚗',
    title: '自驾游',
    subtitle: '自由探索',
  },
  group: {
    class: 'group-tour',
    icon: '👥',
    title: '跟团游',
    subtitle: '省心省力',
  },
  guide: { class: 'guided', icon: '🗺️', title: '向导游', subtitle: '深度体验' },
  hiking: {
    class: 'hiking',
    icon: '🥾',
    title: '徒步游',
    subtitle: '亲近自然',
  },
};

/**
 * 把出行方式统一解析成 travelModeMap 的 key。
 * 后端 travelMode 字段既可能是 'self' 这类 key，也可能是「自驾房车」这类中文标签，
 * 直接拿中文去查表会查不到、导致模板落回通用文案，这里做一次归一。
 */
export const resolveTravelModeKey = (raw?: string): string => {
  if (!raw) return 'self';
  if (travelModeMap[raw]) return raw;
  if (raw.includes('徒步') || raw.includes('登山') || raw.includes('骑行')) {
    return 'hiking';
  }
  if (raw.includes('团')) return 'group';
  if (raw.includes('向导')) return 'guide';
  if (raw.includes('自驾')) return 'self';
  return '';
};

export const workTypes = [
  'photo',
  'video',
  'guide',
  'panorama',
  'timelapse',
  'aerial',
  'longexp',
  'startrail',
  'hdr',
];

export const workTypeConfigs: Record<
  string,
  { icon: string; name: string; format: string }
> = {
  photo: { icon: '📷', name: '照片', format: 'JPG' },
  video: { icon: '🎬', name: '视频', format: 'MP4' },
  guide: { icon: '📖', name: '攻略', format: 'PDF' },
  panorama: { icon: '🌅', name: '全景', format: 'JPG' },
  timelapse: { icon: '⏱️', name: '延时', format: 'MP4' },
  aerial: { icon: '🚁', name: '航拍', format: 'JPG' },
  longexp: { icon: '✨', name: '长曝光', format: 'JPG' },
  startrail: { icon: '⭐', name: '星轨', format: 'JPG' },
  hdr: { icon: '🌈', name: 'HDR', format: 'JPG' },
};

export const workTypeIcons: Record<string, string> = Object.fromEntries(
  Object.entries(workTypeConfigs).map(([k, v]) => [k, v.icon]),
) as Record<string, string>;

export const workTypeLabels: Record<string, string> = Object.fromEntries(
  Object.entries(workTypeConfigs).map(([k, v]) => [k, v.name]),
) as Record<string, string>;

/**
 * 攻略筛选分类（v2）
 *
 * 设计原则：
 * 1. 每个维度只表达一件事，互不重叠——季节只谈"何时去"，题材只谈"看什么"。
 * 2. 粒度服从内容量。全站仅 30 篇攻略，单维度控制在 4-6 项，
 *    低于 3 篇的取值不上线（侧栏另有 count>0 兜底过滤）。
 * 3. 覆盖优先。6 个题材桶完整吸收原先 45 个细分标签，不丢任何旧取值：
 *    山野地貌 ← 山岳/峡谷/冰川/溶洞/沙漠/草原/森林
 *    水域海岛 ← 海洋/海岸线/岛屿/湖泊/瀑布/湿地
 *    天象光影 ← 极光/星空/日出/日落/云海/彩虹/雾景/雷电/雪景/冬季雪景
 *    四季花木 ← 春季花海/樱花季/油菜花季/薰衣草季/夏季绿荫/秋季红叶/银杏季
 *    人文城事 ← 古迹遗址/宗教建筑/城堡宫殿/博物馆/都市风光/市集文化/节庆活动/乡村田园
 *    生态摄影 ← 野生动物/鸟类/哺乳动物/海洋生物/昆虫微距/大熊猫/企鹅
 */

// 出行方式：按"动力来源"三分为自驾/人力/被组织，避免交通、组织、体力三条轴混排
export const travelModes = [
  { id: 'self-drive', label: '自驾房车', icon: '🚗', count: 0 },
  { id: 'hike-bike', label: '徒步骑行', icon: '🥾', count: 0 },
  { id: 'guided', label: '跟团向导', icon: '👥', count: 0 },
  { id: 'photo-tour', label: '摄影团', icon: '📸', count: 0 },
  { id: 'cruise-train', label: '邮轮火车', icon: '🚢', count: 0 },
];

// 风景题材：6 桶覆盖全部主流细分题材，顺序按"自然 → 天象 → 物候 → 人文 → 生态"递进
export const sceneryThemes = [
  { id: 'landform', label: '山野地貌', icon: '⛰️', count: 0 },
  { id: 'water', label: '水域海岛', icon: '🌊', count: 0 },
  { id: 'sky', label: '天象光影', icon: '🌌', count: 0 },
  { id: 'season', label: '四季花木', icon: '🌸', count: 0 },
  { id: 'culture', label: '人文城事', icon: '🏛️', count: 0 },
  { id: 'wildlife', label: '生态摄影', icon: '🦅', count: 0 },
];

// 目的地：只保留与内容量匹配的洲级粗分，中国不再与亚洲并列
export const locations = [
  { id: 'china', label: '国内', icon: '🇨🇳', count: 0 },
  { id: 'asia', label: '亚洲其他', icon: '🌏', count: 0 },
  { id: 'europe', label: '欧洲', icon: '🌍', count: 0 },
  { id: 'americas', label: '美洲', icon: '🌎', count: 0 },
  { id: 'oceania', label: '大洋洲', icon: '🌏', count: 0 },
  { id: 'africa-polar', label: '非洲极地', icon: '🌍', count: 0 },
];

export const seasons = [
  { id: 'spring', label: '春季', icon: '🌸', count: 0 },
  { id: 'summer', label: '夏季', icon: '☀️', count: 0 },
  { id: 'autumn', label: '秋季', icon: '🍂', count: 0 },
  { id: 'winter', label: '冬季', icon: '❄️', count: 0 },
  { id: 'all-year', label: '全年', icon: '🌈', count: 0 },
];

export const durations = [
  { id: '1-3', label: '1-3天', icon: '📅', count: 0 },
  { id: '4-7', label: '4-7天', icon: '📅', count: 0 },
  { id: '8-14', label: '8-14天', icon: '📅', count: 0 },
  { id: '15+', label: '15天以上', icon: '📅', count: 0 },
];

// 筛选 id → 数据中的中文取值，三张表必须与 static-data 里的字段值严格一致
export const guideModeMap: Record<string, string> = {
  'self-drive': '自驾房车',
  'hike-bike': '徒步骑行',
  guided: '跟团向导',
  'photo-tour': '摄影团',
  'cruise-train': '邮轮火车',
};

export const guideSeasonMap: Record<string, string> = {
  spring: '春季',
  summer: '夏季',
  autumn: '秋季',
  winter: '冬季',
  'all-year': '全年',
};

export const guideDurationMap: Record<string, string> = {
  '1-3': '1-3天',
  '4-7': '4-7天',
  '8-14': '8-14天',
  '15+': '15天以上',
};

export const guideThemeMap: Record<string, string> = {
  landform: '山野地貌',
  water: '水域海岛',
  sky: '天象光影',
  season: '四季花木',
  culture: '人文城事',
  wildlife: '生态摄影',
};

export const cachedViews = [
  'Home',
  'Category',
  'Photographers',
  'Profile',
  'Guides',
  'Search',
  'Setting',
] as const;

export const masonryCardHeights = [
  310, 410, 360, 460, 380, 335, 435, 370, 395, 345, 445, 320, 420, 475, 365,
  400, 375, 425, 390, 350, 465, 325, 415, 480,
];

export const ProfileSpecialtyOptions = [
  '风光',
  '人像',
  '纪实',
  '商业',
  '建筑',
  '美食',
  '婚礼',
  '体育',
  '动物',
  '微距',
] as const;

export const SearchPhotographerSortOptions = [
  { value: 'relevance', label: '综合推荐' },
  { value: 'followers', label: '最多关注' },
  { value: 'works', label: '最多作品' },
  { value: 'likes', label: '最多点赞' },
  { value: 'views', label: '最多浏览' },
] as const;

export const SearchContentSortOptions = [
  { value: 'relevance', label: '综合推荐' },
  { value: 'latest', label: '最新发布' },
  { value: 'views', label: '最多浏览' },
  { value: 'likes', label: '最多点赞' },
  { value: 'loves', label: '最多喜爱' },
  { value: 'bookmarks', label: '最多收藏' },
  { value: 'shares', label: '最多分享' },
] as const;

export const CopyrightOptions = [
  { label: '保留所有权利', value: '保留所有权利' },
  { label: 'CC BY', value: 'CC BY' },
  { label: 'CC BY-SA', value: 'CC BY-SA' },
  { label: 'CC BY-NC', value: 'CC BY-NC' },
  { label: 'CC0', value: 'CC0' },
] as const;

export const PhotographyQualityOptions = [
  { label: '原图', value: '原图' },
  { label: '高清', value: '高清' },
  { label: '标清', value: '标清' },
] as const;

export const WatermarkPositionOptions = [
  { label: '右下角', value: '右下角' },
  { label: '左下角', value: '左下角' },
  { label: '右上角', value: '右上角' },
  { label: '左上角', value: '左上角' },
  { label: '居中', value: '居中' },
] as const;

export const UploadQualityOptions = [
  { label: '高质量', value: '高质量' },
  { label: '平衡', value: '平衡' },
  { label: '节省空间', value: '节省空间' },
] as const;

export const UploadPrivacyOptions = [
  { label: '公开', value: 'public' },
  { label: '仅关注者', value: 'followers' },
  { label: '私有', value: 'private' },
] as const;
