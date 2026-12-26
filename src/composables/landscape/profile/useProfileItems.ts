import { computed, type Ref } from 'vue';
import { useInteractionStore, useUploadStore } from '@/stores/landscape';
import type {
  InteractionItem,
  UploadedWorkMeta,
} from '@/typesOfPages/landscape';
import type { ProfileItem, DisplayCounts } from './types';
import { useProfileTransform } from './useProfileTransform';

export function useProfileItems(
  activeTab: Ref<string>,
  selectedCategory: Ref<string>,
  _images: Ref<any[]>,
  _videos: Ref<any[]>,
  _photographers: Ref<any[]>,
  _guides: Ref<any[]>,
) {
  const interactionStore = useInteractionStore();
  const uploadStore = useUploadStore();
  const {
    transformPhotographerData,
    createBaseData,
    transformGuideData,
    transformImageData,
    transformVideoData,
  } = useProfileTransform();

  const getDisplayCount = (item: InteractionItem): DisplayCounts => {
    const c = interactionStore.getCount(item.id);
    return {
      likes: c.likes,
      loves: c.loves,
      favorites: c.favorites,
      shares: c.shares,
      views: c.views,
    };
  };

  const processItemByType = (
    item: InteractionItem,
    prefix: string,
    gi: { value: number },
  ): ProfileItem[] => {
    const items: ProfileItem[] = [];
    const displayCounts = getDisplayCount(item);
    const baseData = createBaseData(item, displayCounts);

    const itemWithType = { ...item, type: item.type };

    if (item.type === 'guide') {
      items.push({
        type: 'guide',
        data: transformGuideData(itemWithType, baseData),
        id: `${prefix}-${item.id}`,
        globalIndex: gi.value++,
      });
    } else if (item.type === 'image') {
      items.push({
        type: 'image',
        data: transformImageData(itemWithType, baseData),
        id: `${prefix}-${item.id}`,
        globalIndex: gi.value++,
      });
    } else if (item.type === 'video') {
      items.push({
        type: 'video',
        data: transformVideoData(itemWithType, baseData),
        id: `${prefix}-${item.id}`,
        globalIndex: gi.value++,
      });
    } else {
      items.push({
        type: item.type,
        data: baseData,
        id: `${prefix}-${item.id}`,
        globalIndex: gi.value++,
      });
    }

    return items;
  };

  const processFollowingItems = (): ProfileItem[] => {
    const items: ProfileItem[] = [];
    let gi = 0;
    const followingPhotographers =
      interactionStore.getFollowingPhotographerData();

    for (const photographer of followingPhotographers) {
      items.push({
        type: 'photographer',
        data: transformPhotographerData(photographer),
        id: `follow-${photographer.id}`,
        globalIndex: gi++,
      });
    }

    return items;
  };

  const processFavoritesOrLikes = (
    type: 'favorites' | 'likes',
  ): ProfileItem[] => {
    const items: ProfileItem[] = [];
    const gi = { value: 0 };
    const prefix = type === 'favorites' ? 'fav' : 'love';

    const itemsData =
      type === 'favorites'
        ? interactionStore.getFavoritesByType(
            selectedCategory.value as InteractionItem['type'],
          )
        : interactionStore.getLovesByType(
            selectedCategory.value as InteractionItem['type'],
          );

    for (const item of itemsData) {
      // 收藏 / 喜爱记录里的本地上传作品：用 uploadStore 的最新 objectURL 与元数据还原，
      // 避免刷新后 objectURL 失效导致裂图，同时补全标签 / 日期 / 器材等字段
      const uploadMeta = uploadStore.works.find(
        (work) => work.id === item.id && item.type !== 'guide',
      );
      const resolved = uploadMeta ? buildUploadItem(uploadMeta) : item;
      items.push(...processItemByType(resolved, prefix, gi));
    }

    return items;
  };

  /**
   * 把本地上传元数据还原成卡片可消费的 InteractionItem。
   * 每次调用都从 uploadStore 取当前 objectURL，刷新页面 hydrated 后也能拿到新地址。
   */
  const buildUploadItem = (meta: UploadedWorkMeta): InteractionItem => {
    const mediaUrl = uploadStore.getMediaUrl(meta.mediaKey);
    const posterUrl = meta.posterKey
      ? uploadStore.getMediaUrl(meta.posterKey)
      : '';
    // 卡片标签位：第一张是分类，随后展示用户填写的前两个标签
    const base = {
      id: meta.id,
      title: meta.title,
      location: meta.location,
      category: meta.category,
      author: meta.author,
      authorId: meta.authorId,
      tags: [...meta.tags],
      tag2: meta.tags[0] ?? '',
      tag3: meta.tags[1] ?? '',
      date: meta.capturedAt,
      timestamp: meta.createdAt,
      image: mediaUrl,
      url: mediaUrl,
      thumbnail: meta.type === 'video' ? posterUrl || mediaUrl : mediaUrl,
      views: 0,
      likes: 0,
      loves: 0,
      favorites: 0,
      shares: 0,
    };

    if (meta.type === 'image') {
      return {
        ...base,
        type: 'image' as const,
        camera: meta.camera,
        width: meta.width,
        height: meta.height,
      } as unknown as InteractionItem;
    }

    return {
      ...base,
      type: 'video' as const,
      duration: meta.duration,
      resolution: meta.resolution,
      description: meta.description,
      summary: meta.description,
      comments: 0,
    } as unknown as InteractionItem;
  };

  /**
   * 「我的上传」：数据来自 useUploadStore（localStorage 元数据 + IDB Blob）。
   * 按 selectedCategory 过滤 image / video；guide 形态本轮未做，返回空。
   * 复用 processItemByType → transformImageData / transformVideoData，
   * 保证上传卡片与榜单 / 收藏卡片走同一套渲染与交互。
   */
  const processUploadsItems = (): ProfileItem[] => {
    const category = selectedCategory.value;
    if (category === 'guide') return [];

    const gi = { value: 0 };
    const items: ProfileItem[] = [];
    const metas = uploadStore.works
      .filter((work) => work.type === category)
      .sort((a, b) => b.createdAt - a.createdAt || a.order - b.order);

    for (const meta of metas) {
      items.push(...processItemByType(buildUploadItem(meta), 'upload', gi));
    }

    return items;
  };

  const allItems = computed((): ProfileItem[] => {
    if (activeTab.value === 'following') {
      return processFollowingItems();
    }

    if (activeTab.value === 'favorites') {
      return processFavoritesOrLikes('favorites');
    }

    if (activeTab.value === 'likes') {
      return processFavoritesOrLikes('likes');
    }

    return processUploadsItems();
  });

  const getColumnItems = (colIndex: number, totalCols: number) => {
    return allItems.value.filter((_, i) => i % totalCols === colIndex);
  };

  return {
    allItems,
    getColumnItems,
  };
}
