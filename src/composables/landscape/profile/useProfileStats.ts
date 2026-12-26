import { computed, type Ref } from 'vue';
import { useInteractionStore, useUploadStore } from '@/stores/landscape';
import type { ProfileStat, User } from '@/typesOfPages/landscape';

const formatMetric = (num: number) => num.toLocaleString('en-US');

export function useProfileStats(user: Ref<User>) {
  const interactionStore = useInteractionStore();
  const uploadStore = useUploadStore();

  /**
   * 头部只展示 4 个核心指标：
   * 作品 / 粉丝（别人关注我）/ 关注（我关注的人）/ 获赞（别人赞我）
   * 「收藏」「喜欢」属于浏览者侧数据，与下方选项卡重复，不再放进头部。
   * 作品数 = 静态档案作品数 + 本地上传作品数，保证发布后数据自洽。
   */
  /** 自己上传作品获得的点赞（实时累计，点赞 / 取消点赞都会即时回写） */
  const uploadLikesReceived = computed(() =>
    uploadStore.works.reduce(
      (sum, work) => sum + interactionStore.getCount(work.id).likes,
      0,
    ),
  );

  const stats = computed<ProfileStat[]>(() => [
    {
      key: 'works',
      label: '作品',
      value: formatMetric(
        (user.value.stats?.works ?? 0) + uploadStore.publishedCount,
      ),
    },
    {
      key: 'followers',
      label: '粉丝',
      value: formatMetric(user.value.stats?.followers ?? 0),
    },
    {
      key: 'following',
      label: '关注',
      // 关注关系存在 interactionStore 里，与「我的关注」选项卡保持一致
      value: formatMetric(interactionStore.followingCount),
    },
    {
      key: 'likes',
      label: '获赞',
      value: formatMetric(
        (user.value.stats?.likes ?? 0) + uploadLikesReceived.value,
      ),
    },
  ]);

  const getDisplayCount = (item: any) => {
    const c = interactionStore.getCount(item.id);
    return {
      likes: c.likes,
      loves: c.loves,
      favorites: c.favorites,
      shares: c.shares,
      views: c.views,
    };
  };

  return {
    stats,
    getDisplayCount,
  };
}
