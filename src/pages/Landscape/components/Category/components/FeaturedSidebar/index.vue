<template>
  <aside class="featured-sidebar">
    <header class="sidebar-header">
      <span class="header-badge" aria-hidden="true">
        <StarIcon />
      </span>
      <div class="header-text">
        <h3>精选推荐</h3>
        <span class="header-en">
          SPOTLIGHT
          <b>{{ String(displayedItems.length).padStart(2, '0') }}</b>
        </span>
      </div>
      <button
        type="button"
        class="film-btn"
        :class="{ 'is-winding': refreshing }"
        :disabled="refreshing || items.length === 0"
        title="换一批精选"
        aria-label="换一批精选推荐"
        @click.stop="refresh"
      >
        <span class="film-label">换一批</span>
        <span class="film-cue" aria-hidden="true"></span>
      </button>
    </header>

    <div class="rail-strip" aria-hidden="true"></div>

    <div
      v-if="displayedItems.length > 0"
      ref="listRef"
      class="featured-list"
      :class="{ 'is-refreshing': refreshing }"
    >
      <article
        v-for="(item, index) in displayedItems"
        :key="`${seed}-${item.id}`"
        class="featured-item"
        :class="item.type"
        :style="{ '--i': index }"
        role="button"
        tabindex="0"
        :aria-label="`${item.type === 'video' ? '视频' : '图片'}：${item.title}`"
        @click="$emit('open-detail', item)"
        @keydown.enter.prevent="$emit('open-detail', item)"
      >
        <div class="pc-photo">
          <LandscapeImage
            :src="item.thumbnail"
            :alt="item.title"
            loading="lazy"
          />
          <span class="pc-sheen" aria-hidden="true"></span>

          <!-- 邮票：编号与媒体类型印在票面上，压在相片右上角 -->
          <span class="pc-stamp" aria-hidden="true">
            <span class="pc-stamp-in">
              <ImageIcon v-if="item.type === 'image'" :stroke-width="2.2" />
              <PlayIcon v-else :stroke-width="2.2" fill="none" />
              <b>{{ String(index + 1).padStart(2, '0') }}</b>
              <i>
                {{
                  item.type === 'video' && item.duration
                    ? item.duration
                    : '35MM'
                }}
              </i>
            </span>
          </span>
        </div>

        <div class="pc-caption">
          <h4>{{ item.title }}</h4>
          <p class="pc-loc">
            <span class="pc-pin" aria-hidden="true"></span>
            <span class="pc-loc-text">{{ item.location }}</span>
          </p>
        </div>
      </article>
    </div>

    <div v-else class="featured-empty">
      <span class="empty-star" aria-hidden="true">
        <StarIcon />
      </span>
      <p class="empty-title">精选星轨休眠中</p>
      <p class="empty-hint">点右上角刷新，重新抽取精选</p>
    </div>

    <!-- 底沿压条：给外壳一个「金属箱体」的收口 -->
    <footer class="sidebar-foot" aria-hidden="true">
      <span class="foot-rivet"></span>
      <span class="foot-line"></span>
      <span class="foot-text">TRAVEL ARCHIVE · 35MM</span>
      <span class="foot-line"></span>
      <span class="foot-rivet"></span>
    </footer>
  </aside>
</template>

<script lang="ts">
  import type { LandscapeItem } from '@/typesOfPages/landscape';

  // 模块级缓存：同一页面会话内保持同一批精选。
  // 切分类 / 切筛选 / 去别的页面再回来都不会重抽，只有刷新按钮能改写它；
  // 整页刷新视为新会话，会重新抽一批。
  let sessionPicks: LandscapeItem[] = [];
</script>

<script setup lang="ts">
  import { ref, watch, onBeforeUnmount } from 'vue';
  import StarIcon from '@/pages/Landscape/icons/common/StarIcon.vue';
  import LandscapeImage from '../../../common/LandscapeImage/index.vue';
  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import PlayIcon from '@/pages/Landscape/icons/common/PlayIcon.vue';

  interface Props {
    /** 全量作品池：本组件自己抽签，不受分类 / 筛选变化影响 */
    items: LandscapeItem[];
  }

  const props = defineProps<Props>();

  defineEmits<{
    'open-detail': [item: LandscapeItem];
  }>();

  /** 展示条数 */
  const FEATURED_SIZE = 8;
  /** 保证每批里至少有这么多条视频，图片视频混排 */
  const VIDEO_SLOTS = 2;
  /** 摇奖时的换牌动画时长，动画走完再换内容 */
  const SHUFFLE_DELAY = 340;

  const displayedItems = ref<LandscapeItem[]>(sessionPicks);
  /** 每次抽签自增，用作列表 key，强制重新播放入场动画 */
  const seed = ref(sessionPicks.length > 0 ? 1 : 0);
  const refreshing = ref(false);
  const listRef = ref<HTMLElement | null>(null);
  let shuffleTimer: number | undefined;

  const shuffle = <T,>(source: T[]): T[] => {
    const arr = [...source];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  /** 从全量池里随机抽一批：先占满视频位，再补图片，最后兜底 */
  const pickFeatured = (): LandscapeItem[] => {
    const pool = props.items;
    if (pool.length === 0) return [];

    const size = Math.min(FEATURED_SIZE, pool.length);
    const videos = shuffle(pool.filter((item) => item.type === 'video'));
    const images = shuffle(pool.filter((item) => item.type !== 'video'));

    const picks = videos.slice(0, Math.min(VIDEO_SLOTS, videos.length, size));
    picks.push(...images.slice(0, size - picks.length));

    if (picks.length < size) {
      picks.push(
        ...videos.slice(VIDEO_SLOTS, VIDEO_SLOTS + size - picks.length),
      );
    }

    return shuffle(picks);
  };

  const fill = () => {
    displayedItems.value = pickFeatured();
    sessionPicks = displayedItems.value;
    seed.value += 1;
  };

  /** 唯一的换签入口 */
  const refresh = () => {
    if (refreshing.value || props.items.length === 0) return;

    refreshing.value = true;
    window.clearTimeout(shuffleTimer);
    shuffleTimer = window.setTimeout(() => {
      fill();
      refreshing.value = false;
      listRef.value?.scrollTo({ top: 0, behavior: 'smooth' });
    }, SHUFFLE_DELAY);
  };

  // 只有「还没有这一批」时才抽。已有则原样保留：
  // 切分类 / 筛选 / 排序、甚至离开页面再回来都不会重抽，唯一入口是刷新按钮。
  watch(
    () => props.items,
    (items) => {
      if (displayedItems.value.length === 0 && items.length > 0) fill();
    },
    { immediate: true },
  );

  onBeforeUnmount(() => window.clearTimeout(shuffleTimer));
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
