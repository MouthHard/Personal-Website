// ============================================
// 风景摄影分类系统 - 导航分类
// 导航仅保留「主题」「地点」两个大分类；
// 时间 / 天气 / 技术 / 风格 / 元素只作为卡片装饰标签。
// ============================================

import type { Category } from '@/typesOfPages/landscape';
export type { Category };

// ============================================
// 一级分类：主题分类（5 组 / 21 末级）
// 按「拍摄主体」单一标准切分，组间与末级间互斥：
// 山川地貌 / 水域水景 / 森林植被 / 天象光影 / 城乡人文
// 季节、时段、天气、技法、风格、元素均为卡片装饰标签，不进导航。
// 0 件热门题材（雪景/河流/湿地/古迹古镇）保留占位，点进对应空态。
// ============================================
const themeCategories: Category[] = [
  {
    id: 'landform',
    name: '山川地貌',
    icon: '🏔️',
    description: '山峰、峡谷、沙漠与冰川',
    children: [
      {
        id: 'mountain',
        name: '山峦',
        icon: '🏔️',
        description: '山峰、雪山、山脉',
      },
      {
        id: 'valley',
        name: '峡谷',
        icon: '⛰️',
        description: '峡谷、沟壑、峡湾',
      },
      {
        id: 'desert',
        name: '沙漠',
        icon: '🏜️',
        description: '沙漠、戈壁、沙丘',
      },
      {
        id: 'glacier',
        name: '冰川',
        icon: '🧊',
        description: '冰川、冰盖、冰原',
      },
      {
        id: 'snow-scene',
        name: '雪景',
        icon: '❄️',
        description: '积雪、雪原、冬日雪景',
      },
    ],
  },
  {
    id: 'water',
    name: '水域水景',
    icon: '🌊',
    description: '海岸、湖泊与瀑布',
    children: [
      {
        id: 'beach',
        name: '海岸',
        icon: '🏖️',
        description: '海滩、海岛、水上屋',
      },
      {
        id: 'lake',
        name: '湖泊',
        icon: '💧',
        description: '湖泊、静水、倒影',
      },
      {
        id: 'waterfall',
        name: '瀑布',
        icon: '💦',
        description: '瀑布、跌水',
      },
      {
        id: 'river',
        name: '河流',
        icon: '🏞️',
        description: '江河、溪流、水道',
      },
      {
        id: 'wetland',
        name: '湿地',
        icon: '🦆',
        description: '沼泽、滩涂、湿地',
      },
    ],
  },
  {
    id: 'vegetation',
    name: '森林植被',
    icon: '🌲',
    description: '森林、草原与花卉',
    children: [
      {
        id: 'forest',
        name: '森林',
        icon: '🌲',
        description: '森林、树林、生态',
      },
      {
        id: 'grassland',
        name: '草原',
        icon: '🌾',
        description: '草原、牧场、原野',
      },
      {
        id: 'flowers',
        name: '花卉',
        icon: '🌸',
        description: '樱花、花海、花卉',
      },
    ],
  },
  {
    id: 'sky',
    name: '天象光影',
    icon: '🌌',
    description: '日出日落、星空与极光',
    children: [
      {
        id: 'morning-glow',
        name: '日出日落',
        icon: '🌅',
        description: '朝霞、晨光、日落余晖',
      },
      {
        id: 'starry',
        name: '星空',
        icon: '⭐',
        description: '银河、星轨、暗夜',
      },
      {
        id: 'aurora',
        name: '极光',
        icon: '🌌',
        description: '北极光、极光光帘',
      },
      {
        id: 'clouds',
        name: '云海云雾',
        icon: '☁️',
        description: '云海、云雾、雾气',
      },
    ],
  },
  {
    id: 'urban',
    name: '城乡人文',
    icon: '🏙️',
    description: '天际线、夜景与人文古迹',
    children: [
      {
        id: 'skyline',
        name: '城市天际线',
        icon: '🌆',
        description: '天际线、航拍、地标建筑',
      },
      {
        id: 'nightview',
        name: '城市夜景',
        icon: '🌃',
        description: '夜景、灯光、长曝光',
      },
      {
        id: 'street',
        name: '街景人文',
        icon: '🛣️',
        description: '街道、巷弄、人文纪实',
      },
      {
        id: 'heritage',
        name: '古迹古镇',
        icon: '🏛️',
        description: '古建筑、古镇、乡村田园',
      },
    ],
  },
];

// ============================================
// 一级分类：地点分类（2 组 / 10 末级）
// ============================================
const locationCategories: Category[] = [
  {
    id: 'china',
    name: '中国',
    icon: '🇨🇳',
    description: '中华大地',
    children: [
      {
        id: 'china-west',
        name: '中国西部',
        icon: '🏔️',
        description: '西藏、新疆、青海、甘肃',
      },
      {
        id: 'china-east',
        name: '中国东部',
        icon: '🌊',
        description: '江浙沪、福建、山东',
      },
      {
        id: 'china-north',
        name: '中国北部',
        icon: '❄️',
        description: '北京、内蒙古、东北',
      },
      {
        id: 'china-south',
        name: '中国中南部',
        icon: '🌿',
        description: '云南、四川、湖北、湖南、广西、海南',
      },
    ],
  },
  {
    id: 'overseas',
    name: '海外',
    icon: '🌍',
    description: '海外风光',
    children: [
      {
        id: 'europe',
        name: '欧洲',
        icon: '🏰',
        description: '冰岛、挪威、瑞士、法国、意大利',
      },
      {
        id: 'americas',
        name: '美洲',
        icon: '🗽',
        description: '美国、加拿大、南美',
      },
      {
        id: 'asia',
        name: '亚洲',
        icon: '🌏',
        description: '日本、韩国、东南亚、中东',
      },
      {
        id: 'oceania',
        name: '大洋洲',
        icon: '🏝️',
        description: '新西兰、澳大利亚、太平洋海岛',
      },
      {
        id: 'africa',
        name: '非洲',
        icon: '🦁',
        description: '北非、东非、南非',
      },
      {
        id: 'antarctica',
        name: '南极洲',
        icon: '🐧',
        description: '南极大陆、极地考察站',
      },
    ],
  },
];

// 分类类型定义
interface CategoryGroup {
  key: string;
  name: string;
  icon: string;
  description: string;
  categories: Category[];
}

// 导航分类组：只有主题与地点
export const categoryGroups: CategoryGroup[] = [
  {
    key: 'theme',
    name: '主题',
    icon: '🎨',
    description: '按拍摄主题分类',
    categories: themeCategories,
  },
  {
    key: 'location',
    name: '地点',
    icon: '📍',
    description: '按地理位置分类',
    categories: locationCategories,
  },
];
