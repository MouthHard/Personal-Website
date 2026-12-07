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
            <button
              class="mobile-filter-btn"
              type="button"
              @click="filtersOpen = true"
            >
              <FilterIcon class="mobile-filter-icon" :stroke-width="2" />
              <span>筛选</span>
              <span v-if="activeFilterCount" class="mobile-filter-count">
                {{ activeFilterCount }}
              </span>
            </button>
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

          <!-- 已选条件：单独一行，行李牌样式，逐条可撕下 -->
          <div v-if="selectedChips.length" class="active-filters">
            <span class="active-filters-label">
              <span class="label-diamond" aria-hidden="true"></span>
              <span class="label-text">当前条件</span>
            </span>
            <div class="active-filters-track">
              <div
                v-for="chip in selectedChips"
                :key="chip.key"
                class="filter-chip"
                :style="{
                  '--chip-accent': chip.accent,
                  '--chip-deep': chip.deep,
                  '--chip-soft': chip.soft,
                }"
              >
                <span class="chip-medal">
                  <component :is="chip.icon" class="chip-medal-icon" />
                </span>
                <span class="chip-copy">
                  <span class="chip-group">{{ chip.group }}</span>
                  <span class="chip-value">{{ chip.label }}</span>
                </span>
                <span class="chip-tear" aria-hidden="true"></span>
                <button
                  class="chip-close"
                  type="button"
                  :aria-label="`移除条件：${chip.group} ${chip.label}`"
                  :title="`移除条件：${chip.group} ${chip.label}`"
                  @click="toggleFilter(chip.category, chip.value)"
                >
                  <CloseIcon :stroke-width="3" />
                </button>
              </div>
            </div>
            <button class="filters-clear" type="button" @click="clearFilters">
              <TrashIcon class="filters-clear-icon" />
              <span>清空筛选</span>
            </button>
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

            <!-- 解法建议：放宽单个条件后能命中多少篇 -->
            <div v-if="emptySuggestions.length" class="empty-suggestions">
              <span class="empty-suggestions-title">或先放宽一个条件：</span>
              <button
                v-for="suggestion in emptySuggestions"
                :key="suggestion.key"
                class="empty-suggestion-btn"
                type="button"
                @click="suggestion.remove()"
              >
                {{ suggestion.label }}
                <strong>+{{ suggestion.count }}</strong>
              </button>
            </div>
          </div>
        </main>
      </div>

      <!-- 移动端筛选抽屉遮罩 -->
      <div
        v-if="filtersOpen"
        class="filter-backdrop"
        @click="filtersOpen = false"
      ></div>

      <!-- 右侧列：筛选菜单 - 极简卡片式设计 -->
      <FilterSidebar
        :class="{ 'mobile-open': filtersOpen }"
        :facets="facets"
        :selected-filters="selectedFilters"
        :active-filter-count="activeFilterCount"
        :active-category="activeCategory"
        :expanded-sections="expandedSections"
        @toggle-section="toggleSection"
        @toggle-filter="toggleFilter"
        @clear-all-filters="clearFilters"
        @close-drawer="filtersOpen = false"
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
  import {
    useGuidesSearchState,
    FILTER_GROUP_META,
  } from '@/composables/landscape/guides/useGuidesSearchState';
  import TopNav from './components/TopNav/index.vue';
  import FilterSidebar from './components/FilterSidebar/index.vue';
  import GuideCard from './components/GuideCard/index.vue';
  import GuideModal from './components/GuideModal/index.vue';
  import SearchIcon from '@/pages/Landscape/icons/common/SearchIcon.vue';
  import FilterIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/FilterIcon.vue';
  import CloseIcon from '@/pages/Landscape/icons/common/CloseIcon.vue';
  import CompassIcon from '@/pages/Landscape/icons/common/CompassIcon.vue';
  import EmptyJourneyIcon from '@/pages/Landscape/icons/components/guides/Guides/EmptyJourneyIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';
  import EyeIcon from '@/pages/Landscape/icons/common/EyeIcon.vue';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import ShareIcon from '@/pages/Landscape/icons/common/ShareIcon.vue';
  import TrashIcon from '@/pages/Landscape/icons/common/TrashIcon.vue';
  import GroupLocationIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/GroupLocationIcon.vue';
  import GroupTravelModeIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/GroupTravelModeIcon.vue';
  import GroupSceneryThemeIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/GroupSceneryThemeIcon.vue';
  import GroupDurationIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/GroupDurationIcon.vue';
  import GroupSeasonIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/GroupSeasonIcon.vue';
  import ShareMenu from '../common/ShareMenu/index.vue';
  import { guideSortOptions } from '@/constants/landscape';

  const interactionStore = useInteractionStore();
  const dataStore = useLandscapeDataStore();

  const guides = computed<GlobalGuide[]>(() => dataStore.getAllGuides());
  type Guide = GlobalGuide;

  const {
    searchKeyword,
    facets,
    emptySuggestions,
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
  const filtersOpen = ref(false);

  // 已选条件行李牌：分组顺序展开，带分组图标与主题色，支持逐条撕下
  const FILTER_CATEGORY_ICONS = {
    location: GroupLocationIcon,
    travelMode: GroupTravelModeIcon,
    sceneryTheme: GroupSceneryThemeIcon,
    duration: GroupDurationIcon,
    season: GroupSeasonIcon,
  } as const;

  const selectedChips = computed(() => {
    const chips: Array<{
      key: string;
      category: keyof typeof FILTER_CATEGORY_ICONS;
      value: string;
      group: string;
      label: string;
      accent: string;
      deep: string;
      soft: string;
      icon: (typeof FILTER_CATEGORY_ICONS)[keyof typeof FILTER_CATEGORY_ICONS];
    }> = [];

    for (const facet of facets.value) {
      const meta = FILTER_GROUP_META[facet.id];
      for (const value of selectedFilters.value[facet.id]) {
        chips.push({
          key: `${facet.id}:${value}`,
          category: facet.id,
          value,
          group: meta.label,
          label: facet.items.find((item) => item.id === value)?.label ?? value,
          accent: meta.accent,
          deep: meta.deep,
          soft: meta.soft,
          icon: FILTER_CATEGORY_ICONS[facet.id],
        });
      }
    }

    return chips;
  });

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
