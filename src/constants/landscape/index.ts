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
    title: '自驾漫游',
    subtitle: '自由探索',
  },
  rail: {
    class: 'rail-train',
    icon: '🚄',
    title: '高铁火车',
    subtitle: '准点省心',
  },
  free: {
    class: 'free-walk',
    icon: '🎒',
    title: '自由行',
    subtitle: '随心慢游',
  },
  group: {
    class: 'group-tour',
    icon: '👥',
    title: '跟团省心',
    subtitle: '省心省力',
  },
  hiking: {
    class: 'hiking',
    icon: '🥾',
    title: '徒步轻探险',
    subtitle: '亲近自然',
  },
};

/**
 * 把出行方式统一解析成 travelModeMap 的 key。
 * 数据中的 travelMode 是中文标签（如「自驾漫游」），模板与票根配色统一按 key 查表。
 */
export const resolveTravelModeKey = (raw?: string): string => {
  if (!raw) return 'self';
  if (travelModeMap[raw]) return raw;
  if (raw.includes('徒步') || raw.includes('登山') || raw.includes('骑行')) {
    return 'hiking';
  }
  if (raw.includes('高铁') || raw.includes('火车') || raw.includes('铁路')) {
    return 'rail';
  }
  if (raw.includes('自驾')) return 'self';
  if (raw.includes('自由行') || raw.includes('漫游')) return 'free';
  if (raw.includes('团') || raw.includes('向导')) return 'group';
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
 * 攻略筛选分类（v3 · 旅游攻略向）
 *
 * 设计原则：
 * 1. 每个维度只表达一件事——目的地谈"去哪"，出行方式谈"怎么走"，主题谈"玩什么"。
 * 2. 24 篇攻略，单维度 4-6 项，侧栏按动态分面计数自动屏蔽零结果项。
 * 3. 分类与 static-data 中的中文取值严格一致，由 guide*Map 做 id → 中文映射。
 */

// 出行方式：按大众旅行实际决策方式划分，不再出现「摄影团」
export const travelModes = [
  { id: 'self-drive', label: '自驾漫游', icon: '🚗', count: 0 },
  { id: 'rail-train', label: '高铁火车', icon: '🚄', count: 0 },
  { id: 'free-walk', label: '自由行', icon: '🎒', count: 0 },
  { id: 'guided', label: '跟团省心', icon: '👥', count: 0 },
  { id: 'hike-trek', label: '徒步轻探险', icon: '🥾', count: 0 },
];

// 旅行主题：风景 + 人文 + 季候，全部对应真实旅行体验
export const sceneryThemes = [
  { id: 'mountain', label: '山野峡谷', icon: '⛰️', count: 0 },
  { id: 'water', label: '湖泊海岛', icon: '🌊', count: 0 },
  { id: 'plateau', label: '高原草原', icon: '🏔️', count: 0 },
  { id: 'ancient', label: '古城古镇', icon: '🏮', count: 0 },
  { id: 'city', label: '都市人文', icon: '🏙️', count: 0 },
  { id: 'seasonal', label: '花海季候', icon: '🍁', count: 0 },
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
];

// 筛选 id → 数据中的中文取值，三张表必须与 static-data 里的字段值严格一致
export const guideModeMap: Record<string, string> = {
  'self-drive': '自驾漫游',
  'rail-train': '高铁火车',
  'free-walk': '自由行',
  guided: '跟团省心',
  'hike-trek': '徒步轻探险',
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
};

export const guideThemeMap: Record<string, string> = {
  mountain: '山野峡谷',
  water: '湖泊海岛',
  plateau: '高原草原',
  ancient: '古城古镇',
  city: '都市人文',
  seasonal: '花海季候',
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
