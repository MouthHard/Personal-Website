import { ref, computed, type Ref, type ComputedRef } from 'vue';
import type { LocationQuery } from 'vue-router';
import type { GlobalGuide } from '@/typesOfPages/landscape';
import {
  guideModeMap,
  guideSeasonMap,
  guideDurationMap,
  guideThemeMap,
} from '@/constants/landscape';

interface SelectedFilters {
  travelMode: string[];
  sceneryTheme: string[];
  location: string[];
  season: string[];
  duration: string[];
}

interface UseGuidesFilterReturn {
  selectedFilters: Ref<SelectedFilters>;
  activeCategory: Ref<string>;
  expandedSections: Ref<string[]>;
  currentSort: Ref<string>;
  activeFilterCount: ComputedRef<number>;
  filteredGuides: ComputedRef<GlobalGuide[]>;
  toggleSection: (section: string) => void;
  toggleFilter: (category: string, value: string) => void;
  clearFilters: () => void;
  clearAllFilters: () => void;
  changeSort: (sort: string) => void;
  initializeFromQuery: (query: LocationQuery) => void;
}

const modeMap = guideModeMap;
const seasonMap = guideSeasonMap;
const durationMap = guideDurationMap;
const themeMap = guideThemeMap;

// 关键词匹配：与搜索建议共用同一批可搜索字段（title/location/category/highlights...）
export function guideMatchesKeyword(
  guide: GlobalGuide,
  keyword: string,
): boolean {
  return (
    guide.title.toLowerCase().includes(keyword) ||
    guide.excerpt.toLowerCase().includes(keyword) ||
    guide.location.toLowerCase().includes(keyword) ||
    (guide.author || '').toLowerCase().includes(keyword) ||
    (guide.season || '').toLowerCase().includes(keyword) ||
    (guide.travelMode || '').toLowerCase().includes(keyword) ||
    (guide.sceneryTheme || '').toLowerCase().includes(keyword) ||
    (guide.duration || '').toLowerCase().includes(keyword) ||
    (guide.publishDate || '').toLowerCase().includes(keyword) ||
    (guide.category || '').toLowerCase().includes(keyword) ||
    (guide.typeName || '').toLowerCase().includes(keyword) ||
    (guide.highlights || []).some((h) => h.toLowerCase().includes(keyword)) ||
    guide.tags.some((tag) => tag.toLowerCase().includes(keyword))
  );
}

// 单维度匹配：filters 为该维度已选值集合（OR 语义）
export function guideMatchesCategory(
  guide: GlobalGuide,
  category: string,
  filters: string[],
): boolean {
  if (category === 'travelMode') {
    return !!(
      guide.travelMode && filters.some((m) => guide.travelMode === modeMap[m])
    );
  }
  if (category === 'sceneryTheme') {
    return !!(
      guide.sceneryTheme &&
      filters.some((t) => guide.sceneryTheme === themeMap[t])
    );
  }
  if (category === 'season') {
    return !!(
      guide.season && filters.some((s) => guide.season === seasonMap[s])
    );
  }
  if (category === 'location') {
    return !!(guide.locationId && filters.includes(guide.locationId));
  }
  if (category === 'duration') {
    return !!(
      guide.duration && filters.some((d) => guide.duration === durationMap[d])
    );
  }
  return false;
}

