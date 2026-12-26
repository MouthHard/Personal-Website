import type { DisplayCounts, BaseItemData } from './types';
import type {
  GlobalPhotographer,
  GlobalPhotographerWork,
} from '@/typesOfPages/landscape/data';
import type { SocialLink } from '@/typesOfPages/landscape/common';
import { useLandscapeDataStore } from '@/stores/landscape/data';
import { useInteractionStore } from '@/stores/landscape';
import {
  IMAGE_DEFAULTS,
  VIDEO_DEFAULTS,
  GUIDE_DEFAULTS,
  DATE_DEFAULTS,
  AUTHOR_DEFAULTS,
} from '@/constants/landscape/defaults';
import { parseCount } from '@/utils/landscape/format';

/**
 * 旧版收藏 / 喜爱记录里可能残留已下架的攻略 ID，dataStore 查不到完整攻略。
 * 此时用通用文旅行程骨架补齐各个详情子模块，避免个人页行李箱弹窗只剩空挂牌，
 * 同时不编造具体票价、海拔等会随季节变化的硬信息。
 */
const buildFallbackGuideDetail = (item: any) => {
  const dest = item.location || '目的地';
  return {
    bestTime: '出行前核对目的地当季开放时间与天气，避开连续降雨与极端气温',
    weather: '出发前 3 天查看当地预报，按昼夜温差准备防风保暖与雨具',
    transportation: '抵达后优先选择公共交通或正规网约车，景区之间预留换乘时间',
    budgetDetail:
      '按大交通、住宿、门票与餐饮四项分别预留，旺季价格与余票以官方实时公示为准',
    accommodation:
      '建议住在交通枢纽或景区入口步行可达的区域，旺季提前预订可退房',
    language: '当地通用语言，景区与车站通常可用简明普通话或英文沟通',
    transport: item.transport || '公共交通 / 自驾',
    audience: '首次到访的自由行游客',
    budget: '人均 2000-5000 元',
    highlights: ['经典风景', '地道美食', '省心路线'],
    warnings: [
      '出发前核对门票与开放时间',
      '热门景区实行实名预约，旺季建议提前订票订房',
    ],
    sections: [
      {
        title: '行前准备｜先约票再订房',
        items: [
          `确认${dest}当季开放时间、入园规则与交通接驳方式，再锁定住宿；`,
          '热门景区多实行实名预约，身份证原件随身带，优惠证件一并备齐；',
          '旺季住宿先订可免费取消的房源，临近出发再按天气微调。',
        ],
      },
      {
        title: '交通与住宿｜少走回头路',
        items: [
          `到${dest}后优先选公共交通或正规网约车，避免临时包车议价；`,
          '住宿尽量选在景区入口或换乘站步行 10 分钟内，早晚错峰更从容；',
          '跨城换乘留足 1-2 小时缓冲，别把末班车卡得太紧。',
        ],
      },
      {
        title: '游玩路线｜按体力分层安排',
        items: [
          '第一天以适应环境和周边轻量游览为主，不排满高强度项目；',
          '核心景点尽量安排在开园后第一时段或下午错峰，避开团队高峰；',
          '预留半天机动时间应对天气变化，遇到临时调整可及时改线。',
        ],
      },
      {
        title: '美食与预算｜吃得地道不踩雷',
        items: [
          '优先选择本地人常去的餐馆，点菜先问清计价方式（按份 / 按斤）；',
          '景区内餐饮价格偏高，可备水和简餐，正餐安排在镇上或街区；',
          '门票、观光车、索道等二次消费单独列预算，出发前核对官方价目。',
        ],
      },
    ],
    equipments: [
      {
        icon: '🎫',
        title: '证件与预约',
        items: [
          '身份证原件（实名入园必带）',
          '提前在官方渠道完成门票预约',
          '学生证 / 老人证等优惠证件',
        ],
      },
      {
        icon: '🧥',
        title: '穿搭与行李',
        items: [
          '按当季温差备防风外套与舒适步行鞋',
          '雨具、防晒用品与轻便双肩包',
          '充电宝、保温杯与少量零食',
        ],
      },
      {
        icon: '💊',
        title: '健康与应急',
        items: [
          '常用药与创可贴',
          '少量现金以备信号不佳',
          '保存景区服务热线与最近医院位置',
        ],
      },
    ],
    tickets: [
      { label: '购票渠道', value: '以景区官方小程序 / 官网实名预约为准' },
      {
        label: '票价核对',
        value: '大门票、观光车与索道可能分开计费，出发前看清套票内容',
      },
      {
        label: '入园时段',
        value: '留意停止入园时间与限流公告，建议预留半天以上游览',
      },
    ],
    packingList: [
      '身份证与优惠证件',
      '舒适防滑步行鞋',
      '防风外套或雨具',
      '防晒与保湿用品',
      '常用药',
      '充电宝与少量零食',
    ],
    safetyNotes: [
      '山区与户外天气变化快，随身带雨具与保暖层，不走未开放步道',
      '涉水、高原或盘山路段按现场提示行动，量力而行不赶时间',
      '景区观光车与索道末班时间以当日公示为准，别错过返程',
    ],
    guideTips: [
      {
        type: 'info',
        title: '预约先于出发',
        content: `热门时段去${dest}建议先确认门票与住宿，再安排交通与每日路线。`,
      },
      {
        type: 'tip',
        title: '错峰更省心',
        content: '早开园前抵达或午后入园通常排队更短，中午可安排用餐与休息。',
      },
      {
        type: 'warning',
        title: '别踩的坑',
        content:
          '拒绝车站与景区门口的非正规拉客、低价带路，二次消费先问清价格。',
      },
    ],
    tips: [] as string[],
    dining: [
      '优先体验当地特色主食与小吃',
      '向店家问清分量与计价再点菜',
      '景区内自备水和简餐，正餐回镇上吃更划算',
    ],
    routePoints: [
      `出发地(大交通) - 抵达${dest}交通枢纽`,
      `${dest}(住宿) - 办理入住并熟悉周边换乘点`,
      '核心景区(游览) - 按预约时段入园，预留半天以上',
      '周边街区(漫游) - 品尝本地美食与散步休整',
      '返程(交通) - 核对末班车与退房时间',
    ],
    tags: ['旅行攻略', '门票预约', '自由行', '美食推荐'],
  };
};

