import { ref, computed, watch, nextTick, type Ref } from 'vue';
import { useRoute, useRouter, type LocationQuery } from 'vue-router';
import type { GlobalGuide } from '@/typesOfPages/landscape';
import {
  travelModes,
  sceneryThemes,
  locations,
  seasons,
  durations,
  guideSortOptions,
} from '@/constants/landscape';
import {
  useGuidesFilter,
  guideMatchesKeyword,
  guideMatchesCategory,
} from './useGuidesFilter';

export type FilterCategory =
  'location' | 'travelMode' | 'sceneryTheme' | 'duration' | 'season';

export interface FilterFacetItem {
  id: string;
  label: string;
  count: number;
}

export interface FilterFacetGroup {
  id: FilterCategory;
  items: FilterFacetItem[];
}

const FILTER_CATEGORIES: FilterCategory[] = [
  'location',
  'travelMode',
  'sceneryTheme',
  'duration',
  'season',
];

const DEFAULT_SORT = 'latest';
const SORT_VALUES = new Set(guideSortOptions.map((option) => option.value));

// 分组展示元信息（侧栏分组与已选条件 chips 共用，避免多处各写一份）
// accent / deep 为 RGB 三元组，供 rgba() 拼接主色与深色
export const FILTER_GROUP_META: Record<
  FilterCategory,
  { label: string; caption: string; accent: string; deep: string; soft: string }
> = {
  location: {
    label: '目的地',
    caption: 'WHERE TO GO',
    accent: '96, 205, 190',
    deep: '18, 92, 84',
    soft: '170, 236, 224',
  },
  travelMode: {
    label: '出行方式',
    caption: 'HOW TO MOVE',
    accent: '240, 194, 127',
    deep: '124, 79, 24',
    soft: '250, 222, 174',
  },
  sceneryTheme: {
    label: '风景题材',
    caption: 'WHAT TO SEE',
    accent: '129, 178, 240',
    deep: '32, 76, 138',
    soft: '184, 214, 250',
  },
  duration: {
    label: '行程天数',
    caption: 'HOW LONG',
    accent: '180, 150, 240',
    deep: '86, 58, 140',
    soft: '216, 200, 250',
  },
  season: {
    label: '最佳季节',
    caption: 'BEST SEASON',
    accent: '244, 152, 170',
    deep: '140, 56, 80',
    soft: '250, 196, 208',
  },
};

const createEmptyFilters = (): Record<FilterCategory, string[]> => ({
  location: [],
  travelMode: [],
  sceneryTheme: [],
  duration: [],
  season: [],
});

const parseFilters = (raw: unknown): Record<FilterCategory, string[]> => {
  const filters = createEmptyFilters();
  if (typeof raw !== 'string' || !raw) return filters;

  for (const pair of raw.split(',')) {
    const [category, value] = pair.split(':');
    if (!category || !value) continue;
    if (!FILTER_CATEGORIES.includes(category as FilterCategory)) continue;
    const key = category as FilterCategory;
    if (!filters[key].includes(value)) {
      filters[key].push(value);
    }
  }

  return filters;
};

const serializeFilters = (filters: Record<FilterCategory, string[]>): string =>
  FILTER_CATEGORIES.flatMap((key) =>
    filters[key].map((value) => `${key}:${value}`),
  ).join(',');

/**
 * 攻略页搜索状态：q / sort / filters 与 URL 双向同步。
 * - 首次进入与前进后退：读 URL 恢复状态
 * - 用户操作：写回 URL（默认值不写入，保持链接干净）
 * - 用序列化签名比较，避免 router.replace 与 watch 互相触发
 */