export function useGuidesFilter(
  guides: Ref<GlobalGuide[]>,
  searchKeyword: Ref<string>,
): UseGuidesFilterReturn {
  const selectedFilters = ref<SelectedFilters>({
    travelMode: [],
    sceneryTheme: [],
    location: [],
    season: [],
    duration: [],
  });

  // 决策链顺序：去哪 → 怎么去 → 看什么 → 玩几天 → 什么时候，默认展开第一组
  const activeCategory = ref<string>('location');
  const expandedSections = ref<string[]>(['location']);
  const currentSort = ref<string>('latest');

  const activeFilterCount = computed(() => {
    return Object.values(selectedFilters.value).reduce((count, filters) => {
      return count + filters.length;
    }, 0);
  });

  const filteredGuides = computed(() => {
    const keyword = searchKeyword.value
      ? searchKeyword.value.trim().toLowerCase()
      : '';
    const hasKeyword = !!keyword;
    const tmFilters = selectedFilters.value.travelMode;
    const stFilters = selectedFilters.value.sceneryTheme;
    const seasonFilters = selectedFilters.value.season;
    const locFilters = selectedFilters.value.location;
    const durFilters = selectedFilters.value.duration;

    const hasTm = tmFilters.length > 0;
    const hasSt = stFilters.length > 0;
    const hasSeason = seasonFilters.length > 0;
    const hasLoc = locFilters.length > 0;
    const hasDur = durFilters.length > 0;

    let result: GlobalGuide[];

    if (!hasKeyword && !hasTm && !hasSt && !hasSeason && !hasLoc && !hasDur) {
      result = [...guides.value];
    } else {
      result = [];
      for (const guide of guides.value) {
        if (hasKeyword && !guideMatchesKeyword(guide, keyword)) continue;
        if (hasTm && !guideMatchesCategory(guide, 'travelMode', tmFilters))
          continue;
        if (hasSt && !guideMatchesCategory(guide, 'sceneryTheme', stFilters))
          continue;
        if (hasSeason && !guideMatchesCategory(guide, 'season', seasonFilters))
          continue;
        if (hasLoc && !guideMatchesCategory(guide, 'location', locFilters))
          continue;
        if (hasDur && !guideMatchesCategory(guide, 'duration', durFilters))
          continue;
        result.push(guide);
      }
    }

    const sortFn = currentSort.value;
    if (sortFn === 'latest') {
      const timeCache = new Map<string, number>();
      result.sort((a, b) => {
        let ta = timeCache.get(a.id);
        if (ta === undefined) {
          ta = a.publishDate ? new Date(a.publishDate).getTime() : 0;
          timeCache.set(a.id, ta);
        }
        let tb = timeCache.get(b.id);
        if (tb === undefined) {
          tb = b.publishDate ? new Date(b.publishDate).getTime() : 0;
          timeCache.set(b.id, tb);
        }
        return tb - ta;
      });
    } else if (sortFn === 'views') {
      result.sort((a, b) => b.views - a.views);
    } else if (sortFn === 'likes') {
      result.sort((a, b) => b.likes - a.likes);
    } else if (sortFn === 'loves') {
      result.sort((a, b) => b.loves - a.loves);
    } else if (sortFn === 'bookmarks') {
      result.sort((a, b) => b.bookmarks - a.bookmarks);
    } else if (sortFn === 'shares') {
      result.sort((a, b) => b.shares - a.shares);
    }

    return result;
  });

  // 手风琴：再次点击已展开项则收起，点击其他项时先收起当前项
  const toggleSection = (section: string) => {
    const isOpen = expandedSections.value.includes(section);
    expandedSections.value = isOpen ? [] : [section];
    activeCategory.value = isOpen ? '' : section;
  };

  const toggleFilter = (category: string, value: string) => {
    const filters = selectedFilters.value[category as keyof SelectedFilters];
    const index = filters.indexOf(value);

    activeCategory.value = category;

    if (index > -1) {
      filters.splice(index, 1);
    } else {
      filters.push(value);
    }
  };

  // 只清筛选条件：搜索框由用户自己决定，侧栏「重置」不应连带清空搜索词
  const clearFilters = () => {
    Object.keys(selectedFilters.value).forEach((key) => {
      selectedFilters.value[key as keyof SelectedFilters] = [];
    });
    activeCategory.value = '';
  };

  // 空态「重新规划路线」：筛选 + 搜索词一起复位
  const clearAllFilters = () => {
    clearFilters();
    searchKeyword.value = '';
  };

  const changeSort = (sort: string) => {
    currentSort.value = sort;
  };

  const initializeFromQuery = (query: LocationQuery) => {
    const { travelMode } = query;

    if (travelMode && typeof travelMode === 'string') {
      selectedFilters.value.travelMode = [travelMode];
      expandedSections.value = ['travelMode'];
      activeCategory.value = 'travelMode';
    }
  };

  return {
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
    initializeFromQuery,
  };
}

export { modeMap, seasonMap, durationMap, themeMap };
