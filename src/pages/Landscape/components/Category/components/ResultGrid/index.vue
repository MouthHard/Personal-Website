<template>
  <div class="result-grid">
    <article
      v-for="(item, index) in visibleItems"
      :key="item.id"
      class="result-item"
      :class="item.type"
      :style="{ '--item-index': index }"
      @click="$emit('open-detail', item)"
    >
      <!-- 视频卡顶上的拍板条；压在画面最上沿 -->
      <span v-if="item.type === 'video'" class="clapper" aria-hidden="true">
        <i class="clap-hinge"></i>
      </span>

      <!-- 画面：只放照片本身，不加任何浮层或遮挡 -->
      <div class="card-media">
        <LandscapeImage
          :src="item.thumbnail"
          :alt="item.title"
          loading="lazy"
          @load="onImageLoad"
        />

        <!-- 表面质感：相纸的暗角 / 取景画面的屏幕压暗 -->
        <span class="media-texture" aria-hidden="true"></span>
        <!-- 相纸的光泽：只在照片上扫过 -->
        <span
          v-if="item.type === 'image'"
          class="media-sheen"
          aria-hidden="true"
        ></span>

        <!-- 图片：右上角一枚压印标签，只标类型 -->
        <span v-if="item.type === 'image'" class="type-badge image">
          <ImageIcon :stroke-width="2.2" />
          <span>图片</span>
        </span>

        <!-- 视频：播放键 + 时长，没有别的贴纸 -->
        <template v-else>
          <span v-if="item.duration" class="timecode">
            <ClockIcon :stroke-width="2" />
            {{ item.duration }}
          </span>
          <span class="play-key" aria-hidden="true">
            <PlayIcon :stroke-width="1.8" fill="none" />
          </span>
        </template>
      </div>

      <!-- 图片卡：一截和纸胶带，把照片贴在相册页上 -->
      <span
        v-if="item.type === 'image'"
        class="tape tape-head"
        aria-hidden="true"
      ></span>

      <!-- 说明区：相册页的手写标题 / 场记板的粉笔字 -->
      <div class="card-plate">
        <h3 :title="item.title">
          <span>{{ item.title }}</span>
        </h3>
        <p class="plate-meta">
          <span class="meta-loc">
            <LocationIcon :stroke-width="2" />
            {{ item.location }}
          </span>
          <span class="meta-dot" aria-hidden="true"></span>
          <span class="meta-date">{{ item.date }}</span>
        </p>
      </div>

      <!-- 互动区：照片之外的一块专门地方，标签与按钮都住在这里 -->
      <div class="card-dock">
        <div class="card-tags">
          <span v-for="tag in item.tags?.slice(0, 3)" :key="tag" class="tag">
            {{ tag }}
          </span>
        </div>

        <div class="card-actions">
          <span class="act-chip act-views" @click.stop>
            <span class="chip-face">
              <EyeIcon :stroke-width="2" />
            </span>
            <span class="chip-num">
              {{ formatNumber(getCount(item.id).views) }}
            </span>
          </span>
          <button
            class="act-chip act-like"
            type="button"
            :class="{ active: isLiked(item.id) }"
            @click.stop="handleToggleLike($event, item)"
          >
            <span class="chip-face">
              <ThumbUpIcon :stroke-width="2" :filled="isLiked(item.id)" />
            </span>
            <span class="chip-num">
              {{ formatNumber(getCount(item.id).likes) }}
            </span>
          </button>
          <button
            class="act-chip act-love"
            type="button"
            :class="{ active: isLoved(item.id) }"
            @click.stop="handleToggleLove($event, item)"
          >
            <span class="chip-face">
              <HeartIcon :stroke-width="2" :filled="isLoved(item.id)" />
            </span>
            <span class="chip-num">
              {{ formatNumber(getCount(item.id).loves) }}
            </span>
          </button>
          <button
            class="act-chip act-bookmark"
            type="button"
            :class="{ active: isFavorited(item.id) }"
            @click.stop="handleToggleFavorite($event, item)"
          >
            <span class="chip-face">
              <BookmarkIcon :stroke-width="2" :filled="isFavorited(item.id)" />
            </span>
            <span class="chip-num">
              {{ formatNumber(getCount(item.id).favorites) }}
            </span>
          </button>
          <button
            class="act-chip act-share"
            type="button"
            @click.stop="handleShare(item)"
          >
            <span class="chip-face">
              <ShareIcon :stroke-width="2" />
            </span>
            <span class="chip-num">
              {{ formatNumber(getCount(item.id).shares) }}
            </span>
          </button>
          <button
            class="act-chip act-download"
            type="button"
            aria-label="下载"
            @click.stop="handleDownload(item)"
          >
            <span class="chip-face">
              <DownloadIcon :stroke-width="2" />
            </span>
          </button>
        </div>
      </div>
    </article>

    <div
      v-if="visibleItems.length < items.length"
      ref="loadMoreRef"
      class="load-more-sentinel"
    ></div>
  </div>

  <ShareMenu
    v-model:visible="showShareMenu"
    :work="shareWork"
    :share-url="shareUrl"
  />
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
  import { useInteractionStore } from '@/stores/landscape';
  import { formatNumber } from '@/utils/landscape/format';
  import { buildItemShareUrl } from '@/utils/landscape/share';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import PlayIcon from '@/pages/Landscape/icons/common/PlayIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';
  import EyeIcon from '@/pages/Landscape/icons/common/EyeIcon.vue';
  import ShareIcon from '@/pages/Landscape/icons/common/ShareIcon.vue';
  import ShareMenu from '../../../common/ShareMenu/index.vue';
  import DownloadIcon from '@/pages/Landscape/icons/common/DownloadIcon.vue';
  import LocationIcon from '@/pages/Landscape/icons/common/LocationIcon.vue';
  import type { LandscapeItem } from '@/typesOfPages/landscape';

  interface Props {
    items: LandscapeItem[];
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    'open-detail': [item: LandscapeItem];
    'toggle-like': [item: LandscapeItem];
    'toggle-love': [item: LandscapeItem];
    'toggle-favorite': [item: LandscapeItem];
    download: [item: LandscapeItem];
  }>();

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

  /** 分享出去的是作品深链，不是当前分类页地址 */
  const shareUrl = computed(() =>
    currentShareItem.value
      ? buildItemShareUrl(currentShareItem.value.id)
      : undefined,
  );

  const handleDownload = (item: LandscapeItem) => {
    emit('download', item);
  };

  const getCount = (id: number | string) =>
    interactionStore.getCount(String(id));
  const isLiked = (id: number | string) => interactionStore.isLiked(String(id));
  const isLoved = (id: number | string) => interactionStore.isLoved(String(id));
  const isFavorited = (id: number | string) =>
    interactionStore.isFavorited(String(id));

  const handleToggleLike = (event: MouseEvent, item: LandscapeItem) => {
    event.stopPropagation();
    emit('toggle-like', item);
  };

  const handleToggleLove = (event: MouseEvent, item: LandscapeItem) => {
    event.stopPropagation();
    emit('toggle-love', item);
  };

  const handleToggleFavorite = (event: MouseEvent, item: LandscapeItem) => {
    event.stopPropagation();
    emit('toggle-favorite', item);
  };

  const onImageLoad = (event: Event) => {
    const img = event.target as HTMLImageElement;
    img.classList.add('loaded');
  };

  const BATCH_SIZE = 24;
  const visibleCount = ref(BATCH_SIZE);
  const loadMoreRef = ref<HTMLElement | null>(null);
  let loadMoreObserver: IntersectionObserver | null = null;

  const visibleItems = computed(() => props.items.slice(0, visibleCount.value));

  onMounted(() => {
    loadMoreObserver = new IntersectionObserver(
      (entries) => {
        if (
          entries[0]?.isIntersecting &&
          visibleCount.value < props.items.length
        ) {
          visibleCount.value = Math.min(
            visibleCount.value + BATCH_SIZE,
            props.items.length,
          );
        }
      },
      { rootMargin: '200px' },
    );
  });

  watch(loadMoreRef, (el) => {
    if (!loadMoreObserver) return;
    loadMoreObserver.disconnect();
    if (el) loadMoreObserver.observe(el);
  });

  watch(
    () => props.items,
    () => {
      visibleCount.value = BATCH_SIZE;
    },
  );

  onUnmounted(() => {
    loadMoreObserver?.disconnect();
  });
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
