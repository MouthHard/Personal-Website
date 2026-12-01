import { ref, computed, type Ref, type ComputedRef } from 'vue';
import type { LandscapeItem } from '@/typesOfPages/landscape';
import type { Category } from '@/constants/landscape/categories';
import { dimensions } from '@/constants/landscape';
import {
  buildHaystack,
  matchesQuery,
  tokenizeQuery,
} from '@/utils/landscape/search';

interface UseCategoryFilterReturn {
  activeDimension: Ref<string>;
  selectedCategory: Ref<Category | null>;
  selectedSubCategory: Ref<Category | null>;
  activeFilter: Ref<string>;
  mediaType: Ref<'all' | 'image' | 'video'>;
  expandedDimensions: Ref<string[]>;
  expandedCategories: Ref<string[]>;
  currentFilterTitle: ComputedRef<string>;
  /** 仅按分类维度 + 媒体类型过滤，不含搜索词 */
  scopedItems: ComputedRef<LandscapeItem[]>;
  /**
   * 侧栏导航计数池：媒体类型 + 已确认搜索词，但**不含分类选择**。
   * 这样搜索时每个分类显示的是「搜索词在该分类下命中多少」，
   * 而不是一律显示全量数量（会误导用户点进去是空的）。
   */
  countItems: ComputedRef<LandscapeItem[]>;
  /** 最终结果：分类 + 媒体类型 + 已确认的搜索词，并已排序 */
  filteredItems: ComputedRef<LandscapeItem[]>;
  resetFilters: () => void;
}

/**
 * 分类页的筛选管线。
 *
 * 搜索词只在这里参与计算，且必须是「已确认」的值：
 * 输入框里的草稿值不传进来，否则列表会边打字边变化。
 *
 *   items ──► scopedItems（维度/分类/媒体类型）
 *               ├──► 建议池、热门池（不随搜索词抖动）
 *               └──► + 搜索词 ──► 排序 ──► filteredItems
 */
export function useCategoryFilter(
  items: Ref<LandscapeItem[]>,
  searchQuery: Ref<string>,
): UseCategoryFilterReturn {
  const activeDimension = ref('theme');
  const selectedCategory = ref<Category | null>(null);
  const selectedSubCategory = ref<Category | null>(null);
  const activeFilter = ref('latest');
  const mediaType = ref<'all' | 'image' | 'video'>('all');
  // 两个维度默认全展开：分类导航要让人一眼看到全部条目，
  // 哪怕某个分类当前是 0 条，也保留入口去展示空态。
  // 窄屏（≤768px）侧栏会叠到结果上方，全展开会把结果推到一屏之外，只留「主题」。
  const isWideLayout = typeof window === 'undefined' || window.innerWidth > 768;
  const expandedDimensions = ref<string[]>(
    isWideLayout ? ['theme', 'location'] : ['theme'],
  );
  const expandedCategories = ref<string[]>([]);

  const currentFilterTitle = computed(() => {
    if (selectedSubCategory.value) {
      return selectedSubCategory.value.name;
    }
    if (selectedCategory.value) {
      return selectedCategory.value.name;
    }
    const dim = dimensions.find((d) => d.id === activeDimension.value);
    return dim?.name || '全部风景';
  });

  const getFirstTagInDimension = (item: LandscapeItem, dimId: string) => {
    if (!item.categoryTags || item.categoryTags.length === 0) {
      return null;
    }
    return item.categoryTags.find((tag) => tag.dimension === dimId) || null;
  };

  /** 只按媒体类型过滤，作为后续各池的共同底座 */
  const typedItems = computed(() => {
    if (mediaType.value === 'all') return items.value;
    return items.value.filter((item) => item.type === mediaType.value);
  });

  /** 当前分类（含子分类）命中的判定，供各池复用 */
  const matchesCategory = (item: LandscapeItem) => {
    if (!selectedCategory.value) return true;
    const firstTag = getFirstTagInDimension(item, activeDimension.value);
    if (!firstTag || firstTag.category !== selectedCategory.value.id) {
      return false;
    }
    if (!selectedSubCategory.value) return true;
    return firstTag.subCategory === selectedSubCategory.value.id;
  };

  /** 搜索命中判定（已确认的词） */
  const matchesSearch = (item: LandscapeItem, tokens: string[]) =>
    tokens.length === 0 || matchesQuery(buildHaystack(item), tokens);

  const scopedItems = computed(() =>
    typedItems.value.filter((item) => matchesCategory(item)),
  );

  /** 侧栏计数池：媒体类型 + 搜索词，但不含分类选择 */
  const countItems = computed(() => {
    const tokens = tokenizeQuery(searchQuery.value);
    if (tokens.length === 0) return typedItems.value;
    return typedItems.value.filter((item) => matchesSearch(item, tokens));
  });

  const filteredItems = computed(() => {
    let result = countItems.value.filter((item) => matchesCategory(item));

    result = [...result];

    if (activeFilter.value === 'latest') {
      result.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    } else if (activeFilter.value === 'most-views') {
      result.sort((a, b) => b.views - a.views);
    } else if (activeFilter.value === 'most-likes') {
      result.sort((a, b) => b.likes - a.likes);
    } else if (activeFilter.value === 'most-loves') {
      result.sort((a, b) => (b.loves || 0) - (a.loves || 0));
    } else if (activeFilter.value === 'most-favorites') {
      result.sort((a, b) => (b.bookmarks || 0) - (a.bookmarks || 0));
    } else if (activeFilter.value === 'most-shares') {
      result.sort((a, b) => (b.shares || 0) - (a.shares || 0));
    }

    return result;
  });

  /** 重置全部筛选（不含搜索词，搜索词由调用方决定是否一起清） */
  const resetFilters = () => {
    selectedCategory.value = null;
    selectedSubCategory.value = null;
    activeFilter.value = 'latest';
    mediaType.value = 'all';
  };

  return {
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
  };
}
