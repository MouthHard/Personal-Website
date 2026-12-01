<template>
  <div class="category-page">
    <div class="main-layout">
      <CategorySidebar
        :count-items="countItems"
        :search-query="searchQuery"
        :active-dimension="activeDimension"
        :selected-category="selectedCategory"
        :selected-sub-category="selectedSubCategory"
        :expanded-dimensions="expandedDimensions"
        :expanded-categories="expandedCategories"
        @update:active-dimension="activeDimension = $event"
        @update:selected-category="selectedCategory = $event"
        @update:selected-sub-category="selectedSubCategory = $event"
        @update:expanded-dimensions="expandedDimensions = $event"
        @update:expanded-categories="expandedCategories = $event"
        @reset="resetFilters"
      />

      <div class="result-content">
        <FilterHeader
          :modelValue="searchQuery"
          :title="currentFilterTitle"
          :count="filteredItems.length"
          :activeFilter="activeFilter"
          :mediaType="mediaType"
          :suggestItems="scopedItems"
          @update:model-value="$emit('update:searchQuery', $event)"
          @update:active-filter="activeFilter = $event"
          @update:media-type="mediaType = $event"
        />
        <ResultGrid
          v-if="filteredItems.length > 0"
          :items="filteredItems"
          @open-detail="selectedDetail = $event"
          @toggle-like="toggleLike"
          @toggle-love="toggleLove"
          @toggle-favorite="toggleFavorite"
        />
        <div v-else class="empty-state">
          <div class="empty-card">
            <div class="empty-scene" aria-hidden="true">
              <span class="scene-aura"></span>
              <span class="scene-desk"></span>

              <!-- 摊开的旧地图：双层纸叠出厚度，折痕 + 等高线 + 虚线路线 -->
              <div class="map-wrap">
                <span class="map-stack stack-a"></span>
                <span class="map-stack stack-b"></span>
                <div class="map-sheet">
                  <span class="map-fold fold-a"></span>
                  <span class="map-fold fold-b"></span>
                  <svg
                    class="map-trail"
                    viewBox="0 0 300 190"
                    preserveAspectRatio="none"
                  >
                    <!-- 海岸线：右上角一小片水域 -->
                    <path
                      class="map-coast"
                      d="M300 6v74c-12-4-22-12-24-24-2-14 6-22 10-32 3-7 3-13 2-18Z"
                    />
                    <!-- 山脊符号 -->
                    <g class="map-peaks">
                      <path d="M92 92l7-11 7 11" />
                      <path d="M108 95l6-9 6 9" />
                      <path d="M188 138l6-9 6 9" />
                      <path d="M199 141l5-7 5 7" />
                    </g>
                    <path
                      class="trail-dash"
                      d="M26 166c34-4 42-38 72-45 27-6 40 12 62 6 17-5 24-20 44-28"
                    />
                    <path class="trail-fade" d="M204 99c13-6 25-8 38-6" />
                    <circle class="trail-start" cx="26" cy="166" r="2.6" />
                  </svg>
                  <span class="map-mark">
                    <i></i>
                    <i></i>
                  </span>
                  <span class="map-frame"></span>
                  <span class="map-curl"></span>
                  <span class="map-glare"></span>
                </div>
                <span class="map-pin"><i></i></span>
              </div>

              <!-- 黄铜罗盘：指针缓慢摆动，读作「还在找」 -->
              <div class="map-compass">
                <span class="compass-face"></span>
                <span class="compass-rose"></span>
                <span class="compass-needle"><i></i></span>
                <span class="compass-cap"></span>
              </div>

              <span class="scene-motes">
                <i class="m1"></i>
                <i class="m2"></i>
                <i class="m3"></i>
                <i class="m4"></i>
              </span>
              <span class="scene-haze"></span>
            </div>

            <div class="empty-content">
              <div class="empty-tag">
                <span class="tag-line"></span>
                <span class="tag-text">{{ sceneLabel }}</span>
                <span class="tag-line"></span>
              </div>
              <h3>
                <template v-if="emptyReason === 'search'">
                  未找到与
                  <span class="empty-keyword">「{{ searchQuery }}」</span>
                  相关的风景
                </template>
                <template v-else-if="emptyReason === 'filter'">
                  当前筛选条件下暂无观测
                </template>
                <template v-else-if="emptyReason === 'category'">
                  「{{ currentFilterTitle }}」分类下暂无观测
                </template>
                <template v-else>暂无可观测的内容</template>
              </h3>
              <p>{{ emptyDescription }}</p>
              <div class="empty-actions">
                <button class="reset-btn" @click="resetAll">
                  <RefreshIcon :stroke-width="2" />
                  <span>重置全部筛选</span>
                </button>
                <button
                  v-if="searchQuery"
                  class="explore-btn ghost"
                  @click="clearSearch"
                >
                  <CloseIcon :stroke-width="2" />
                  <span>清除搜索</span>
                </button>
                <button
                  v-if="emptyReason === 'search'"
                  class="explore-btn"
                  @click="goFullSearch"
                >
                  <SearchIcon :stroke-width="2" />
                  <span>在全站搜索</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <FeaturedSidebar :items="items" @open-detail="selectedDetail = $event" />
    </div>

    <CategoryDetailModal
      :item="selectedDetail"
      @close="selectedDetail = null"
      @toggle-like="toggleLike"
      @toggle-love="toggleLove"
      @toggle-favorite="toggleFavorite"
      @share="handleShare"
      @download="$emit('download', $event)"
    />
  </div>

  <ShareMenu v-model:visible="showShareMenu" :work="shareWork" />
