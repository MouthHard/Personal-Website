<template>
  <div class="travel-guide">
    <!-- 使用网格布局的整体容器 -->
    <div class="page-grid">
      <!-- 左侧列：搜索框header + 筛选结果 -->
      <div class="left-column">
        <!-- 顶部导航栏 -->
        <TopNav v-model:keyword="searchKeyword" @search="handleSearch" />

        <!-- 内容展示区 -->
        <main ref="contentAreaRef" class="content-area">
          <!-- 排序栏 -->
          <div class="sort-bar">
            <div class="result-count">
              <SearchIcon class="result-icon" />
              共找到
              <strong :key="filteredGuides.length" class="count-flip">
                {{ dataStore.loaded ? filteredGuides.length : '—' }}
              </strong>
              篇攻略
            </div>
            <div class="sort-options">
              <button
                v-for="sort in guideSortOptions"
                :key="sort.value"
                :class="['sort-btn', { active: currentSort === sort.value }]"
                :aria-pressed="currentSort === sort.value"
                @click="changeSort(sort.value)"
              >
                <ClockIcon v-if="sort.value === 'latest'" class="sort-icon" />
                <EyeIcon v-else-if="sort.value === 'views'" class="sort-icon" />
                <ThumbUpIcon
                  v-else-if="sort.value === 'likes'"
                  class="sort-icon"
                />
                <HeartIcon
                  v-else-if="sort.value === 'loves'"
                  class="sort-icon"
                />
                <BookmarkIcon
                  v-else-if="sort.value === 'bookmarks'"
                  class="sort-icon"
                />
                <ShareIcon
                  v-else-if="sort.value === 'shares'"
                  class="sort-icon"
                />
                {{ sort.label }}
              </button>
            </div>
          </div>

          <!-- 攻略列表 -->
          <div class="guides-container grid">
            <GuideCard
              v-for="guide in filteredGuides"
              :key="guide.id"
              :guide="guide"
              @click="openGuideDetail"
              @share="shareGuide"
            />
          </div>

          <!-- 数据加载中（含尚未发起请求的首帧） -->
          <div
            v-if="!dataStore.loaded && !dataStore.error"
            class="guides-status"
          >
            <span class="status-spinner" aria-hidden="true"></span>
            <p>正在展开地图…</p>
          </div>

          <!-- 数据加载失败 -->
          <div
            v-else-if="!dataStore.loaded && dataStore.error"
            class="guides-status"
          >
            <p>攻略数据没能送达，检查网络后再试一次</p>
            <button class="status-retry-btn" @click="retryLoad">
              重新加载
            </button>
          </div>

          <!-- 空状态：地图纸 + 走了一半的路线 + 「未收录」邮戳 -->
          <div v-else-if="filteredGuides.length === 0" class="empty-state">
            <div class="empty-art">
              <EmptyJourneyIcon />
            </div>
            <h3>这条路线还没有攻略</h3>
            <p>换一组筛选条件，或清空行囊重新出发</p>
            <button class="reset-btn" @click="clearAllFilters">
              <CompassIcon class="reset-icon" :stroke-width="2" />
              <span>重新规划路线</span>
            </button>
          </div>
        </main>
      </div>

      <!-- 右侧列：筛选菜单 - 极简卡片式设计 -->
      <FilterSidebar
        :facets="facets"
        :selected-filters="selectedFilters"
        :active-filter-count="activeFilterCount"
        :active-category="activeCategory"
        :expanded-sections="expandedSections"
        @toggle-section="toggleSection"
        @toggle-filter="toggleFilter"
        @clear-all-filters="clearFilters"
      />
    </div>

    <Teleport to="body">
      <GuideModal
        v-if="selectedGuide"
        :guide="selectedGuide"
        @close="closeGuideDetail"
        @like="toggleLike"
        @love="toggleLove"
        @bookmark="toggleBookmark"
        @share="shareGuide"
      />
    </Teleport>
  </div>

  <ShareMenu v-model:visible="showShareMenu" :work="shareWork" />
</template>

