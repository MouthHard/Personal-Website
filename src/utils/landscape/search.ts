import type {
  GlobalImage,
  GlobalVideo,
  GlobalGuide,
  GlobalPhotographer,
} from '@/typesOfPages/landscape/data';
import type { ContactChannel } from '@/typesOfPages/landscape/common';
import { parseCount } from './format';

const categoryTagLabels: Record<string, string> = {
  // 主题 · 山川地貌
  mountain: '山峦',
  valley: '峡谷',
  desert: '沙漠',
  glacier: '冰川',
  'snow-scene': '雪景',
  // 主题 · 水域水景
  beach: '海岸',
  lake: '湖泊',
  waterfall: '瀑布',
  river: '河流',
  wetland: '湿地',
  // 主题 · 森林植被
  forest: '森林',
  grassland: '草原',
  spring: '春日',
  // 主题 · 天象光影
  'morning-glow': '日出日落',
  starry: '星空',
  aurora: '极光',
  clouds: '云海云雾',
  // 主题 · 城乡人文
  skyline: '城市天际线',
  nightview: '城市夜景',
  street: '街景人文',
  heritage: '古迹古镇',
  architecture: '建筑',
  water: '水域',
  // 地点
  'china-west': '中国西部',
  'china-east': '中国东部',
  'china-north': '中国北部',
  'china-south': '中国中南部',
  europe: '欧洲',
  americas: '美洲',
  asia: '亚洲',
  oceania: '大洋洲',
  africa: '非洲',
  antarctica: '南极洲',
  // 时间
  dawn: '黎明',
  'sunrise-time': '日出',
  'morning-time': '上午',
  'noon-time': '正午',
  'afternoon-time': '下午',
  'golden-hour': '黄金时刻',
  dusk: '黄昏',
  'sunset-time': '日落',
  'blue-hour': '蓝调时刻',
  'night-time': '深夜',
  midnight: '午夜',
  // 天气
  sunny: '晴天',
  'partly-cloudy': '少云',
  cloudy: '多云',
  overcast: '阴天',
  rain: '雨天',
  snow: '雪天',
  hail: '冰雹',
  fog: '雾天',
  mist: '薄雾',
  haze: '霾',
  storm: '风暴',
  lightning: '雷电',
  tornado: '龙卷风',
  rainbow: '彩虹',
  halo: '日晕月晕',
  mirage: '海市蜃楼',
  // 技术
  'rule-of-thirds': '三分法',
  'leading-lines': '引导线',
  symmetry: '对称',
  framing: '框架构图',
  'minimalist-composition': '极简构图',
  'golden-ratio': '黄金比例',
  'long-exposure': '长曝光',
  'multiple-exposure': '多重曝光',
  'hdr-tech': 'HDR',
  bracketing: '包围曝光',
  stacking: '堆栈合成',
  aerial: '航拍',
  'low-angle': '低角度',
  'high-angle': '俯拍',
  panorama: '全景',
  '360-panorama': '360°全景',
  macro: '微距',
  timelapse: '延时摄影',
  'star-trail': '星轨',
  'light-painting': '光绘',
  underwater: '水下',
  infrared: '红外',
  'focus-stacking': '景深合成',
  'filter-usage': '滤镜',
  // 风格
  'warm-tone': '暖色调',
  'cool-tone': '冷色调',
  vibrant: '鲜艳',
  muted: '柔和',
  monochrome: '单色',
  dramatic: '戏剧感',
  peaceful: '宁静',
  mysterious: '神秘',
  romantic: '浪漫',
  powerful: '震撼',
  'black-white': '黑白',
  vintage: '复古',
  minimalist: '极简',
  abstract: '抽象',
  painterly: '绘画感',
  'film-look': '胶片感',
  cinematic: '电影感',
  'high-key': '高调',
  'low-key': '低调',
  // 元素
  'single-tree': '孤树',
  flowers: '花卉',
  rocks: '岩石',
  ice: '冰雪',
  reflection: '倒影',
  birds: '飞鸟',
  wildlife: '野生动物',
  'architectural-detail': '建筑细节',
  roads: '道路',
  vehicles: '交通工具',
  people: '人物',
  silhouette: '剪影',
  shadow: '光影',
  texture: '纹理',
  pattern: '图案',
  'hot-air-balloon': '热气球',
  // 视频规格
  '4k': '4K',
  '8k': '8K',
  hdr: 'HDR',
  slowmo: '慢动作',
  hyperlapse: '超延时',
};

/** 把分类维度的英文子分类键转换成可检索的中文标签 */
export function getCategoryTagLabels(
  categoryTags?: { subCategory?: string }[],
): string[] {
  return (categoryTags || [])
    .map((tag) => {
      const key = tag.subCategory || '';
      return (key && categoryTagLabels[key]) || key;
    })
    .filter(Boolean);
}

