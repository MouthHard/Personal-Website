<template>
  <div class="profile-page">
    <!-- 宇宙背景装饰 -->
    <div class="cosmic-bg">
      <div class="nebula"></div>
      <div class="stars"></div>
    </div>

    <!-- 顶部区：左侧登机牌卡片 + 右侧摄影器材箱（两行分类 tab），同一行占满大部分屏宽 -->
    <section class="profile-top">
      <ProfileHeader
        :user="user"
        :stats="stats"
        @update:user="handleUserUpdate"
      />

      <!-- 铝镁合金摄影器材箱：包住两行分类 tab -->
      <div class="gear-case">
        <span class="case-handle"></span>
        <span class="case-corner tl"></span>
        <span class="case-corner tr"></span>
        <span class="case-corner bl"></span>
        <span class="case-corner br"></span>
        <span class="case-latch left"></span>
        <span class="case-latch right"></span>

        <div class="case-lining">
          <!-- 内容导航 -->
          <ContentTabs v-model:activeTab="activeTab" :tabs="tabs" />

          <!-- 分类筛选 -->
          <CategoryFilter
            v-model:selectedCategory="selectedCategory"
            :categories="currentCategories"
          />
        </div>
      </div>
    </section>

    <!-- 作品展示区-->
    <section class="gallery-section">
      <div v-if="allItems.length > 0" class="gallery-masonry">
        <div v-for="col in columnCount" :key="col" class="masonry-col">
          <template
            v-for="item in getVisibleColumnItems(col - 1, columnCount)"
            :key="item.id"
          >
            <ImageCard
              v-if="item.type === 'image'"
              :item="item.data"
              :delay="`${item.globalIndex * 0.06}s`"
              :removable="activeTab === 'uploads'"
              @remove="requestRemoveUpload(item.data)"
            />
            <VideoCard
              v-else-if="item.type === 'video'"
              :item="item.data"
              :delay="`${item.globalIndex * 0.06}s`"
              :removable="activeTab === 'uploads'"
              @remove="requestRemoveUpload(item.data)"
            />
            <PhotographerCard
              v-else-if="item.type === 'photographer'"
              :item="item.data"
              :delay="`${item.globalIndex * 0.06}s`"
            />
            <GuideCard
              v-else-if="item.type === 'guide'"
              :item="item.data"
              :delay="`${item.globalIndex * 0.06}s`"
              :guide-list="guideItems"
            />
          </template>
        </div>
      </div>
      <div v-else class="empty-state">
        <div class="empty-orbit">
          <span class="orbit-dot d1"></span>
          <span class="orbit-dot d2"></span>
          <span class="orbit-dot d3"></span>
        </div>
        <div class="empty-icon-wrap">
          <div class="icon-ring"></div>
          <div class="icon-ring inner"></div>
          <div class="empty-icon">
            <CameraIcon />
          </div>
        </div>
        <h3>{{ getEmptyTitle }}</h3>
        <p>{{ getEmptyDescription }}</p>
        <div class="empty-hint">
          <SparkleIcon class="hint-spark" />
          <span>优质作品将被推荐至首页</span>
          <SparkleIcon class="hint-spark" />
        </div>
      </div>

      <div
        v-if="allItems.length > visibleCount"
        ref="scrollSentinel"
        class="scroll-sentinel"
      ></div>
    </section>

    <!-- 删除上传作品：二次确认，确认后清理媒体文件与互动数据 -->
    <ConfirmDialog
      v-model:visible="removeVisible"
      title="删除上传作品"
      :message="removeMessage"
      confirm-text="确认删除"
      cancel-text="再想想"
      @confirm="handleRemoveConfirm"
    />
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'Profile' });
  import {
    ref,
    computed,
    watch,
    onMounted,
    onUnmounted,
    nextTick,
    type Component,
  } from 'vue';
  import ProfileHeader from './components/ProfileHeader/index.vue';
  import ContentTabs from './components/ContentTabs/index.vue';
  import CategoryFilter from './components/CategoryFilter/index.vue';
  import ImageCard from './components/ImageCard/index.vue';
  import VideoCard from './components/VideoCard/index.vue';
  import PhotographerCard from './components/PhotographerCard/index.vue';
  import GuideCard from './components/GuideCard/index.vue';
  import ConfirmDialog from '@/pages/Landscape/components/common/ConfirmDialog/index.vue';
  import CameraIcon from '@/pages/Landscape/icons/common/CameraIcon.vue';
  import SparkleIcon from '@/pages/Landscape/icons/common/SparkleIcon.vue';
  import { useRoute } from 'vue-router';
  import { useInteractionStore, useUploadStore } from '@/stores/landscape';
  import {
    userProfile,
    profileTabs,
    profileCategories,
  } from '@/constants/landscape';
  import { useProfileViewData } from '@/composables/landscape';
  import { parseCount, showMessage } from '@/utils/landscape';
  import { loadJSON } from '@/services/static-data';
  import {
    useProfileItems,
    useProfileStats,
  } from '@/composables/landscape/profile';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import UploadIcon from '@/pages/Landscape/icons/common/UploadIcon.vue';
  import UserIcon from '@/pages/Landscape/icons/common/UserIcon.vue';
  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import VideoIcon from '@/pages/Landscape/icons/common/VideoIcon.vue';
  import BookIcon from '@/pages/Landscape/icons/common/BookIcon.vue';
  import type {
    User,
    GlobalImage,
    GlobalVideo,
    GlobalPhotographer,
    GlobalGuide,
    GuideItem,
  } from '@/typesOfPages/landscape';

  const interactionStore = useInteractionStore();
  const uploadStore = useUploadStore();
  const route = useRoute();

  const TAB_KEYS = ['favorites', 'likes', 'uploads', 'following'];
  const CATEGORY_KEYS = ['image', 'video', 'guide'];

  const resolveQueryTab = (): string => {
    const tab = route.query.tab;
    return typeof tab === 'string' && TAB_KEYS.includes(tab)
      ? tab
      : 'favorites';
  };

  const resolveQueryCategory = (): string => {
    const category = route.query.category;
    return typeof category === 'string' && CATEGORY_KEYS.includes(category)
      ? category
      : 'image';
  };

  // 支持从上传成功页跳转时直接落到「我的上传 / 对应分类」
  const activeTab = ref(resolveQueryTab());
  const selectedCategory = ref(resolveQueryCategory());

  // Profile 被 keep-alive 缓存，同路由 query 变化时需要手动同步
  watch(
    () => [route.query.tab, route.query.category],
    () => {
      activeTab.value = resolveQueryTab();
      selectedCategory.value = resolveQueryCategory();
    },
  );

  const user = ref<User>(userProfile);
  const baseTabs = profileTabs;
  // emoji → 图标库里的 SVG 组件（收藏/喜欢/上传/关注）
  const tabIcons: Component[] = [BookmarkIcon, HeartIcon, UploadIcon, UserIcon];
  // 图片/视频/攻略 → SVG 组件
  const categoryIcons: Record<string, Component> = {
    image: ImageIcon,
    video: VideoIcon,
    guide: BookIcon,
  };
  const categories = profileCategories.map((cat) => ({
    ...cat,
    icon: categoryIcons[cat.id],
  }));

  const handleUserUpdate = (updatedUser: User) => {
    user.value = updatedUser;
  };

  const { myImages, myVideos, myPhotographers, myGuides } =
    useProfileViewData();
  const images = computed(() => myImages());
  const videos = computed(() => myVideos());
  const photographers = computed(() => myPhotographers());
  const guides = computed(() => myGuides());

  const { stats } = useProfileStats(user);

  // 个人档案来自静态数据，缺失时回退到 constants 里的兜底档案
  const loadProfile = async () => {
    try {
      const data = await loadJSON<User>('landscape/profile.json');
      if (data) user.value = { ...user.value, ...data };
    } catch {
      // 保持兜底档案，不阻塞页面渲染
    }
  };

  watch(
    [images, videos, photographers, guides],
    ([newImages, newVideos, newPhotographers, newGuides]) => {
      const batch: Array<{
        id: string;
        counts: {
          likes: number;
          loves: number;
          views: number;
          favorites: number;
          shares: number;
        };
      }> = [];

      newImages.forEach((img: GlobalImage) =>
        batch.push({
          id: String(img.id),
          counts: {
            likes: img.likes || 0,
            loves: img.loves || 0,
            views: img.views || 0,
            favorites: img.favorites || 0,
            shares: img.shares || 0,
          },
        }),
      );
      newVideos.forEach((vid: GlobalVideo) =>
        batch.push({
          id: String(vid.id),
          counts: {
            likes: vid.likes || 0,
            loves: vid.loves || 0,
            views: vid.views || 0,
            favorites: vid.bookmarks || 0,
            shares: vid.shares || 0,
          },
        }),
      );
      newPhotographers.forEach((p: GlobalPhotographer) =>
        batch.push({
          id: String(p.id),
          counts: {
            likes: parseCount(p.likes || '0'),
            loves: 0,
            views: parseCount(String(p.views || '0')),
            favorites: parseCount(String(p.bookmarks || '0')),
            shares: 0,
          },
        }),
      );
      newGuides.forEach((guide: GlobalGuide) =>
        batch.push({
          id: String(guide.id),
          counts: {
            likes: guide.likes || 0,
            loves: guide.loves || 0,
            views: guide.views || 0,
            favorites: guide.bookmarks || 0,
            shares: guide.shares || 0,
          },
        }),
      );

      if (batch.length > 0) {
        interactionStore.registerBatch(batch);
      }
    },
    { immediate: true },
  );

  const tabs = computed(() => {
    return [
      {
        ...baseTabs[0],
        icon: tabIcons[0],
        count: interactionStore.favoritesCount,
      },
      { ...baseTabs[1], icon: tabIcons[1], count: interactionStore.lovesCount },
      { ...baseTabs[2], icon: tabIcons[2], count: uploadStore.publishedCount },
      {
        ...baseTabs[3],
        icon: tabIcons[3],
        count: interactionStore.followingCount,
      },
    ];
  });

  const dynamicCategories = computed(() => {
    const counts =
      activeTab.value === 'favorites'
        ? interactionStore.favoritesByTypeCount
        : interactionStore.lovesByTypeCount;

    return categories.map((cat) => ({
      ...cat,
      count: counts[cat.id as keyof typeof counts] || 0,
    }));
  });

  const { allItems } = useProfileItems(
    activeTab,
    selectedCategory,
    images,
    videos,
    photographers,
    guides,
  );

  // 供攻略弹窗内左右切换用的同组攻略列表
  const guideItems = computed(() =>
    allItems.value
      .filter((item) => item.type === 'guide')
      .map((item) => item.data as GuideItem),
  );

  const currentCategories = computed(() => {
    if (activeTab.value === 'following') {
      return [];
    }

    if (activeTab.value === 'favorites' || activeTab.value === 'likes') {
      return dynamicCategories.value;
    }

    const baseCategories = categories.map((cat) => ({ ...cat, count: 0 }));
    if (activeTab.value === 'uploads') {
      return baseCategories
        .filter((cat) => ['image', 'video', 'guide'].includes(cat.id))
        .map((cat) => ({
          ...cat,
          count:
            uploadCountsByType.value[cat.id as 'image' | 'video' | 'guide'],
        }));
    }

    return baseCategories;
  });

  // 上传作品的互动计数建档：与静态作品一致，点赞 / 喜爱 / 收藏后数字即时变化
  watch(
    () => uploadStore.works.map((work) => work.id),
    (ids) => {
      if (ids.length === 0) return;
      interactionStore.registerBatch(
        ids.map((id) => ({
          id,
          counts: { likes: 0, loves: 0, views: 0, favorites: 0, shares: 0 },
        })),
      );
    },
    { immediate: true },
  );

  const uploadCountsByType = computed(() => {
    const result = { image: 0, video: 0, guide: 0 };
    uploadStore.works.forEach((work) => {
      result[work.type] += 1;
    });
    return result;
  });

  /* ---------------- 删除上传作品 ---------------- */

  const removeVisible = ref(false);
  const removeTarget = ref<{ id: string; title: string } | null>(null);
  const removeMessage = computed(() => {
    const title = removeTarget.value?.title || '该作品';
    return `确定要删除「${title}」吗？删除后本地原文件与相关点赞、喜爱、收藏记录会一并清除，且无法恢复。`;
  });

  const requestRemoveUpload = (item: { id?: string; title?: string }) => {
    if (!item?.id) return;
    removeTarget.value = { id: item.id, title: item.title || '未命名作品' };
    removeVisible.value = true;
  };

  const handleRemoveConfirm = async () => {
    const target = removeTarget.value;
    removeTarget.value = null;
    if (!target) return;
    try {
      await uploadStore.removeUploaded(target.id);
      interactionStore.removeItemInteractions(target.id);
      showMessage.success('已删除该上传作品');
    } catch {
      showMessage.error('删除失败，请稍后重试');
    }
  };

  const getEmptyTitle = computed(() => {
    const titles: Record<string, string> = {
      following: '暂无关注的摄影师',
      favorites: '暂无收藏内容',
      likes: '暂无喜欢的内容',
      uploads: '暂无上传作品',
      collections: '暂无收藏集',
    };
    return titles[activeTab.value] || '暂无内容';
  });

  const getEmptyDescription = computed(() => {
    const descriptions: Record<string, string> = {
      following: '去发现页关注喜欢的摄影师吧',
      favorites: '浏览内容时点击收藏按钮添加到这里',
      likes: '浏览内容时点击喜欢按钮添加到这里',
      uploads: '开始上传你的第一个作品吧',
      collections: '创建你的第一个收藏集',
    };
    return descriptions[activeTab.value] || '这里还没有任何内容';
  });

  const PAGE_SIZE = 12;
  const visibleCount = ref(PAGE_SIZE);
  const scrollSentinel = ref<HTMLElement | null>(null);
  let observer: IntersectionObserver | null = null;

  // 瀑布流列数自适应：按视口宽尽可能多排，同时保证单卡不小于最小宽度
  const columnCount = ref(3);
  const MASONRY_GAP = 20;
  const MIN_COL_WIDTH = 560;
  const updateColumnCount = () => {
    const galleryWidth = window.innerWidth - 44;
    columnCount.value = Math.min(
      4,
      Math.max(
        1,
        Math.floor(
          (galleryWidth + MASONRY_GAP) / (MIN_COL_WIDTH + MASONRY_GAP),
        ),
      ),
    );
  };

  const getVisibleColumnItems = (colIndex: number, totalCols: number) => {
    const visible = allItems.value.slice(0, visibleCount.value);
    return visible.filter((_, i) => i % totalCols === colIndex);
  };

  const setupObserver = () => {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          visibleCount.value < allItems.value.length
        ) {
          visibleCount.value = Math.min(
            visibleCount.value + PAGE_SIZE,
            allItems.value.length,
          );
        }
      },
      { rootMargin: '200px' },
    );
    if (scrollSentinel.value) observer.observe(scrollSentinel.value);
  };

  watch([activeTab, selectedCategory], () => {
    visibleCount.value = PAGE_SIZE;
    nextTick(() => setupObserver());
  });

  watch(scrollSentinel, () => setupObserver());

  onMounted(() => {
    setupObserver();
    loadProfile();
    void uploadStore.hydrate();
    updateColumnCount();
    window.addEventListener('resize', updateColumnCount);
  });

  onUnmounted(() => {
    if (observer) observer.disconnect();
    window.removeEventListener('resize', updateColumnCount);
  });
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
