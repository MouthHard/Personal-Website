// ============================================
// 风景摄影分类系统 - 导航分类
// 导航仅保留「主题」「地点」两个大分类；
// 时间 / 天气 / 技术 / 风格 / 元素只作为卡片装饰标签。
// ============================================

import type { Category } from '@/typesOfPages/landscape';
export type { Category };

// ============================================
// 一级分类：主题分类（3 组 / 12 末级）
// ============================================
const themeCategories: Category[] = [
  {
    id: 'nature',
    name: '自然风物',
    icon: '🌿',
    description: '山川原野与季节风物',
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
        id: 'beach',
        name: '海岸',
        icon: '🏖️',
        description: '海滩、海岛、水上屋',
      },
      {
        id: 'spring',
        name: '春日',
        icon: '🌸',
        description: '樱花、春花、新绿',
      },
    ],
  },
  {
    id: 'sky',
    name: '天象光影',
    icon: '🌌',
    description: '日出日落与星空极光',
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
    ],
  },
  {
    id: 'urban',
    name: '城市人文',
    icon: '🏙️',
    description: '城市建筑与街头人文',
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
    ],
  },
];

// ============================================
// 一级分类：地点分类（2 组 / 9 末级）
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