/** 参与检索的纯文本字段（图片 / 视频 / 攻略 / 摄影师 的并集） */
const HAYSTACK_TEXT_FIELDS = [
  'title',
  'name',
  'location',
  'category',
  'description',
  'excerpt',
  'content',
  'author',
  'authorTitle',
  'camera',
  'resolution',
  'specialty',
  'bio',
  'experience',
  'difficulty',
  'season',
  'bestTime',
  'travelMode',
  'sceneryTheme',
  'transport',
  'audience',
] as const;

/** 参与检索的数组字段 */
const HAYSTACK_LIST_FIELDS = ['tags', 'highlights', 'awards'] as const;

/** 可被检索的实体：所有字段可选，便于各类数据结构共用 */
export interface SearchableSource {
  title?: string;
  location?: string;
  category?: string;
  description?: string;
  excerpt?: string;
  content?: string;
  author?: string;
  authorTitle?: string;
  camera?: string;
  resolution?: string;
  specialty?: string;
  bio?: string;
  difficulty?: string;
  season?: string;
  bestTime?: string;
  travelMode?: string;
  sceneryTheme?: string;
  transport?: string;
  audience?: string;
  tags?: string[];
  highlights?: string[];
  awards?: string[];
  categoryTags?: { category?: string; subCategory?: string }[];
}

/**
 * 把一条实体压平成可检索的小写字符串。
 * 分类维度同时收录中文标签与英文 key，避免「中文搜不到、英文才搜到」。
 */
export function buildHaystack(source: SearchableSource): string {
  const parts: string[] = [];

  for (const key of HAYSTACK_TEXT_FIELDS) {
    const value = (source as Record<string, unknown>)[key];
    if (typeof value === 'string' && value) parts.push(value);
  }

  for (const key of HAYSTACK_LIST_FIELDS) {
    const value = (source as Record<string, unknown>)[key];
    if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === 'string' && item) parts.push(item);
      }
    }
  }

  if (source.categoryTags?.length) {
    parts.push(...getCategoryTagLabels(source.categoryTags));
    for (const tag of source.categoryTags) {
      if (tag.category) parts.push(tag.category);
      if (tag.subCategory) parts.push(tag.subCategory);
    }
  }

  return parts.join(' ').toLowerCase();
}

/** 按空白切词（含全角空格），多个词为「同时命中」语义 */
export function tokenizeQuery(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/[\s\u3000]+/)
    .filter(Boolean);
}

/** 所有词都出现在 haystack 中才算命中 */
export function matchesQuery(haystack: string, tokens: string[]): boolean {
  if (tokens.length === 0) return true;
  return tokens.every((token) => haystack.includes(token));
}

/** 单条实体是否命中查询词 */
export function matchesSearchSource(
  source: SearchableSource,
  query: string,
): boolean {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return true;
  return matchesQuery(buildHaystack(source), tokens);
}

export type SearchResultItem = {
  id: string | number;
  type: 'image' | 'video' | 'guide' | 'photographer';
  title: string;
  thumbnail: string;
  description: string;
  tags: string[];
  date: string;
  bookmarks: number;
  shares: number;
  views: number;
  likes: number;
  loves: number;
  highlights?: string[];
  authorId?: string;
  authorAvatar?: string;
  avatar?: string;
  authorName?: string;
  author?: string;
  difficulty?: string;
  duration?: string;
  location?: string;
  joinDate?: string;
  followers?: number;
  worksCount?: number;
  publishDate?: string;
  bestTime?: string;
  camera?: string;
  verified?: boolean;
  online?: boolean;
  resolution?: string;
  name?: string;
  fps?: number;
  contacts?: ContactChannel[];
};

export function convertImageToSearchResult(
  image: GlobalImage,
): SearchResultItem {
  return {
    ...image,
    type: 'image' as const,
    thumbnail: image.url,
    description: image.title,
    tags: image.tags || [],
    date: image.date || '',
    bookmarks:
      typeof image.favorites === 'string'
        ? parseCount(image.favorites)
        : image.favorites || 0,
    shares:
      typeof image.shares === 'string'
        ? parseCount(image.shares)
        : image.shares || 0,
    views:
      typeof image.views === 'string'
        ? parseCount(image.views)
        : image.views || 0,
    likes:
      typeof image.likes === 'string'
        ? parseCount(image.likes)
        : image.likes || 0,
    loves:
      typeof image.loves === 'string'
        ? parseCount(image.loves)
        : image.loves || 0,
  };
}

export function convertVideoToSearchResult(
  video: GlobalVideo,
): SearchResultItem {
  // 视频卡片直接复用静态数据里的装饰标签
  const finalTags = (video.tags || []).slice(0, 3);
  const resolutionTag = video.resolution
    ? [video.resolution.toUpperCase()]
    : [];
  const displayTags = finalTags.length > 0 ? finalTags : resolutionTag;

  return {
    ...video,
    type: 'video' as const,
    thumbnail: video.poster,
    description: video.title,
    tags: displayTags,
    date: video.date || '',
    bookmarks:
      typeof video.bookmarks === 'string'
        ? parseCount(video.bookmarks)
        : video.bookmarks || 0,
    shares:
      typeof video.shares === 'string'
        ? parseCount(video.shares)
        : video.shares || 0,
    views:
      typeof video.views === 'string'
        ? parseCount(video.views)
        : video.views || 0,
    likes:
      typeof video.likes === 'string'
        ? parseCount(video.likes)
        : video.likes || 0,
    loves:
      typeof video.loves === 'string'
        ? parseCount(video.loves)
        : video.loves || 0,
    resolution: video.resolution || '',
    fps: video.fps || 0,
    duration: video.duration || '',
  };
}

