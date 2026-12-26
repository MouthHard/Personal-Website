export const IMAGE_DEFAULTS = {
  camera: 'Sony A7R V',
  lens: '14mm f/1.8',
  iso: 3200,
  aperture: 'f/2.8',
  shutterSpeed: '30s',
  focalLength: '14mm',
  tags: ['风光', '星空', '延时'] as string[],
  tag2: '热门推荐',
  tag3: '编辑精选',
} as const;

export const VIDEO_DEFAULTS = {
  codec: 'H.264',
  resolution: '4K',
  fps: 30,
  duration: '3:24',
  tags: ['风光', '延时', '旅行'] as string[],
  tag2: '精选视频',
  tag3: '热门推荐',
} as const;

/** 旅游攻略兜底文案：只保留通用旅行信息，不再出现摄影器材类默认内容 */
export const GUIDE_DEFAULTS = {
  summary: '暂无简介',
  difficulty: 'beginner' as const,
  rating: 4.7,
  ratingCount: 50,
  readTime: '8',
  saves: 0,
  comments: 0,
  season: '全年',
  transport: '公共交通 / 自驾',
  budget: '人均 2000-5000 元',
  audience: '首次到访的自由行游客',
  highlights: ['经典风景', '地道美食', '省心路线'] as string[],
  accommodation: '交通便利的酒店或特色民宿',
  language: '当地通用语言',
  warnings: ['出发前核对门票与开放时间'] as string[],
  tips: ['建议提前预订住宿与门票'] as string[],
} as const;

export const DATE_DEFAULTS = {
  fallback: '2024-03-15',
} as const;

export const AUTHOR_DEFAULTS = {
  name: '未知作者',
  avatar: '',
  id: '',
  verified: false,
} as const;
