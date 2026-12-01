<template>
  <div class="filter-header">
    <div class="board-top" aria-hidden="true">
      <span class="board-screw tl"></span>
      <span class="board-screw tr"></span>
      <span class="board-title">
        LANDSCAPE
        <i>·</i>
        DEPARTURES
      </span>
      <span class="board-clock">
        <span class="clock-dot"></span>
        NOW BOARDING · ALL GATES OPEN
      </span>
    </div>

    <div class="search-section">
      <div class="search-container" :class="{ focused: searchFocused }">
        <div class="query-bar">
          <span class="query-flight" aria-hidden="true">FLT</span>
          <span class="query-icon"><SearchIcon /></span>
          <input
            ref="searchInputRef"
            v-model="localValue"
            type="text"
            placeholder="输入目的地 · 搜索风景、地点、摄影师..."
            @focus="searchFocused = true"
            @blur="handleBlur"
            @keydown.enter="handleEnter"
          />
          <span class="query-cursor" aria-hidden="true"></span>
          <button
            v-if="modelValue"
            class="query-clear"
            title="清除查询"
            @mousedown.prevent="clearSearch"
          >
            <XCircleIcon :stroke-width="2" />
          </button>
        </div>

        <div v-if="searchFocused" class="info-board">
          <span class="panel-screw tl" aria-hidden="true"></span>
          <span class="panel-screw tr" aria-hidden="true"></span>
          <span class="panel-screw bl" aria-hidden="true"></span>
          <span class="panel-screw br" aria-hidden="true"></span>
          <div class="info-board-inner">
            <div class="info-scan" aria-hidden="true"></div>

            <div v-if="suggestions.length > 0" class="info-section">
              <div class="info-head">
                <span class="info-icon" aria-hidden="true"></span>
                <h4>搜索建议</h4>
                <span class="head-en">SUGGESTIONS</span>
                <span class="head-line" aria-hidden="true"></span>
              </div>
              <div class="flight-list">
                <button
                  v-for="(s, idx) in suggestions"
                  :key="s.id"
                  class="flight-row"
                  @mousedown.prevent="selectHistory(s.text)"
                >
                  <span class="flight-no">
                    LS{{ String(idx + 1).padStart(3, '0') }}
                  </span>
                  <span class="sug-text">
                    <template v-for="(part, i) in s.parts" :key="i">
                      <span v-if="part.match" class="sug-match">
                        {{ part.text }}
                      </span>
                      <span v-else>{{ part.text }}</span>
                    </template>
                  </span>
                  <span class="flight-gate">G{{ (idx % 12) + 1 }}</span>
                </button>
              </div>
            </div>

            <div v-if="searchHistory.length > 0" class="info-section">
              <div class="history-header">
                <div class="info-head">
                  <span class="info-icon" aria-hidden="true"></span>
                  <h4>搜索历史</h4>
                  <span class="head-en">SEARCH HISTORY</span>
                  <span class="head-line" aria-hidden="true"></span>
                </div>
                <div class="history-actions">
                  <button
                    v-if="
                      searchHistory.length > collapsedLimit &&
                      !isHistoryExpanded
                    "
                    class="board-action"
                    @mousedown.prevent="isHistoryExpanded = true"
                  >
                    更多
                  </button>
                  <button
                    v-if="isHistoryExpanded"
                    class="board-action"
                    @mousedown.prevent="isHistoryExpanded = false"
                  >
                    收起
                  </button>
                  <button
                    class="board-action"
                    @mousedown.prevent="handleClearHistory"
                  >
                    清空
                  </button>
                </div>
              </div>
              <div class="stub-tags" :class="{ expanded: isHistoryExpanded }">
                <span
                  v-for="item in visibleHistory"
                  :key="item"
                  class="stub-tag"
                  @mousedown.prevent="selectHistory(item)"
                >
                  <span class="stub-notch" aria-hidden="true"></span>
                  <span class="history-tag-text">{{ item }}</span>
                  <span
                    class="history-remove"
                    title="删除"
                    @mousedown.prevent.stop="handleRemoveHistory(item)"
                  >
                    ×
                  </span>
                </span>
              </div>
            </div>

            <div v-if="!modelValue.trim()" class="info-section">
              <div class="history-header">
                <div class="info-head">
                  <span class="info-icon" aria-hidden="true"></span>
                  <h4>热门搜索</h4>
                  <span class="head-en">TRENDING</span>
                  <span class="head-line" aria-hidden="true"></span>
                </div>
                <div class="history-actions">
                  <button
                    v-if="
                      hotRecommendations.length > hotCollapsedLimit &&
                      !isHotExpanded
                    "
                    class="board-action"
                    @mousedown.prevent="isHotExpanded = true"
                  >
                    更多
                  </button>
                  <button
                    v-if="isHotExpanded"
                    class="board-action"
                    @mousedown.prevent="isHotExpanded = false"
                  >
                    收起
                  </button>
                </div>
              </div>
              <div class="hot-grid" :class="{ expanded: isHotExpanded }">
                <button
                  v-for="(rec, idx) in visibleHot"
                  :key="rec"
                  class="hot-tile"
                  :title="rec"
                  @mousedown.prevent="selectHistory(rec)"
                >
                  <span class="tile-index" :class="{ top: idx === 0 }">
                    {{ String(idx + 1).padStart(2, '0') }}
                  </span>
                  <span class="tile-text">{{ rec }}</span>
                  <span class="tile-arrow" aria-hidden="true">↗</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="result-header-section">
      <div class="header-info">
        <div class="title-plate">
          <!-- 行李牌：皮质挂绳 + 铜气眼 -->
          <span class="tag-strap" aria-hidden="true"></span>
          <span class="tag-eyelet" aria-hidden="true"></span>

          <span class="peak-badge" aria-hidden="true">
            <PeakBadgeIcon />
          </span>
          <div class="plate-body">
            <h2>{{ title }}</h2>
            <p class="result-count">
              <span class="board-dot" aria-hidden="true"></span>
              共
              <span class="count-value">{{ count }}</span>
              个观测结果
            </p>
          </div>
          <span class="tag-stub" aria-hidden="true">
            <svg class="stub-stamp" viewBox="0 0 44 44">
              <circle
                class="stamp-dash"
                cx="22"
                cy="22"
                r="20"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-dasharray="1 2.6"
              />
              <circle
                cx="22"
                cy="22"
                r="16"
                fill="none"
                stroke="currentColor"
                stroke-width="1"
              />
              <path
                d="M22 11.4c1.05 0 1.7.95 1.7 2.08v5.2l7 4.2v1.6l-7-2.1v4.2l2.6 2v1.35l-4.3-1.25-4.3 1.25v-1.35l2.6-2v-4.2l-7 2.1v-1.6l7-4.2v-5.2c0-1.13.65-2.08 1.7-2.08z"
                fill="currentColor"
              />
              <path
                d="M13.6 33.6h16.8"
                stroke="currentColor"
                stroke-width="1"
                opacity=".65"
              />
            </svg>
            <span class="stub-serial">
              NO.{{ String(count).padStart(3, '0') }}
            </span>
          </span>
        </div>
      </div>

      <div class="flap-bank">
        <button
          v-for="mt in mediaTypes"
          :key="mt.id"
          :class="['flap-unit', { active: mediaType === mt.id, [mt.id]: true }]"
          :title="mt.label"
          @click="$emit('update:mediaType', mt.id)"
        >
          <span class="flap-tile">
            <span class="flap-face">
              <span class="flap-half upper">
                <component :is="mediaTypeIconMap[mt.id]" />
              </span>
              <span class="flap-half lower">
                <component :is="mediaTypeIconMap[mt.id]" />
              </span>
              <span class="flap-pin left"></span>
              <span class="flap-pin right"></span>
            </span>
          </span>
          <span class="flap-caption">{{ mt.label }}</span>
        </button>
      </div>

      <div class="header-controls">
        <div class="flap-rail">
          <button
            v-for="filter in quickFilters"
            :key="filter.id"
            :class="['mini-flap', { active: activeFilter === filter.id }]"
            @click="$emit('update:activeFilter', filter.id)"
          >
            <span class="mini-face">
              <span class="mini-icon">
                <component :is="filterIconMap[filter.id]" />
              </span>
              <span class="chip-label">{{ filter.label }}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, watch, onUnmounted } from 'vue';
  import { mediaTypes, quickFilters } from '@/constants/landscape';
  import { useLandscapeDataStore } from '@/stores/landscape/data';
  import { debounce } from '@/utils/landscape/debounce';
  import type { LandscapeItem } from '@/typesOfPages/landscape';
  import SearchIcon from '@/pages/Landscape/icons/common/SearchIcon.vue';
  import XCircleIcon from '@/pages/Landscape/icons/components/category/FilterHeader/XCircleIcon.vue';
  import PeakBadgeIcon from '@/pages/Landscape/icons/components/category/FilterHeader/PeakBadgeIcon.vue';
  import LayersIcon from '@/pages/Landscape/icons/common/LayersIcon.vue';
  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import VideoIcon from '@/pages/Landscape/icons/common/VideoIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';
  import EyeIcon from '@/pages/Landscape/icons/common/EyeIcon.vue';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import ShareIcon from '@/pages/Landscape/icons/common/ShareIcon.vue';

  const mediaTypeIconMap: Record<string, any> = {
    all: LayersIcon,
    image: ImageIcon,
    video: VideoIcon,
  };

  const filterIconMap: Record<string, any> = {
    latest: ClockIcon,
    'most-views': EyeIcon,
    'most-likes': ThumbUpIcon,
    'most-loves': HeartIcon,
    'most-favorites': BookmarkIcon,
    'most-shares': ShareIcon,
  };

  interface Props {
    modelValue: string;
    title: string;
    count: number;
    activeFilter: string;
    mediaType: 'all' | 'image' | 'video';
    items: LandscapeItem[];
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    'update:modelValue': [value: string];
    'update:activeFilter': [value: string];
    'update:mediaType': [value: 'all' | 'image' | 'video'];
  }>();

  const searchFocused = ref(false);
  const searchInputRef = ref<HTMLInputElement | null>(null);
  const localValue = ref(props.modelValue);

  const suggestions = computed(() => {
    const q = (props.modelValue || '').trim().toLowerCase();
    if (!q) return [];
    const seen = new Set<string>();
    const result: {
      id: string;
      text: string;
      parts: { text: string; match: boolean }[];
    }[] = [];
    for (const item of props.items) {
      const title = item.title || '';
      const location = (item as any).location || '';
      const tags: string[] = (item as any).tags || [];
      const hay = [title, location, ...tags].join(' ').toLowerCase();
      if (!hay.includes(q)) continue;
      const key = title;
      if (seen.has(key)) continue;
      seen.add(key);
      const idx = title.toLowerCase().indexOf(q);
      const parts: { text: string; match: boolean }[] = [];
      if (idx >= 0) {
        parts.push({ text: title.slice(0, idx), match: false });
        parts.push({ text: title.slice(idx, idx + q.length), match: true });
        parts.push({ text: title.slice(idx + q.length), match: false });
      } else {
        parts.push({ text: title, match: false });
      }
      result.push({ id: String(item.id), text: title, parts });
      if (result.length >= 6) break;
    }
    return result;
  });

  const STORAGE_KEY = 'landscape_search_history';
  const MAX_HISTORY = 20;
  const collapsedLimit = 4;
  const isHistoryExpanded = ref(false);
  const searchHistory = ref<string[]>([]);

  const hotCollapsedLimit = 4;
  const hotExpandedLimit = 12;
  const isHotExpanded = ref(false);

  // 默认只展示一行，展开也限量，避免下拉菜单过高
  const visibleHistory = computed(() =>
    isHistoryExpanded.value
      ? searchHistory.value.slice(0, 16)
      : searchHistory.value.slice(0, collapsedLimit),
  );

  const loadHistory = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) searchHistory.value = JSON.parse(raw);
    } catch {
      searchHistory.value = [];
    }
  };

  const saveHistory = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(searchHistory.value));
    } catch {
      // ignore
    }
  };

  const addSearchHistory = (keyword: string) => {
    const trimmed = keyword.trim();
    if (!trimmed) return;
    const index = searchHistory.value.indexOf(trimmed);
    if (index !== -1) searchHistory.value.splice(index, 1);
    searchHistory.value.unshift(trimmed);
    if (searchHistory.value.length > MAX_HISTORY) {
      searchHistory.value.length = MAX_HISTORY;
    }
    saveHistory();
  };

  const handleRemoveHistory = (keyword: string) => {
    const index = searchHistory.value.indexOf(keyword);
    if (index !== -1) {
      searchHistory.value.splice(index, 1);
      saveHistory();
    }
  };

  const handleClearHistory = () => {
    searchHistory.value = [];
    isHistoryExpanded.value = false;
    isHotExpanded.value = false;
    saveHistory();
  };

  loadHistory();

  const dataStore = useLandscapeDataStore();

  const allTags = computed(() => {
    const tagSet = new Set<string>();
    dataStore.getAllImages().forEach((img) => {
      img.tags?.forEach((t) => tagSet.add(t));
    });
    dataStore.getAllVideos().forEach((vid) => {
      vid.tags?.forEach((t) => tagSet.add(t));
    });
    dataStore.getAllGuides().forEach((guide) => {
      guide.tags?.forEach((t) => tagSet.add(t));
    });
    return Array.from(tagSet);
  });

  const hotRecommendations = ref<string[]>([]);

  const visibleHot = computed(() =>
    isHotExpanded.value
      ? hotRecommendations.value.slice(0, hotExpandedLimit)
      : hotRecommendations.value.slice(0, hotCollapsedLimit),
  );

  const pickRandomTags = (count: number) => {
    const tags = allTags.value;
    if (tags.length === 0) return;
    const shuffled = [...tags].sort(() => Math.random() - 0.5);
    hotRecommendations.value = shuffled.slice(0, Math.min(count, tags.length));
  };

  watch(
    () => allTags.value.length,
    (len) => {
      if (len > 0 && hotRecommendations.value.length === 0) {
        pickRandomTags(15);
      }
    },
    { immediate: true },
  );

  watch(
    () => props.modelValue,
    (val) => {
      if (val !== localValue.value) {
        localValue.value = val;
      }
    },
  );

  const debouncedEmit = debounce((val: string) => {
    emit('update:modelValue', val);
    if (val.trim()) {
      addSearchHistory(val.trim());
    }
  }, 300);

  watch(localValue, (val) => {
    debouncedEmit(val);
  });

  let blurTimer: ReturnType<typeof setTimeout> | null = null;

  const handleBlur = () => {
    blurTimer = setTimeout(() => {
      searchFocused.value = false;
      blurTimer = null;
    }, 150);
  };

  onUnmounted(() => {
    if (blurTimer) clearTimeout(blurTimer);
  });

  const handleEnter = () => {
    const trimmed = localValue.value.trim();
    if (trimmed) {
      addSearchHistory(trimmed);
      isHistoryExpanded.value = false;
      isHotExpanded.value = false;
    }
    searchFocused.value = false;
  };

  const selectHistory = (value: string) => {
    localValue.value = value;
    emit('update:modelValue', value);
    addSearchHistory(value);
    isHistoryExpanded.value = false;
    isHotExpanded.value = false;
  };

  const clearSearch = () => {
    localValue.value = '';
    emit('update:modelValue', '');
    searchInputRef.value?.focus();
  };
</script>

<style scoped lang="scss" src="./index.scss" />
