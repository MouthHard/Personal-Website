<template>
  <div class="travel-guide">
    <!-- 使用网格布局的整体容器 -->
    <div class="page-grid">
      <!-- 左侧列：搜索框header + 筛选结果 -->
      <div class="left-column">
        <!-- 顶部导航栏 -->
        <TopNav
          :initial-keyword="searchKeyword"
          @update:search-keyword="searchKeyword = $event"
          @search="handleSearch"
        />

        <!-- 内容展示区 -->
        <main ref="contentAreaRef" class="content-area">
          <!-- 排序栏 -->
          <div class="sort-bar">
            <div class="result-count">
              <SearchIcon class="result-icon" />
              共找到
              <strong :key="filteredGuides.length" class="count-flip">
                {{ filteredGuides.length }}
              </strong>
              篇攻略
            </div>
            <div class="sort-options">
              <button
                v-for="sort in guideSortOptions"
                :key="sort.value"
                :class="['sort-btn', { active: currentSort === sort.value }]"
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
              v-for="(guide, index) in filteredGuides"
              :key="guide.id"
              :guide="guide"
              :index="index"
              @click="openGuideDetail"
            />
          </div>

          <!-- 加载更多 -->
          <div
            v-if="filteredGuides.length >= 30 && hasMoreGuides"
            class="load-more"
          >
            <button
              class="load-more-btn"
              :disabled="isLoadingMore"
              @click="loadMoreGuides"
            >
              <span v-if="!isLoadingMore">加载更多攻略</span>
              <span v-else class="loading-spinner"></span>
            </button>
          </div>

          <!-- 空状态：地图纸 + 走了一半的路线 + 「未收录」邮戳 -->
          <div
            v-if="filteredGuides.length === 0 && !isLoadingMore"
            class="empty-state"
          >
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
        :travel-modes-with-count="travelModesWithCount"
        :scenery-themes-with-count="sceneryThemesWithCount"
        :locations-with-count="locationsWithCount"
        :seasons-with-count="seasonsWithCount"
        :duration-with-count="durationWithCount"
        :selected-filters="selectedFilters"
        :active-filter-count="activeFilterCount"
        :active-category="activeCategory"
        :expanded-sections="expandedSections"
        @toggle-section="toggleSection"
        @toggle-filter="toggleFilter"
        @clear-all-filters="clearAllFilters"
      />
    </div>

    <Teleport to="body">
      <GuideModal
        v-if="selectedGuide"
        :visible="!!selectedGuide"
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
  import { ref, computed, onMounted, onActivated, watch, Teleport } from 'vue';
  import { useRoute } from 'vue-router';
  import { showMessage, createSimpleInteractionItem } from '@/utils/landscape';
  import { useInteractionStore } from '@/stores/landscape';
  import { useLandscapeDataStore } from '@/stores/landscape';
  import type { GlobalGuide } from '@/typesOfPages/landscape/data';
  import {
    useGuidesFilter,
    guideMatchesKeyword,
    guideMatchesCategory,
  } from '@/composables/landscape/guides/useGuidesFilter';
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
  import {
    travelModes,
    sceneryThemes,
    locations,
    seasons,
    durations,
    guideSortOptions,
  } from '@/constants/landscape';

  const interactionStore = useInteractionStore();
  const dataStore = useLandscapeDataStore();
  const route = useRoute();

  const guides = computed<GlobalGuide[]>(() => dataStore.getAllGuides());
  type Guide = GlobalGuide;

  const initialQueryKeyword = (() => {
    const q = route.query.q;
    return q && typeof q === 'string' ? q : '';
  })();

  const searchKeyword = ref(initialQueryKeyword);

  // keep-alive 缓存后再次进入时，同步 URL 上的检索词
  const applyKeywordFromRoute = () => {
    const q = route.query.q;
    if (typeof q === 'string' && q.trim()) {
      searchKeyword.value = q.trim();
    }
  };

  watch(
    () => route.query.q,
    () => applyKeywordFromRoute(),
  );
  onActivated(() => applyKeywordFromRoute());

  const {
    selectedFilters,
    activeCategory,
    expandedSections,
    currentSort,
    activeFilterCount,
    filteredGuides,
    toggleSection,
    toggleFilter,
    clearAllFilters,
    changeSort,
    initializeFromQuery,
  } = useGuidesFilter(guides, searchKeyword);

  const selectedGuide = ref<Guide | null>(null);
  const isLoadingMore = ref(false);
  const hasMoreGuides = ref(true);

  // 动态分面计数（Solr/Amazon 语义）：其他维度的已选条件（含搜索词）全部生效，
  // 仅把本维度放宽为当前候选选项——数字永远「预言」跨组交集后的真实结果数。
  // 26 项 × 30 篇全量遍历，性能无压力。
  const getCountForFilter = (category: string, filterId: string): number => {
    const keyword = (searchKeyword.value || '').toLowerCase();
    const otherSelected = Object.entries(selectedFilters.value).filter(
      ([key]) => key !== category,
    ) as [string, string[]][];

    return guides.value.filter((guide) => {
      if (keyword && !guideMatchesKeyword(guide, keyword)) return false;
      for (const [key, filters] of otherSelected) {
        if (filters.length && !guideMatchesCategory(guide, key, filters)) {
          return false;
        }
      }
      return guideMatchesCategory(guide, category, [filterId]);
    }).length;
  };

  // 已选项保持可见（供反选），其余零结果项由侧栏置灰禁用（Booking/Airbnb 风格）
  const withCount = <T,>(items: T[], category: string) =>
    items.map((item) => ({
      ...item,
      count: getCountForFilter(category, (item as { id: string }).id),
    }));

  const travelModesWithCount = computed(() =>
    withCount(travelModes, 'travelMode'),
  );

  const sceneryThemesWithCount = computed(() =>
    withCount(sceneryThemes, 'sceneryTheme'),
  );

  const locationsWithCount = computed(() => withCount(locations, 'location'));

  const seasonsWithCount = computed(() => withCount(seasons, 'season'));

  const durationWithCount = computed(() => withCount(durations, 'duration'));

  const contentAreaRef = ref<HTMLElement | null>(null);

  const handleSearch = () => {
    if (contentAreaRef.value) {
      contentAreaRef.value.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openGuideDetail = (guide: Guide) => {
    selectedGuide.value = guide;
    document.body.style.overflow = 'hidden';
  };

  const closeGuideDetail = () => {
    selectedGuide.value = null;
    document.body.style.overflow = '';
  };

  const getGuideId = (id: string) => id;

  const toggleLike = (guide: Guide) => {
    const item = createSimpleInteractionItem(
      getGuideId(guide.id),
      'guide',
      guide.title,
      {
        image: guide.cover,
        location: guide.location,
      },
    );
    const isLiked = interactionStore.toggleLike(item);
    if (isLiked) {
      showMessage.like.success(guide.title);
    } else {
      showMessage.like.cancel();
    }
  };

  const toggleLove = (guide: Guide) => {
    const item = createSimpleInteractionItem(
      getGuideId(guide.id),
      'guide',
      guide.title,
      {
        image: guide.cover,
        location: guide.location,
      },
    );
    const isLoved = interactionStore.toggleLove(item);
    if (isLoved) {
      showMessage.love.success(guide.title, 'guide');
    } else {
      showMessage.love.cancel(guide.title, 'guide');
    }
  };

  const toggleBookmark = (guide: Guide) => {
    const item = createSimpleInteractionItem(
      getGuideId(guide.id),
      'guide',
      guide.title,
      {
        image: guide.cover,
        location: guide.location,
      },
    );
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
      date: g.date,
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

  const loadMoreGuides = () => {
    hasMoreGuides.value = false;
  };

  watch(
    () => guides.value.length,
    (len) => {
      if (len > 0) {
        interactionStore.registerBatch(
          guides.value.map((guide) => ({
            id: getGuideId(guide.id),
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

  onMounted(() => {
    initializeFromQuery(route.query);
  });
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