export function useProfileTransform() {
  const dataStore = useLandscapeDataStore();
  const interactionStore = useInteractionStore();

  const resolveAuthor = (
    item: any,
  ): { author: string; authorId: string; authorAvatar: string } => {
    if (item.authorId) {
      const photographer = dataStore.getPhotographer(item.authorId);
      if (photographer) {
        return {
          author: photographer.name,
          authorId: item.authorId,
          authorAvatar: photographer.avatar,
        };
      }
    }

    if (item.type === 'image' || !item.type) {
      const image = dataStore.getImage(item.id);
      if (image) {
        const photographer = image.authorId
          ? dataStore.getPhotographer(image.authorId)
          : null;
        return {
          author: photographer?.name || image.author || AUTHOR_DEFAULTS.name,
          authorId: image.authorId || AUTHOR_DEFAULTS.id,
          authorAvatar: photographer?.avatar || AUTHOR_DEFAULTS.avatar,
        };
      }
    } else if (item.type === 'video') {
      const video = dataStore.getVideo(item.id);
      if (video) {
        const photographer = video.authorId
          ? dataStore.getPhotographer(video.authorId)
          : null;
        return {
          author: photographer?.name || video.author || AUTHOR_DEFAULTS.name,
          authorId: video.authorId || AUTHOR_DEFAULTS.id,
          authorAvatar:
            photographer?.avatar ||
            video.authorAvatar ||
            AUTHOR_DEFAULTS.avatar,
        };
      }
    } else if (item.type === 'guide') {
      const guide = dataStore.getGuide(item.id);
      if (guide) {
        const photographer = guide.authorId
          ? dataStore.getPhotographer(guide.authorId)
          : null;
        return {
          author: photographer?.name || guide.author || AUTHOR_DEFAULTS.name,
          authorId: guide.authorId || AUTHOR_DEFAULTS.id,
          authorAvatar:
            photographer?.avatar ||
            guide.authorAvatar ||
            AUTHOR_DEFAULTS.avatar,
        };
      }
    }

    return {
      author: item.author || AUTHOR_DEFAULTS.name,
      authorId: item.authorId || AUTHOR_DEFAULTS.id,
      authorAvatar: item.authorAvatar || AUTHOR_DEFAULTS.avatar,
    };
  };

  const transformPhotographerData = (photographer: GlobalPhotographer) => {
    return {
      id: photographer.id,
      name: photographer.name,
      avatar: photographer.avatar,
      title: photographer.title,
      bio: photographer.bio,
      location: photographer.location,
      works: photographer.works,
      worksCount: parseCount(String(photographer.worksCount || '0')),
      followers: photographer.followers,
      views: photographer.views,
      likes: photographer.likes,
      tags: photographer.tags,
      verified: photographer.verified,
      isFollowing: interactionStore.isFollowing(photographer.id),
      recentWorks: [...(photographer.worksPreview || [])]
        .sort((a: GlobalPhotographerWork, b: GlobalPhotographerWork) => {
          const la = typeof a === 'string' ? 0 : a.likes || 0;
          const lb = typeof b === 'string' ? 0 : b.likes || 0;
          return lb - la;
        })
        .slice(0, 3)
        .map((w: GlobalPhotographerWork) =>
          typeof w === 'string' ? w : w.image || w.cover || '',
        ),
      rating: photographer.rating,
      equipment: photographer.equipment.join(' / '),
      experience: photographer.experience || '',
      joinDate: photographer.joinDate || '',
      awards: photographer.awards || [],
      onlineStatus: photographer.isOnline ? 'online' : 'offline',
      socials:
        photographer.socials?.map((s: SocialLink) => ({
          platform: s.platform,
          iconPath: '',
          url: s.url || '#',
        })) || [],
      contact: photographer.contact || {},
    };
  };

  const createBaseData = (
    item: any,
    displayCounts: DisplayCounts,
  ): BaseItemData => {
    const imageUrl =
      item.image || item.url || item.thumbnail || item.cover || '';
    return {
      id: item.id,
      title: item.title,
      thumbnail: item.thumbnail || item.image || item.url || item.cover || '',
      image: imageUrl,
      location: item.location || '未知地点',
      category: item.category,
      likes: displayCounts.likes,
      loves: displayCounts.loves,
      views: displayCounts.views,
      favorites: displayCounts.favorites,
      shares: displayCounts.shares,
      icon: item.icon,
      quality: item.quality,
      duration: item.duration,
    };
  };

  const transformGuideData = (item: any, baseData: BaseItemData) => {
    const authorInfo = resolveAuthor(item);
    // 从 dataStore 拉取完整攻略数据，确保内容与攻略页面一致；
    // 旧版收藏若已下架，则用通用文旅骨架补齐详情模块
    const fullGuide = dataStore.getGuide(item.id) as any;
    const fallbackDetail = fullGuide ? null : buildFallbackGuideDetail(item);
    const g = fullGuide || { ...item, ...fallbackDetail };

    // tips: GlobalGuide 是 GuideTip[]，GuideItem 是 string[]
    const rawTips = g.tips;
    const tips = rawTips
      ? fullGuide
        ? rawTips.map((t: any) =>
            typeof t === 'string'
              ? t
              : t.title + (t.content ? `：${t.content}` : ''),
          )
        : rawTips
      : GUIDE_DEFAULTS.tips;

    return {
      ...baseData,
      ...authorInfo,
      summary: g.summary || g.excerpt || GUIDE_DEFAULTS.summary,
      authorVerified: g.authorVerified || AUTHOR_DEFAULTS.verified,
      difficulty: g.difficulty || GUIDE_DEFAULTS.difficulty,
      rating: g.rating || GUIDE_DEFAULTS.rating,
      ratingCount: g.ratingCount || GUIDE_DEFAULTS.ratingCount,
      readTime: g.readTime || GUIDE_DEFAULTS.readTime,
      saves: g.saves || g.bookmarks || GUIDE_DEFAULTS.saves,
      comments: g.comments || GUIDE_DEFAULTS.comments,
      date: g.date || g.publishDate || DATE_DEFAULTS.fallback,
      isEditorPick: g.isEditorPick || false,
      duration: g.duration || baseData.duration,
      season: g.season || GUIDE_DEFAULTS.season,
      transport: g.transport || g.travelMode || GUIDE_DEFAULTS.transport,
      budget: g.budget || GUIDE_DEFAULTS.budget,
      audience: g.audience || GUIDE_DEFAULTS.audience,
      highlights: g.highlights || GUIDE_DEFAULTS.highlights,
      accommodation: g.accommodation || GUIDE_DEFAULTS.accommodation,
      language: g.language || GUIDE_DEFAULTS.language,
      warnings: g.warnings || GUIDE_DEFAULTS.warnings,
      tips,
      // 动态模块字段：完整搬用 Guides 攻略内容，有值才传，不兜底默认值
      sections: g.sections,
      equipments: g.equipments,
      guideTips: fullGuide ? g.tips : g.guideTips,
      routePoints: g.routePoints,
      tickets: g.tickets,
      dining: g.dining,
      packingList: g.packingList,
      safetyNotes: g.safetyNotes,
      bestTime: g.bestTime,
      weather: g.weather,
      transportation: g.transportation,
      budgetDetail: g.budgetDetail,
      altitude: g.altitude,
      temperature: g.temperature,
      content: g.content,
      tags: g.tags,
      travelMode: g.travelMode,
      sceneryTheme: g.sceneryTheme,
    };
  };

  const transformImageData = (item: any, baseData: BaseItemData) => {
    const authorInfo = resolveAuthor(item);
    // 上传作品会携带自己的标签；静态/收藏数据缺省时才回退默认标签
    const hasOwnTags = Array.isArray(item.tags) && item.tags.length > 0;
    return {
      ...baseData,
      ...authorInfo,
      camera: item.camera || IMAGE_DEFAULTS.camera,
      lens: IMAGE_DEFAULTS.lens,
      iso: IMAGE_DEFAULTS.iso,
      aperture: IMAGE_DEFAULTS.aperture,
      shutterSpeed: IMAGE_DEFAULTS.shutterSpeed,
      focalLength: IMAGE_DEFAULTS.focalLength,
      date: item.date || DATE_DEFAULTS.fallback,
      tags: hasOwnTags ? [...item.tags] : [...IMAGE_DEFAULTS.tags],
      // 上传作品可显式传空串来隐藏第二、三个标签；未传时保留原默认值
      tag2: item.tag2 !== undefined ? item.tag2 : IMAGE_DEFAULTS.tag2,
      tag3: item.tag3 !== undefined ? item.tag3 : IMAGE_DEFAULTS.tag3,
    };
  };

  const transformVideoData = (item: any, baseData: BaseItemData) => {
    const authorInfo = resolveAuthor(item);
    const hasOwnTags = Array.isArray(item.tags) && item.tags.length > 0;
    return {
      ...baseData,
      ...authorInfo,
      duration: item.duration || VIDEO_DEFAULTS.duration,
      resolution: item.resolution || VIDEO_DEFAULTS.resolution,
      fps: item.fps || VIDEO_DEFAULTS.fps,
      codec: VIDEO_DEFAULTS.codec,
      date: item.date || DATE_DEFAULTS.fallback,
      description: item.summary || item.description || '精彩视频内容',
      tags: hasOwnTags ? [...item.tags] : [...VIDEO_DEFAULTS.tags],
      tag2: item.tag2 !== undefined ? item.tag2 : VIDEO_DEFAULTS.tag2,
      tag3: item.tag3 !== undefined ? item.tag3 : VIDEO_DEFAULTS.tag3,
    };
  };

  return {
    transformPhotographerData,
    createBaseData,
    transformGuideData,
    transformImageData,
    transformVideoData,
  };
}
