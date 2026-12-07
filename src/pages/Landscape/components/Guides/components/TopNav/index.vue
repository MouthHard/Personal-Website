<template>
  <nav class="top-nav">
    <div class="nav-container">
      <div class="nav-brand">
        <BrandIcon class="brand-icon" />
        <span class="brand-text">旅途志</span>
      </div>

      <div ref="searchContainer" class="nav-search" @focusout="handleFocusOut">
        <div
          class="search-box"
          :class="{ focused: isSearchFocused, 'has-content': !!searchKeyword }"
          @click="searchInput?.focus()"
        >
          <div class="search-glow"></div>
          <div class="ink-bloom"></div>

          <div class="search-icon-wrap">
            <span class="compass-ring"></span>
            <span class="compass-needle"></span>
            <SearchIcon class="search-icon" :stroke-width="2.2" />
          </div>

          <input
            ref="searchInput"
            v-model="searchKeyword"
            type="text"
            placeholder="搜索攻略标题、目的地、作者..."
            @focus="handleFocus"
            @keydown="handleKeyDown"
          />

          <button
            v-if="searchKeyword"
            class="clear-btn"
            title="清空"
            @mousedown.prevent="clearSearch"
          >
            <CloseIcon :stroke-width="2.5" />
          </button>

          <button
            class="explore-btn"
            :class="{ stamping: isStamping }"
            title="搜索"
            @mousedown.prevent="submitSearch"
          >
            <span class="explore-btn-bg"></span>
            <ExploreSparkIcon />
            <span class="explore-text">搜索</span>
          </button>
        </div>

        <transition name="dropdown">
          <div
            v-if="isSearchFocused"
            class="search-dropdown"
            @mousedown.prevent
          >
            <template v-if="searchKeyword">
              <div class="dropdown-section suggestions-section">
                <div class="section-header">
                  <span class="section-title">猜你想搜</span>
                </div>
                <div v-if="suggestions.length > 0" class="suggestion-list">
                  <button
                    v-for="(s, index) in suggestions"
                    :key="s"
                    class="suggestion-item"
                    :class="{ active: activeIndex === index }"
                    @mousedown.prevent="selectSuggestion(s)"
                  >
                    <span class="suggest-icon-wrap">
                      <SearchIcon class="suggest-icon" />
                    </span>
                    <span class="suggest-text">
                      <template
                        v-for="(part, partIndex) in highlightParts(
                          s,
                          searchKeyword,
                        )"
                        :key="partIndex"
                      >
                        <mark v-if="part.match" class="highlight">
                          {{ part.text }}
                        </mark>
                        <template v-else>{{ part.text }}</template>
                      </template>
                    </span>
                  </button>
                </div>
                <div v-else class="no-suggestions">
                  <span class="empty-illustration" aria-hidden="true">
                    <span class="empty-ring"></span>
                    <span class="empty-needle"></span>
                  </span>
                  <p class="empty-title">
                    没有找到「
                    <em>{{ searchKeyword }}</em>
                    」的相关建议
                  </p>
                  <p class="empty-hint">
                    换个更短的关键词，或从这些热门主题出发
                  </p>
                  <div v-if="hotTags.length > 0" class="empty-tags">
                    <button
                      v-for="tag in hotTags.slice(0, 3)"
                      :key="tag.name"
                      class="empty-tag"
                      type="button"
                      @mousedown.prevent="selectSuggestion(tag.name)"
                    >
                      <span class="empty-tag-dot" aria-hidden="true"></span>
                      {{ tag.name }}
                    </button>
                  </div>
                </div>
              </div>
            </template>

            <template v-else>
              <div v-if="searchHistory.length > 0" class="dropdown-section">
                <div class="section-header">
                  <span class="section-title">搜索历史</span>
                  <div class="section-actions">
                    <button
                      v-if="hasMoreHistory"
                      class="section-action-btn"
                      @mousedown.prevent="toggleShowAllHistory"
                    >
                      {{ showAllHistory ? '收起' : '更多' }}
                    </button>
                    <button
                      class="section-action-btn danger"
                      @mousedown.prevent="clearSearchHistory"
                    >
                      清空
                    </button>
                  </div>
                </div>
                <div class="history-tags" :class="{ expanded: showAllHistory }">
                  <button
                    v-for="(item, index) in visibleHistory"
                    :key="item"
                    class="history-tag"
                    :class="{ active: activeIndex === index }"
                    @mousedown.prevent="selectHistoryItem(item)"
                  >
                    <ClockIcon class="history-icon" />
                    <span class="history-text">{{ item }}</span>
                    <span
                      class="history-remove"
                      role="button"
                      tabindex="0"
                      title="删除此记录"
                      @mousedown.prevent.stop="removeHistoryItem(item)"
                    >
                      <CloseIcon :stroke-width="2.5" />
                    </span>
                  </button>
                </div>
              </div>

              <div class="dropdown-section">
                <div class="section-header">
                  <span class="section-title">热门推荐</span>
                  <div v-if="hasMoreHotTags" class="section-actions">
                    <button
                      class="section-action-btn"
                      @mousedown.prevent="toggleShowAllHot"
                    >
                      {{ showAllHot ? '收起' : '更多' }}
                    </button>
                  </div>
                </div>
                <div class="hot-tags-list" :class="{ expanded: showAllHot }">
                  <button
                    v-for="(tag, index) in visibleHotTags"
                    :key="tag.name"
                    class="hot-tag"
                    @mousedown.prevent="selectHotTag(tag.name)"
                  >
                    <span class="hot-rank" :class="`rank-${index + 1}`">
                      {{ index + 1 }}
                    </span>
                    <span class="hot-text">{{ tag.name }}</span>
                    <span class="hot-count">{{ formatNumber(tag.count) }}</span>
                  </button>
                </div>
              </div>
            </template>
          </div>
        </transition>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
  import { ref, onUnmounted, computed, watch } from 'vue';
  import { formatNumber } from '@/utils/landscape/format';
  import { useLandscapeDataStore } from '@/stores/landscape';
  import { useSearchHistory } from '@/composables/landscape/useSearchHistory';
  import { useGuideSearchSuggestions } from '@/composables/landscape/useGuideSearchSuggestions';
  import BrandIcon from '@/pages/Landscape/icons/components/guides/TopNav/BrandIcon.vue';
  import ExploreSparkIcon from '@/pages/Landscape/icons/components/guides/TopNav/ExploreSparkIcon.vue';
  import SearchIcon from '@/pages/Landscape/icons/common/SearchIcon.vue';
  import CloseIcon from '@/pages/Landscape/icons/common/CloseIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';

  const dataStore = useLandscapeDataStore();

  const hotTags = computed(() => {
    const guides = dataStore.getAllGuides();
    const tagViews = new Map<string, number>();
    guides.forEach((guide) => {
      if (!guide.tags || guide.tags.length === 0) return;
      const views = guide.views || 0;
      guide.tags.forEach((tag) => {
        tagViews.set(tag, (tagViews.get(tag) || 0) + views);
      });
    });
    return Array.from(tagViews.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  });

  const showAllHot = ref(false);

  // 与父级单一数据源：输入即同步，不再有内部副本
  const searchKeyword = defineModel<string>('keyword', { default: '' });
  const isSearchFocused = ref(false);
  const searchInput = ref<HTMLInputElement | null>(null);
  const searchContainer = ref<HTMLElement | null>(null);
  const showAllHistory = ref(false);
  const activeIndex = ref(-1);
  const isStamping = ref(false);
  let stampTimer: ReturnType<typeof setTimeout> | null = null;

  // 火漆印章盖印：短暂播放动画后复原，可连续触发
  const playStamp = () => {
    isStamping.value = false;
    if (stampTimer) clearTimeout(stampTimer);
    requestAnimationFrame(() => {
      isStamping.value = true;
      stampTimer = setTimeout(() => {
        isStamping.value = false;
        stampTimer = null;
      }, 620);
    });
  };

  const emit = defineEmits<{
    (e: 'search'): void;
  }>();

  const {
    history: searchHistory,
    addHistory,
    removeHistory,
    clearHistory,
  } = useSearchHistory();
  const { suggestions, updateSuggestions } = useGuideSearchSuggestions();

  const visibleHistory = computed(() => {
    if (showAllHistory.value) {
      return searchHistory.value;
    }
    return searchHistory.value.slice(0, 3);
  });

  const hasMoreHistory = computed(() => searchHistory.value.length > 3);

  const visibleHotTags = computed(() => {
    if (showAllHot.value) {
      return hotTags.value;
    }
    return hotTags.value.slice(0, 4);
  });

  const hasMoreHotTags = computed(() => hotTags.value.length > 4);

  const toggleShowAllHot = () => {
    showAllHot.value = !showAllHot.value;
  };

  const keyItems = computed(() => {
    if (searchKeyword.value) {
      return suggestions.value;
    }
    return visibleHistory.value;
  });

  // 输入清洗：去掉标签字符、换行/制表符并压缩空白；不做 trim，避免打断用户输入空格
  const sanitizeKeyword = (keyword: string): string => {
    return keyword
      .replace(/[<>"'`]/g, '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .slice(0, 100);
  };

  // 本地输入即时生效：30 篇本地数据不需要防抖；历史只在提交/选中时写入
  watch(
    searchKeyword,
    (val) => {
      const sanitized = sanitizeKeyword(val);
      if (sanitized !== val) {
        searchKeyword.value = sanitized;
        return;
      }
      updateSuggestions(val.trim());
      activeIndex.value = -1;
    },
    { immediate: true },
  );

  const handleFocus = () => {
    isSearchFocused.value = true;
    showAllHistory.value = false;
    activeIndex.value = -1;
    updateSuggestions(searchKeyword.value.trim());
  };

  // 焦点离开整个搜索区才收起下拉，替代原先 200ms 定时器
  const handleFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && searchContainer.value?.contains(next)) return;
    isSearchFocused.value = false;
    activeIndex.value = -1;
  };

  onUnmounted(() => {
    if (stampTimer) clearTimeout(stampTimer);
  });

  const submitSearch = () => {
    const value = sanitizeKeyword(searchKeyword.value).trim();
    searchKeyword.value = value;
    emit('search');
    if (value) {
      addHistory(value);
    }
    isSearchFocused.value = true;
    activeIndex.value = -1;
    searchInput.value?.focus();
    playStamp();
  };

  const clearSearch = () => {
    searchKeyword.value = '';
    updateSuggestions('');
    emit('search');
    activeIndex.value = -1;
    searchInput.value?.focus();
  };

  const selectSuggestion = (item: string) => {
    searchKeyword.value = item;
    emit('search');
    addHistory(item);
    isSearchFocused.value = true;
    activeIndex.value = -1;
    searchInput.value?.focus();
  };

  const selectHistoryItem = (item: string) => {
    searchKeyword.value = item;
    emit('search');
    addHistory(item);
    isSearchFocused.value = true;
    activeIndex.value = -1;
    searchInput.value?.focus();
  };

  const selectHotTag = (tag: string) => {
    selectSuggestion(tag);
  };

  const removeHistoryItem = (item: string) => {
    removeHistory(item);
  };

  const clearSearchHistory = () => {
    clearHistory();
    showAllHistory.value = false;
  };

  const toggleShowAllHistory = () => {
    showAllHistory.value = !showAllHistory.value;
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const items = keyItems.value;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      activeIndex.value = Math.min(activeIndex.value + 1, items.length - 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      activeIndex.value = Math.max(activeIndex.value - 1, -1);
    } else if (event.key === 'Enter') {
      if (activeIndex.value >= 0 && items[activeIndex.value]) {
        event.preventDefault();
        const chosen = items[activeIndex.value];
        if (searchKeyword.value) {
          selectSuggestion(chosen);
        } else {
          selectHistoryItem(chosen);
        }
      } else {
        submitSearch();
      }
    } else if (event.key === 'Escape') {
      isSearchFocused.value = false;
      activeIndex.value = -1;
    }
  };

  // 高亮片段：直接产出文本片段交给模板渲染 <mark>，不再拼 HTML + v-html
  const highlightParts = (text: string, keyword: string) => {
    const needle = keyword.trim().toLowerCase();
    if (!needle) return [{ text, match: false }];

    const parts: Array<{ text: string; match: boolean }> = [];
    const lower = text.toLowerCase();
    let cursor = 0;
    let index = lower.indexOf(needle, cursor);

    while (index !== -1) {
      if (index > cursor) {
        parts.push({ text: text.slice(cursor, index), match: false });
      }
      parts.push({
        text: text.slice(index, index + needle.length),
        match: true,
      });
      cursor = index + needle.length;
      index = lower.indexOf(needle, cursor);
    }

    if (cursor < text.length) {
      parts.push({ text: text.slice(cursor), match: false });
    }

    return parts;
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