</template>

<script setup lang="ts">
  defineOptions({ name: 'Category' });
  import { ref, computed, onMounted, onActivated, watch, toRef } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useInteractionStore } from '@/stores/landscape';
  import type { InteractionItem } from '@/typesOfPages/landscape';
  import { showMessage, createSimpleInteractionItem } from '@/utils/landscape';
  import { useCategoryFilter } from '@/composables/landscape/category';
  import type { LandscapeItem } from '@/typesOfPages/landscape';
  import { categoryGroups } from '@/constants/landscape/categories';
  import CategorySidebar from './components/CategorySidebar/index.vue';
  import FilterHeader from './components/FilterHeader/index.vue';
  import ResultGrid from './components/ResultGrid/index.vue';
  import FeaturedSidebar from './components/FeaturedSidebar/index.vue';
  import CategoryDetailModal from './components/CategoryDetailModal/index.vue';
  import ShareMenu from '../common/ShareMenu/index.vue';

  import RefreshIcon from '@/pages/Landscape/icons/components/category/Category/RefreshIcon.vue';
  import CloseIcon from '@/pages/Landscape/icons/common/CloseIcon.vue';
  import SearchIcon from '@/pages/Landscape/icons/common/SearchIcon.vue';

  interface Props {
    items: LandscapeItem[];
    searchQuery: string;
  }

  const props = defineProps<Props>();
  const route = useRoute();
  const router = useRouter();
  const interactionStore = useInteractionStore();

  const showShareMenu = ref(false);
  const currentShareItem = ref<LandscapeItem | null>(null);
  const shareWork = computed(() => {
    const item = currentShareItem.value;
    if (!item) return {};
    return {
      type: item.type === 'video' ? ('video' as const) : ('image' as const),
      title: item.title,
      cover: item.thumbnail,
      date: item.date,
      location: item.location,
      duration: item.duration,
    };
  });
  const handleShare = (item: LandscapeItem) => {
    currentShareItem.value = item;
    showShareMenu.value = true;
  };

  const emit = defineEmits<{
    'update:searchQuery': [value: string];
    'open-detail': [item: LandscapeItem];
    'toggle-like': [item: LandscapeItem];
    share: [item: LandscapeItem];
    download: [item: LandscapeItem];
  }>();

  const itemsRef = toRef(props, 'items');
  const searchQueryRef = toRef(props, 'searchQuery');

  const {
    activeDimension,
    selectedCategory,
    selectedSubCategory,
    activeFilter,
    mediaType,
    expandedDimensions,
    expandedCategories,
    currentFilterTitle,
    scopedItems,
    countItems,
    filteredItems,
    resetFilters,
  } = useCategoryFilter(itemsRef, searchQueryRef);

  /** 空态成因：搜索无结果 / 筛选无结果 / 分类本身为空 / 压根没数据 */
  type EmptyReason = 'search' | 'filter' | 'category' | 'no-data';

  const emptyReason = computed<EmptyReason>(() => {
    if (props.items.length === 0) return 'no-data';
    if (props.searchQuery.trim()) {
      // 分类范围内本来就没有内容，不是搜索词的锅
      return scopedItems.value.length === 0 ? 'category' : 'search';
    }
    return 'filter';
  });

  /** 地图上的图例文字，随空态成因变化 */
  const sceneLabel = computed(() => {
    switch (emptyReason.value) {
      case 'search':
        return 'TERRA INCOGNITA';
      case 'filter':
        return 'NO ROUTE FOUND';
      case 'category':
        return 'UNCHARTED AREA';
      default:
        return 'AWAITING SIGNAL';
    }
  });

  const emptyDescription = computed(() => {
    switch (emptyReason.value) {
      case 'search':
        return '这个词在这片星域没有留下轨迹，换个关键词，或去全站看看';
      case 'filter':
        return '这片星域暂被云雾遮蔽，放宽筛选条件或切换分类继续探索';
      case 'category':
        return '这个分类还没有观测记录，换个分类继续探索';
      default:
        return '观测数据尚未就绪，稍后再来或刷新试试';
    }
  });

  /** 重置筛选的同时清掉搜索词，保证「重置」真的能救回空态 */
  const resetAll = () => {
    resetFilters();
    emit('update:searchQuery', '');
  };

  const goFullSearch = () => {
    const q = props.searchQuery.trim();
    router.push({
      path: '/landscape/search',
      query: q ? { q } : {},
    });
  };

  const selectedDetail = ref<LandscapeItem | null>(null);

  const getItemId = (id: number | string) => String(id);

  const toggleLike = (item: LandscapeItem) => {
    const interactionItem = createSimpleInteractionItem(
      getItemId(item.id),
      item.type,
      item.title,
      {
        image: item.thumbnail,
        location: item.location,
        author: item.author,
        authorId: item.authorId,
        authorAvatar: item.authorAvatar,
      },
    );
    const isLiked = interactionStore.toggleLike(interactionItem);
    if (isLiked) {
      showMessage.like.success(item.title);
    } else {
      showMessage.like.cancel();
    }
  };

  const toggleLove = (item: LandscapeItem) => {
    const interactionItem = createSimpleInteractionItem(
      getItemId(item.id),
      item.type,
      item.title,
      {
        image: item.thumbnail,
        location: item.location,
        author: item.author,
        authorId: item.authorId,
        authorAvatar: item.authorAvatar,
      },
    );
    const isLoved = interactionStore.toggleLove(interactionItem);
    if (isLoved) {
      showMessage.love.success(
        item.title,
        item.type as InteractionItem['type'],
      );
    } else {
      showMessage.love.cancel(item.title, item.type as InteractionItem['type']);
    }
  };

  const toggleFavorite = (item: LandscapeItem) => {
    const interactionItem = createSimpleInteractionItem(
      getItemId(item.id),
      item.type,
      item.title,
      {
        image: item.thumbnail,
        location: item.location,
        author: item.author,
        authorId: item.authorId,
        authorAvatar: item.authorAvatar,
      },
    );
    const isFavorited = interactionStore.toggleFavorite(interactionItem);
    if (isFavorited) {
      showMessage.favorite.success(
        item.title,
        item.type as InteractionItem['type'],
      );
    } else {
      showMessage.favorite.cancel(
        item.title,
        item.type as InteractionItem['type'],
      );
    }
  };

  const handleNavigationParams = () => {
    const { dimension, category, subCategory } = route.query;

    if (dimension && category && subCategory) {
      activeDimension.value = dimension as string;

      if (!expandedDimensions.value.includes(dimension as string)) {
        expandedDimensions.value.push(dimension as string);
      }

      const group = categoryGroups.find((g) => g.key === dimension);
      if (group) {
        const cat = group.categories.find((c) => c.id === category);
        if (cat) {
          selectedCategory.value = cat;

          const categoryKey = `${dimension}-${category}`;
          if (!expandedCategories.value.includes(categoryKey)) {
            expandedCategories.value.push(categoryKey);
          }

          if (cat.children) {
            const subCat = cat.children.find((c) => c.id === subCategory);
            if (subCat) {
              selectedSubCategory.value = subCat;
            }
          }
        }
      }
    }
  };

  const clearSearch = () => {
    emit('update:searchQuery', '');
  };

  // 从卡片「查看详情」带过来的检索词
  const applyKeywordFromRoute = () => {
    const { keyword } = route.query;
    if (typeof keyword === 'string' && keyword.trim()) {
      emit('update:searchQuery', keyword.trim());
    }
  };

  onMounted(() => {
    handleNavigationParams();
  });

  watch(
    () => route.query.keyword,
    () => applyKeywordFromRoute(),
    { immediate: true },
  );

  // 页面被 keep-alive 缓存后，再次进入时同步检索词
  onActivated(() => {
    applyKeywordFromRoute();
  });

  watch(
    () => props.items,
    (items) => {
      if (items && items.length > 0) {
        interactionStore.registerBatch(
          items.map((item) => ({
            id: getItemId(item.id),
            counts: {
              likes: item.likes,
              loves: item.loves || 0,
              views: item.views,
              favorites: item.bookmarks,
              shares: item.shares,
            },
          })),
        );
      }
    },
    { immediate: true },
  );
</script>

<style scoped lang="scss" src="./index.scss" />