<script setup lang="ts">
  defineOptions({ name: 'Guides' });
  import { ref, computed, onDeactivated, watch } from 'vue';
  import { showMessage, createSimpleInteractionItem } from '@/utils/landscape';
  import {
    useInteractionStore,
    useLandscapeDataStore,
  } from '@/stores/landscape';
  import type { GlobalGuide } from '@/typesOfPages/landscape/data';
  import { useGuidesSearchState } from '@/composables/landscape/guides/useGuidesSearchState';
  import TopNav from './components/TopNav/index.vue';
  import FilterSidebar from './components/FilterSidebar/index.vue';
  import GuideCard from './components/GuideCard/index.vue';
  import GuideModal from './components/GuideModal/index.vue';
  import SearchIcon from '@/pages/Landscape/icons/common/SearchIcon.vue';
  import CompassIcon from '@/pages/Landscape/icons/common/CompassIcon.vue';
  import EmptyJourneyIcon from '@/pages/Landscape/icons/components/guides/Guides/EmptyJourneyIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';
  import EyeIcon from '@/pages/Landscape/icons/common/EyeIcon.vue';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import ShareIcon from '@/pages/Landscape/icons/common/ShareIcon.vue';
  import ShareMenu from '../common/ShareMenu/index.vue';
  import { guideSortOptions } from '@/constants/landscape';

  const interactionStore = useInteractionStore();
  const dataStore = useLandscapeDataStore();

  const guides = computed<GlobalGuide[]>(() => dataStore.getAllGuides());
  type Guide = GlobalGuide;

  const {
    searchKeyword,
    facets,
    selectedFilters,
    activeCategory,
    expandedSections,
    currentSort,
    activeFilterCount,
    filteredGuides,
    toggleSection,
    toggleFilter,
    clearFilters,
    clearAllFilters,
    changeSort,
  } = useGuidesSearchState(guides);

  const selectedGuide = ref<Guide | null>(null);

  const contentAreaRef = ref<HTMLElement | null>(null);

  const handleSearch = () => {
    if (contentAreaRef.value) {
      contentAreaRef.value.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openGuideDetail = (guide: Guide) => {
    selectedGuide.value = guide;
  };

  const closeGuideDetail = () => {
    selectedGuide.value = null;
  };

  // 带弹窗切走页面时关掉弹窗，让 useModalA11y 正常解锁滚动
  onDeactivated(() => {
    selectedGuide.value = null;
  });

  const retryLoad = () => {
    void dataStore.loadAll();
  };

  const toggleLike = (guide: Guide) => {
    const item = createSimpleInteractionItem(guide.id, 'guide', guide.title, {
      image: guide.cover,
      location: guide.location,
    });
    const isLiked = interactionStore.toggleLike(item);
    if (isLiked) {
      showMessage.like.success(guide.title);
    } else {
      showMessage.like.cancel();
    }
  };

  const toggleLove = (guide: Guide) => {
    const item = createSimpleInteractionItem(guide.id, 'guide', guide.title, {
      image: guide.cover,
      location: guide.location,
    });
    const isLoved = interactionStore.toggleLove(item);
    if (isLoved) {
      showMessage.love.success(guide.title, 'guide');
    } else {
      showMessage.love.cancel(guide.title, 'guide');
    }
  };

  const toggleBookmark = (guide: Guide) => {
    const item = createSimpleInteractionItem(guide.id, 'guide', guide.title, {
      image: guide.cover,
      location: guide.location,
    });
    const isFavorited = interactionStore.toggleFavorite(item);
    if (isFavorited) {
      showMessage.favorite.success(guide.title, 'guide');
    } else {
      showMessage.favorite.cancel(guide.title, 'guide');
    }
  };

  const showShareMenu = ref(false);
  const currentShareGuide = ref<Guide | null>(null);
  const shareWork = computed(() => {
    const g = currentShareGuide.value;
    if (!g) return {};
    return {
      type: 'guide' as const,
      title: g.title,
      description: g.excerpt,
      cover: g.cover,
      author: g.author,
      date: g.date || g.publishDate,
      location: g.location,
      category: g.typeName || g.category,
      rating: g.rating,
      readTime: g.readTime,
    };
  });

  const shareGuide = (guide: Guide) => {
    currentShareGuide.value = guide;
    showShareMenu.value = true;
  };

  watch(
    () => guides.value.length,
    (len) => {
      if (len > 0) {
        interactionStore.registerBatch(
          guides.value.map((guide) => ({
            id: guide.id,
            counts: {
              likes: guide.likes,
              loves: guide.loves,
              views: guide.views,
              favorites: guide.bookmarks,
              shares: guide.shares,
            },
          })),
        );
      }
    },
    { immediate: true },
  );
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