export function useGuidesSearchState(guides: Ref<GlobalGuide[]>) {
  const route = useRoute();
  const router = useRouter();

  const searchKeyword = ref('');
  const filterState = useGuidesFilter(guides, searchKeyword);
  const { selectedFilters, currentSort, expandedSections, activeCategory } =
    filterState;

  let syncing = false;

  // 动态分面计数（Solr/Amazon 语义）：其他维度的已选条件（含搜索词）全部生效，
  // 仅把本维度放宽为当前候选选项——数字永远「预言」跨组交集后的真实结果数。
  const getCountForFilter = (category: string, filterId: string): number => {
    const keyword = searchKeyword.value.trim().toLowerCase();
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

  const withCount = <T extends { id: string }>(
    items: T[],
    category: FilterCategory,
  ): FilterFacetItem[] =>
    items.map((item) => ({
      id: item.id,
      label: (item as unknown as { label: string }).label,
      count: getCountForFilter(category, item.id),
    }));

  const facets = computed<FilterFacetGroup[]>(() => [
    { id: 'location', items: withCount(locations, 'location') },
    { id: 'travelMode', items: withCount(travelModes, 'travelMode') },
    { id: 'sceneryTheme', items: withCount(sceneryThemes, 'sceneryTheme') },
    { id: 'duration', items: withCount(durations, 'duration') },
    { id: 'season', items: withCount(seasons, 'season') },
  ]);

  // 空态解法建议：分别放宽一个条件后能命中多少篇，按收益排序取前 3
  const emptySuggestions = computed(() => {
    if (filterState.filteredGuides.value.length > 0) return [];

    const keyword = searchKeyword.value.trim();
    const normalizedKeyword = keyword.toLowerCase();

    const countWith = (
      excluded?: { category: FilterCategory; value: string },
      withoutKeyword = false,
    ): number =>
      guides.value.filter((guide) => {
        if (
          !withoutKeyword &&
          normalizedKeyword &&
          !guideMatchesKeyword(guide, normalizedKeyword)
        ) {
          return false;
        }

        for (const category of FILTER_CATEGORIES) {
          const values = selectedFilters.value[category];
          if (!values.length) continue;
          const remaining =
            excluded && excluded.category === category
              ? values.filter((value) => value !== excluded.value)
              : values;
          if (!remaining.length) continue;
          if (!guideMatchesCategory(guide, category, remaining)) return false;
        }

        return true;
      }).length;

    const suggestions: Array<{
      key: string;
      label: string;
      count: number;
      remove: () => void;
    }> = [];

    if (keyword) {
      suggestions.push({
        key: 'keyword',
        label: `不限关键词「${keyword}」`,
        count: countWith(undefined, true),
        remove: () => {
          searchKeyword.value = '';
        },
      });
    }

    for (const category of FILTER_CATEGORIES) {
      for (const value of selectedFilters.value[category]) {
        const facet = facets.value.find((item) => item.id === category);
        const label =
          facet?.items.find((item) => item.id === value)?.label ?? value;
        suggestions.push({
          key: `${category}:${value}`,
          label: `不限「${label}」`,
          count: countWith({ category, value }),
          remove: () => filterState.toggleFilter(category, value),
        });
      }
    }

    return suggestions
      .filter((suggestion) => suggestion.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
  });

  const normalizeRouteFilters = (query: LocationQuery): string => {
    const filters = parseFilters(query.filters);
    // 兼容旧链接 / 其他页面跳转带来的 ?travelMode=xxx
    const legacyMode =
      typeof query.travelMode === 'string' ? query.travelMode : '';
    if (legacyMode && !filters.travelMode.includes(legacyMode)) {
      filters.travelMode.push(legacyMode);
    }
    return serializeFilters(filters);
  };

  const routeSignature = (query: LocationQuery): string => {
    const q = typeof query.q === 'string' ? query.q.trim() : '';
    const sort =
      typeof query.sort === 'string' && SORT_VALUES.has(query.sort)
        ? query.sort
        : DEFAULT_SORT;
    return `${q}\u0000${sort}\u0000${normalizeRouteFilters(query)}`;
  };

  const stateSignature = (): string =>
    `${searchKeyword.value.trim()}\u0000${currentSort.value}\u0000${serializeFilters(selectedFilters.value)}`;

  const applyRouteQuery = (query: LocationQuery) => {
    syncing = true;

    const filters = parseFilters(query.filters);
    const legacyMode =
      typeof query.travelMode === 'string' ? query.travelMode : '';
    if (legacyMode && !filters.travelMode.includes(legacyMode)) {
      filters.travelMode.push(legacyMode);
    }
    selectedFilters.value = filters;

    searchKeyword.value = typeof query.q === 'string' ? query.q.trim() : '';
    currentSort.value =
      typeof query.sort === 'string' && SORT_VALUES.has(query.sort)
        ? query.sort
        : DEFAULT_SORT;

    const firstSelected = FILTER_CATEGORIES.find(
      (category) => filters[category].length > 0,
    );
    expandedSections.value = firstSelected ? [firstSelected] : ['location'];
    activeCategory.value = firstSelected || 'location';

    void nextTick(() => {
      syncing = false;
    });
  };

  // 前进/后退/首次进入：URL → 状态
  watch(
    () => route.query,
    (query) => {
      if (syncing) return;
      if (stateSignature() === routeSignature(query)) return;
      applyRouteQuery(query);
    },
    { immediate: true },
  );

  // 用户操作：状态 → URL（默认值不写，链接保持干净）
  watch(
    [searchKeyword, currentSort, selectedFilters],
    () => {
      if (syncing) return;
      if (stateSignature() === routeSignature(route.query)) return;

      const filters = serializeFilters(selectedFilters.value);
      void router.replace({
        query: {
          ...route.query,
          q: searchKeyword.value.trim() || undefined,
          sort:
            currentSort.value === DEFAULT_SORT ? undefined : currentSort.value,
          filters: filters || undefined,
          travelMode: undefined,
        },
      });
    },
    { deep: true },
  );

  return {
    searchKeyword,
    facets,
    emptySuggestions,
    ...filterState,
  };
}
