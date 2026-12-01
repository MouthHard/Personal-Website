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
      <div
        ref="containerRef"
        class="search-container"
        :class="{ focused: panelOpen, pending }"
      >
        <div class="query-bar">
          <span class="query-flight" aria-hidden="true">FLT</span>
          <span class="query-icon"><SearchIcon /></span>
          <input
            ref="searchInputRef"
            v-model="draft"
            type="text"
            role="combobox"
            autocomplete="off"
            aria-autocomplete="list"
            aria-controls="fh-board-panel"
            aria-label="搜索风景、地点、标签"
            :aria-expanded="panelOpen"
            :aria-activedescendant="activeDescendant"
            maxlength="50"
            placeholder="搜索风景 · 地点 · 标签..."
            @focus="openPanel"
            @click="openPanel"
            @keydown="handleKeydown"
            @compositionstart="composing = true"
            @compositionend="composing = false"
          />
          <span class="query-cursor" aria-hidden="true"></span>

          <!-- 未确认态：草稿与已生效的检索词不一致时才出现 -->
          <button
            v-if="pending"
            class="query-commit"
            title="确认搜索（Enter）"
            aria-label="确认搜索"
            @click="commit(draft)"
          >
            <span class="commit-key" aria-hidden="true">⏎</span>
            <span class="commit-text">SEARCH</span>
          </button>

          <button
            v-if="draft"
            class="query-clear"
            title="清除查询"
            @click="clearSearch"
          >
            <XCircleIcon :stroke-width="2" />
          </button>
        </div>

        <div v-if="panelOpen" id="fh-board-panel" class="info-board">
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
              <div class="flight-list" role="listbox" aria-label="搜索建议">
                <button
                  v-for="(s, idx) in suggestions"
                  :id="`fh-opt-s-${s.id}`"
                  :key="s.id"
                  class="flight-row"
                  :class="{ active: activeIndex === idx }"
                  @click="commit(s.title)"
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
                  <span v-if="s.field !== '标题'" class="sug-field">
                    {{ s.field }}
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
                      searchHistory.length > historyCollapsedLimit &&
                      !isHistoryExpanded
                    "
                    class="board-action"
                    @click="isHistoryExpanded = true"
                  >
                    更多
                  </button>
                  <button
                    v-if="isHistoryExpanded"
                    class="board-action"
                    @click="isHistoryExpanded = false"
                  >
                    收起
                  </button>
                  <button class="board-action" @click="handleClearHistory">
                    {{ clearArmed ? '确认清空' : '清空' }}
                  </button>
                </div>
              </div>
              <div class="stub-tags" :class="{ expanded: isHistoryExpanded }">
                <button
                  v-for="(item, idx) in visibleHistory"
                  :id="`fh-opt-h-${idx}`"
                  :key="item"
                  class="stub-tag"
                  :class="{
                    active: activeIndex === suggestions.length + idx,
                  }"
                  @click="commit(item)"
                >
                  <span class="stub-notch" aria-hidden="true"></span>
                  <span class="history-tag-text">{{ item }}</span>
                  <span
                    class="history-remove"
                    title="删除"
                    @click.stop="handleRemoveHistory(item)"
                  >
                    ×
                  </span>
                </button>
              </div>
            </div>

            <div
              v-if="!draft.trim() && hotList.length > 0"
              class="info-section"
            >
              <div class="history-header">
                <div class="info-head">
                  <span class="info-icon" aria-hidden="true"></span>
                  <h4>热门搜索</h4>
                  <span class="head-en">TRENDING</span>
                  <span class="head-line" aria-hidden="true"></span>
                </div>
                <div class="history-actions">
                  <button
                    v-if="hotList.length > hotCollapsedLimit && !isHotExpanded"
                    class="board-action"
                    @click="isHotExpanded = true"
                  >
                    更多
                  </button>
                  <button
                    v-if="isHotExpanded"
                    class="board-action"
                    @click="isHotExpanded = false"
                  >
                    收起
                  </button>
                </div>
              </div>
              <div class="hot-grid" :class="{ expanded: isHotExpanded }">
                <button
                  v-for="(rec, idx) in visibleHot"
                  :key="rec.tag"
                  class="hot-tile"
                  :title="rec.tag"
                  @click="commit(rec.tag)"
                >
                  <span class="tile-index" :class="{ top: idx === 0 }">
                    {{ String(idx + 1).padStart(2, '0') }}
                  </span>
                  <span class="tile-text">{{ rec.tag }}</span>
                  <span class="tile-arrow" aria-hidden="true">↗</span>
                </button>
              </div>
            </div>

            <div v-if="draft.trim()" class="panel-footer">
              <button class="footer-commit" @click="commit(draft)">
                <template v-if="matchCount > 0">
                  查看全部
                  <b>{{ matchCount }}</b>
                  个结果
                </template>
                <template v-else>没有匹配建议 · 按 Enter 仍可搜索</template>
                <span class="footer-key" aria-hidden="true">⏎</span>
              </button>
              <button class="footer-link" @click="goFullSearch">
                在全站搜索「{{ draft.trim() }}」
              </button>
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
              <span v-if="modelValue" class="count-filtered">已筛选</span>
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
  import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
  import { useRouter } from 'vue-router';
  import { mediaTypes, quickFilters } from '@/constants/landscape';
  import { useSearchHistory } from '@/composables/landscape/useSearchHistory';
  import {
    buildHaystack,
    getCategoryTagLabels,
    matchesQuery,
    tokenizeQuery,
  } from '@/utils/landscape/search';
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
    /** 已生效（已确认）的检索词，列表依据这个值过滤 */
    modelValue: string;
    title: string;
    count: number;
    activeFilter: string;
    mediaType: 'all' | 'image' | 'video';
    /** 建议与热门的来源池：当前分类范围内、未被搜索词收窄的条目 */
    suggestItems: LandscapeItem[];
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    'update:modelValue': [value: string];
    'update:activeFilter': [value: string];
    'update:mediaType': [value: 'all' | 'image' | 'video'];
  }>();

  const router = useRouter();
  const containerRef = ref<HTMLElement | null>(null);
  const searchInputRef = ref<HTMLInputElement | null>(null);

  /** 输入框草稿：实时变化，但不影响列表 */
  const draft = ref(props.modelValue);
  const panelOpen = ref(false);
  const composing = ref(false);
  const activeIndex = ref(-1);

  /** 只做空白归一与长度截断：保留「·」「/」等标题里的符号，避免精确标题搜不到 */
  const normalizeQuery = (raw: string) =>
    raw
      .replace(/[\s\u3000]+/g, ' ')
      .trim()
      .slice(0, 50);

  /** 草稿与已生效检索词不一致 → 待命态 */
  const pending = computed(
    () => normalizeQuery(draft.value) !== normalizeQuery(props.modelValue),
  );

  const tokens = computed(() => tokenizeQuery(draft.value));

  watch(
    () => props.modelValue,
    (val) => {
      if (val !== draft.value) draft.value = val;
    },
  );

  // 删空输入 = 撤销搜索：立即恢复全部，但保持面板打开（用户可能接着挑历史）
  watch(draft, (val) => {
    if (!val.trim() && props.modelValue.trim()) {
      emit('update:modelValue', '');
    }
  });

  // ==================== 历史记录 ====================
  const {
    history: searchHistory,
    addHistory,
    removeHistory,
    clearHistory,
  } = useSearchHistory();

  const historyCollapsedLimit = 4;
  const isHistoryExpanded = ref(false);
  const clearArmed = ref(false);
  let clearArmTimer: ReturnType<typeof setTimeout> | null = null;

  const visibleHistory = computed(() =>
    isHistoryExpanded.value
      ? searchHistory.value
      : searchHistory.value.slice(0, historyCollapsedLimit),
  );

  const handleRemoveHistory = (keyword: string) => {
    removeHistory(keyword);
  };

  // 清空不可逆：3 秒内二次点击才真删
  const handleClearHistory = () => {
    if (!clearArmed.value) {
      clearArmed.value = true;
      if (clearArmTimer) clearTimeout(clearArmTimer);
      clearArmTimer = setTimeout(() => {
        clearArmed.value = false;
        clearArmTimer = null;
      }, 3000);
      return;
    }
    if (clearArmTimer) clearTimeout(clearArmTimer);
    clearArmTimer = null;
    clearArmed.value = false;
    clearHistory();
    isHistoryExpanded.value = false;
  };

  // ==================== 搜索建议 ====================
  interface HighlightPart {
    text: string;
    match: boolean;
  }

  const highlightParts = (text: string, tks: string[]): HighlightPart[] => {
    if (!tks.length || !text) return [{ text, match: false }];
    const escaped = tks
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .filter(Boolean);
    if (!escaped.length) return [{ text, match: false }];
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const isToken = (s: string) =>
      escaped.some((e) => e.toLowerCase() === s.toLowerCase());
    return text
      .split(regex)
      .filter((s) => s !== '')
      .map((s) => ({ text: s, match: isToken(s) }));
  };

  interface SuggestionRow {
    id: string;
    title: string;
    parts: HighlightPart[];
    field: string;
    score: number;
  }

  const suggestions = computed<SuggestionRow[]>(() => {
    const tks = tokens.value;
    if (!tks.length) return [];

    const rows: SuggestionRow[] = [];
    const seen = new Set<string>();

    for (const item of props.suggestItems) {
      if (!matchesQuery(buildHaystack(item), tks)) continue;

      const title = item.title || '';
      const key = title.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const lowerTitle = title.toLowerCase();
      const tags = (item.tags || []).filter(
        (t): t is string => typeof t === 'string',
      );
      const labels = getCategoryTagLabels(item.categoryTags);
      const location = (item.location || '').toLowerCase();
      const category = (item.category || '').toLowerCase();
      const author = (item.author || '').toLowerCase();
      const description = (item.description || '').toLowerCase();
      const every = (text: string) => tks.every((t) => text.includes(t));

      let score = 5;
      let field = '内容';

      if (tks.every((t) => lowerTitle.includes(t))) {
        score = lowerTitle.startsWith(tks[0]) ? 100 : 60;
        field = '标题';
      } else if (tags.some(every)) {
        score = 40;
        field = '标签';
      } else if (labels.some(every)) {
        score = 38;
        field = '分类';
      } else if (location && every(location)) {
        score = 30;
        field = '地点';
      } else if (category && every(category)) {
        score = 24;
        field = '分类';
      } else if (author && every(author)) {
        score = 20;
        field = '作者';
      } else if (description && every(description)) {
        score = 10;
        field = '简介';
      }

      rows.push({
        id: String(item.id),
        title,
        parts: highlightParts(title, tks),
        field,
        score,
      });
    }

    rows.sort((a, b) => b.score - a.score);
    return rows.slice(0, 6);
  });

  /** 草稿在当前分类范围内能命中多少条：只用于底部「查看全部 N 个结果」 */
  const matchCount = computed(() => {
    const tks = tokens.value;
    if (!tks.length) return props.suggestItems.length;
    let total = 0;
    for (const item of props.suggestItems) {
      if (matchesQuery(buildHaystack(item), tks)) total += 1;
    }
    return total;
  });

  // ==================== 热门搜索 ====================
  const FIXED_HOT = 6;
  const DISCOVER_HOT = 2;
  const hotCollapsedLimit = 4;

  const isHotExpanded = ref(false);

  /** 真实频次：只在当前分类范围内统计，保证点下去必有结果 */
  const hotStats = computed(() => {
    const stats = new Map<string, number>();
    for (const item of props.suggestItems) {
      for (const raw of item.tags || []) {
        const tag = String(raw || '').trim();
        if (tag.length < 2) continue;
        stats.set(tag, (stats.get(tag) || 0) + 1);
      }
    }
    return [...stats.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    );
  });

  const discoverTags = ref<string[]>([]);

  const refreshDiscover = () => {
    const bag = hotStats.value.slice(FIXED_HOT).map((entry) => entry[0]);
    const picked: string[] = [];
    while (picked.length < DISCOVER_HOT && bag.length > 0) {
      const idx = Math.floor(Math.random() * bag.length);
      picked.push(bag.splice(idx, 1)[0]);
    }
    discoverTags.value = picked;
  };

  watch(hotStats, refreshDiscover, { immediate: true });

  const hotList = computed(() => {
    const counts = new Map(hotStats.value);
    const fixed = hotStats.value
      .slice(0, FIXED_HOT)
      .map(([tag, count]) => ({ tag, count }));
    const discover = discoverTags.value.map((tag) => ({
      tag,
      count: counts.get(tag) || 1,
    }));
    return [...fixed, ...discover];
  });

  const visibleHot = computed(() =>
    isHotExpanded.value
      ? hotList.value
      : hotList.value.slice(0, hotCollapsedLimit),
  );

  // ==================== 键盘导航 ====================
  const navItems = computed(() => {
    const rows = suggestions.value.map((s) => ({
      id: `fh-opt-s-${s.id}`,
      value: s.title,
    }));
    visibleHistory.value.forEach((item, idx) => {
      rows.push({ id: `fh-opt-h-${idx}`, value: item });
    });
    return rows;
  });

  const activeDescendant = computed(() => {
    const idx = activeIndex.value;
    if (idx < 0) return undefined;
    return navItems.value[idx]?.id;
  });

  watch([draft, panelOpen], () => {
    activeIndex.value = -1;
  });

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.isComposing || composing.value) return;

    const total = navItems.value.length;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (total === 0) return;
      activeIndex.value = Math.min(activeIndex.value + 1, total - 1);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      activeIndex.value = Math.max(activeIndex.value - 1, -1);
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      const hit = navItems.value[activeIndex.value];
      commit(hit ? hit.value : draft.value);
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      panelOpen.value = false;
      activeIndex.value = -1;
    }
  };

  // ==================== 提交 / 清空 / 跳转 ====================
  const commit = (raw: string) => {
    const value = normalizeQuery(raw);
    draft.value = value;
    if (value !== props.modelValue) {
      emit('update:modelValue', value);
    }
    if (value) addHistory(value);
    panelOpen.value = false;
    activeIndex.value = -1;
    isHistoryExpanded.value = false;
    isHotExpanded.value = false;
  };

  const openPanel = () => {
    panelOpen.value = true;
  };

  const clearSearch = () => {
    draft.value = '';
    emit('update:modelValue', '');
    activeIndex.value = -1;
    panelOpen.value = true;
    searchInputRef.value?.focus();
  };

  const goFullSearch = () => {
    const value = normalizeQuery(draft.value);
    commit(value);
    router.push({
      path: '/landscape/search',
      query: value ? { q: value } : {},
    });
  };

  // 点击面板外部才关闭：不再用 blur + 定时器抢跑，触屏和慢点击都稳
  const handlePointerDown = (event: PointerEvent) => {
    if (!containerRef.value) return;
    if (!containerRef.value.contains(event.target as Node)) {
      panelOpen.value = false;
      activeIndex.value = -1;
    }
  };

  onMounted(() => {
    document.addEventListener('pointerdown', handlePointerDown);
  });

  onUnmounted(() => {
    document.removeEventListener('pointerdown', handlePointerDown);
    if (clearArmTimer) clearTimeout(clearArmTimer);
  });
</script>

<style scoped lang="scss" src="./index.scss" />
