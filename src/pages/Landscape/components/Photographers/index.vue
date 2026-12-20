<template>
  <div class="photographers-page">
    <!-- 宇宙背景 -->
    <div class="cosmic-background">
      <div class="cosmic-gradient"></div>
      <div class="cosmic-particles"></div>
      <div class="cosmic-overlay"></div>
    </div>

    <!-- 页面头部 -->
    <PageHeader />

    <!-- 右侧定位导航 -->
    <SideNav />

    <!-- 精选作品展示 -->
    <FeaturedWorks @preview="openWorkPreview" />

    <!-- 推荐摄影师 -->
    <FeaturedPhotographers
      @preview="openWorkPreview"
      @toggle-follow="toggleFollow"
    />

    <!-- 新晋摄影师 -->
    <NewPhotographers
      @preview="openWorkPreview"
      @toggle-follow="toggleFollow"
    />

    <!-- 所有摄影师 -->
    <AllPhotographers
      @preview="openWorkPreview"
      @toggle-follow="toggleFollow"
    />

    <!-- 摄影师排行榜 -->
    <RankingSection @preview="openWorkPreview" />

    <!-- 作品预览模态框 -->
    <WorkPreviewModal :preview-work="previewWork" @close="closeWorkPreview" />
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue';
  defineOptions({ name: 'Photographers' });
  import { showMessage } from '@/utils/landscape';
  import {
    useInteractionStore,
    useLandscapeDataStore,
  } from '@/stores/landscape';
  import type { Photographer } from '@/typesOfPages/landscape';

  import PageHeader from './components/PageHeader/index.vue';
  import SideNav from './components/SideNav/index.vue';
  import FeaturedWorks from './components/FeaturedWorks/index.vue';
  import FeaturedPhotographers from './components/FeaturedPhotographers/index.vue';
  import NewPhotographers from './components/NewPhotographers/index.vue';
  import AllPhotographers from './components/AllPhotographers/index.vue';
  import RankingSection from './components/RankingSection/index.vue';
  import WorkPreviewModal from './components/WorkPreviewModal/index.vue';

  interface PreviewWork {
    id?: string;
    globalWorkId?: string;
    image?: string;
    cover?: string;
    type?: string;
    duration?: string;
    videoUrl?: string;
    title?: string;
    author?: string;
    authorId?: string;
    authorAvatar?: string;
  }

  const previewWork = ref<PreviewWork | null>(null);
  const interactionStore = useInteractionStore();
  const dataStore = useLandscapeDataStore();

  // 视频作品分散在多个子模块里展示，统一登记互动基数，
  // 保证预览弹窗里的点赞/收藏等数字与数据源一致
  watch(
    () => dataStore.getAllVideos().length,
    () => {
      const videos = dataStore.getAllVideos();
      if (videos.length === 0) return;
      interactionStore.registerBatch(
        videos.map((video) => ({
          id: video.id,
          counts: {
            likes: video.likes || 0,
            loves: video.loves || 0,
            favorites: video.bookmarks || 0,
            views: video.views || 0,
            shares: video.shares || 0,
          },
        })),
      );
    },
    { immediate: true },
  );

  const toggleFollow = (photographer: Photographer) => {
    const photographerId = String(photographer.id);
    const isAdded = interactionStore.toggleFollowPhotographer(photographerId);
    if (isAdded) {
      showMessage.follow.success(photographer.name);
    } else {
      showMessage.follow.cancel(photographer.name);
    }
  };

  const openWorkPreview = (work: string | PreviewWork) => {
    if (typeof work === 'string') {
      previewWork.value = { image: work, type: 'photo' };
    } else {
      previewWork.value = work;
    }
  };

  const closeWorkPreview = () => {
    previewWork.value = null;
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