export function convertGuideToSearchResult(
  guide: GlobalGuide,
): SearchResultItem {
  return {
    ...guide,
    type: 'guide' as const,
    thumbnail: guide.cover,
    description: guide.excerpt || '',
    tags: guide.tags || [],
    date: guide.publishDate || '',
    bookmarks:
      typeof guide.bookmarks === 'string'
        ? parseCount(guide.bookmarks)
        : guide.bookmarks || 0,
    shares:
      typeof guide.shares === 'string'
        ? parseCount(guide.shares)
        : guide.shares || 0,
    views:
      typeof guide.views === 'string'
        ? parseCount(guide.views)
        : guide.views || 0,
    likes:
      typeof guide.likes === 'string'
        ? parseCount(guide.likes)
        : guide.likes || 0,
    loves:
      typeof guide.loves === 'string'
        ? parseCount(guide.loves)
        : guide.loves || 0,
    authorName: guide.author || '',
    authorAvatar: guide.authorAvatar || '',
    difficulty: guide.difficulty || '',
    location: guide.location || '',
    bestTime: guide.bestTime || '',
    duration: guide.duration || '',
    highlights: guide.highlights || [],
  };
}

export function convertPhotographerToSearchResult(
  photographer: GlobalPhotographer,
): SearchResultItem {
  return {
    ...photographer,
    type: 'photographer' as const,
    thumbnail: photographer.avatar,
    description: photographer.bio || '',
    tags: photographer.tags || [],
    date: photographer.joinDate || '',
    bookmarks:
      typeof photographer.bookmarks === 'string'
        ? parseCount(photographer.bookmarks)
        : photographer.bookmarks || 0,
    shares: 0,
    views:
      typeof photographer.views === 'string'
        ? parseCount(photographer.views)
        : photographer.views || 0,
    likes:
      typeof photographer.likes === 'string'
        ? parseCount(photographer.likes)
        : photographer.likes || 0,
    loves: 0,
    followers:
      typeof photographer.followers === 'string'
        ? parseCount(photographer.followers)
        : photographer.followers || 0,
    worksCount:
      typeof photographer.worksCount === 'string'
        ? parseCount(photographer.worksCount)
        : photographer.worksCount || 0,
    verified: photographer.verified || false,
    online: photographer.isOnline || false,
    joinDate: photographer.joinDate || '',
    location: photographer.location || '',
  };
}

export function sanitizeKeyword(keyword: string): string {
  const sanitized = keyword
    .replace(/[\s\t\n\r]+/g, ' ')
    .replace(/[^\u4e00-\u9fa5a-zA-Z0-9\s\-_.,，。！!？?、]/g, '')
    .trim()
    .substring(0, 50);

  return sanitized;
}

export function sortSearchResults(
  results: SearchResultItem[],
  sortBy: string,
): SearchResultItem[] {
  if (sortBy === 'latest') {
    const timeCache = new Map<SearchResultItem, number>();
    const getTime = (item: SearchResultItem) => {
      let t = timeCache.get(item);
      if (t === undefined) {
        t = item.date ? new Date(item.date).getTime() : 0;
        timeCache.set(item, t);
      }
      return t;
    };
    return [...results].sort((a, b) => getTime(b) - getTime(a));
  }

  const getViews = (item: SearchResultItem) => Number(item.views || 0);
  const getLikes = (item: SearchResultItem) => Number(item.likes || 0);
  const getLoves = (item: SearchResultItem) => Number(item.loves || 0);
  const getBookmarks = (item: SearchResultItem) => Number(item.bookmarks || 0);
  const getShares = (item: SearchResultItem) => Number(item.shares || 0);
  const getFollowers = (item: SearchResultItem) => Number(item.followers || 0);

  return [...results].sort((a, b) => {
    switch (sortBy) {
      case 'views':
        return getViews(b) - getViews(a);
      case 'likes':
        return getLikes(b) - getLikes(a);
      case 'loves':
        return getLoves(b) - getLoves(a);
      case 'bookmarks':
        return getBookmarks(b) - getBookmarks(a);
      case 'shares':
        return getShares(b) - getShares(a);
      case 'followers':
        return getFollowers(b) - getFollowers(a);
      case 'relevance':
      default:
        return (
          getLikes(b) * 0.5 +
          getViews(b) * 0.3 +
          getBookmarks(b) * 0.2 -
          (getLikes(a) * 0.5 + getViews(a) * 0.3 + getBookmarks(a) * 0.2)
        );
    }
  });
}

export function filterSearchResults(
  results: SearchResultItem[],
  _keyword: string,
  type: string,
): SearchResultItem[] {
  if (type !== 'all') {
    return results.filter((item) => item.type === type);
  }
  return results;
}
