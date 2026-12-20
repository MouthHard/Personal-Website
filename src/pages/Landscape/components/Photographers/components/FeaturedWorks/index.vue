<template>
  <section id="photographer-featured-works" class="featured-works-section">
    <div class="section-header">
      <div class="header-polaroid">
        <span class="polaroid-tack" aria-hidden="true"></span>
        <div class="polaroid-frame">
          <div class="polaroid-inner">
            <h2 class="section-title">
              <span class="title-icon">
                <ApertureIcon />
              </span>
              精选作品
            </h2>
            <p class="section-desc">来自优秀摄影师的代表作品</p>
          </div>
        </div>
        <div class="polaroid-caption">
          <span class="caption-date">Curated with love</span>
          <span class="caption-scribble" aria-hidden="true">♥</span>
        </div>
      </div>
    </div>

    <div v-if="featuredWorks.length > 0" class="cork-board">
      <!-- 软木墙四角图钉 -->
      <span class="board-pin tl" aria-hidden="true"></span>
      <span class="board-pin tr" aria-hidden="true"></span>
      <span class="board-pin bl" aria-hidden="true"></span>
      <span class="board-pin br" aria-hidden="true"></span>

      <!-- 批次指示木牌 -->
      <div class="batch-plate" aria-live="polite">
        <span class="plate-label">BATCH</span>
        <span class="plate-num">
          {{ String(currentBatch + 1).padStart(2, '0') }} /
          {{ String(totalBatches).padStart(2, '0') }}
        </span>
      </div>

      <div class="board-body">
        <button
          class="pushpin-nav left"
          aria-label="上一批作品"
          @click="prevBatch"
        >
          <span class="pin-head"></span>
          <span class="pin-needle"></span>
          <span class="pin-arrow">
            <ChevronLeftIcon :stroke-width="3" />
          </span>
        </button>

        <!-- key 绑定批次号，切换时整批重挂载以重播「钉照片」动画 -->
        <div :key="currentBatch" class="works-grid">
          <div
            v-for="(work, index) in visibleWorks"
            :key="work.id || `work-${currentBatch}-${index}`"
            class="work-item"
            :style="{
              '--index': index,
              '--tilt': `${[-2.5, 1.8, -1.2, 2.2, -1.8][index % 5]}deg`,
            }"
            @click="$emit('preview', work)"
          >
            <!-- 视频：老式电影胶片卡片 -->
            <div v-if="work.type === 'video'" class="filmstrip">
              <span class="film-pin" aria-hidden="true"></span>

              <div class="film-body">
                <!-- 上齿孔带 -->
                <div class="film-perf film-perf-top" aria-hidden="true"></div>

                <div class="film-frames">
                  <div class="film-frame film-frame-main">
                    <LandscapeImage
                      loading="lazy"
                      :src="work.image"
                      :alt="work.title"
                    />
                    <span class="film-scratch" aria-hidden="true"></span>
                    <span class="film-play" aria-hidden="true"></span>
                    <span class="film-duration">
                      {{ work.duration || '00:00' }}
                    </span>
                  </div>
                  <div class="film-frame film-frame-sub" aria-hidden="true">
                    <LandscapeImage loading="lazy" :src="work.image" alt="" />
                  </div>
                  <div class="film-frame film-frame-sub" aria-hidden="true">
                    <LandscapeImage loading="lazy" :src="work.image" alt="" />
                  </div>
                </div>

                <!-- 下齿孔带 + 边缘印刷字 -->
                <div
                  class="film-perf film-perf-bottom"
                  aria-hidden="true"
                ></div>
                <div class="film-edge-print" aria-hidden="true">
                  <span>KODAK 400TX</span>
                  <span>SAFETY FILM</span>
                  <span>{{ String(currentBatch + 1).padStart(2, '0') }}A</span>
                </div>
              </div>

              <div class="film-caption">
                <span class="film-title">{{ work.title }}</span>
                <span class="film-reel">▶ {{ work.location || 'MOTION' }}</span>
              </div>
            </div>

            <!-- 照片：拍立得卡片 -->
            <div v-else class="polaroid">
              <span class="polaroid-pin" aria-hidden="true"></span>

              <div class="polaroid-photo">
                <LandscapeImage
                  loading="lazy"
                  :src="work.image"
                  :alt="work.title"
                />

                <div class="work-overlay">
                  <div class="work-info">
                    <h3 class="work-title">{{ work.title }}</h3>
                    <p class="work-author">{{ work.author }}</p>
                  </div>
                </div>
              </div>

              <div class="polaroid-caption">
                <span class="caption-date">
                  {{ work.location || 'ON THE ROAD' }}
                </span>
                <span class="caption-scribble">&hearts;</span>
              </div>
            </div>
          </div>
        </div>

        <button
          class="pushpin-nav right"
          aria-label="下一批作品"
          @click="nextBatch"
        >
          <span class="pin-head"></span>
          <span class="pin-needle"></span>
          <span class="pin-arrow">
            <ChevronRightIcon :stroke-width="3" />
          </span>
        </button>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-icon">
        <ImageEmptyIcon />
      </div>
      <p class="empty-text">暂无精选作品</p>
      <span class="empty-hint">优秀作品即将呈现</span>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue';

  import { useLandscapeDataStore } from '@/stores/landscape';
  import { useInteractionStore } from '@/stores/landscape';
  import ApertureIcon from '@/pages/Landscape/icons/components/photographers/FeaturedWorks/ApertureIcon.vue';
  import ChevronLeftIcon from '@/pages/Landscape/icons/common/ChevronLeftIcon.vue';
  import ChevronRightIcon from '@/pages/Landscape/icons/common/ChevronRightIcon.vue';
  import ImageEmptyIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import LandscapeImage from '../../../common/LandscapeImage/index.vue';

  defineEmits<{
    preview: [work: any];
  }>();

  interface FeaturedWork {
    id: string;
    image: string;
    videoUrl?: string;
    title: string;
    author: string;
    authorId?: string;
    authorAvatar?: string;
    location: string;
    category: string;
    type: string;
    duration: string;
    likes: number;
    views: number;
    loves: number;
    favorites: number;
    shares: number;
  }

  const interactionStore = useInteractionStore();
  const dataStore = useLandscapeDataStore();

  const featuredWorks = computed<FeaturedWork[]>(() => {
    // 图片 → 拍立得照片卡片
    const photos: FeaturedWork[] = dataStore
      .getAllImages()
      .slice(0, 20)
      .map((img) => {
        const photographer = dataStore.getPhotographer(img.authorId);
        return {
          id: img.id,
          image: img.thumbnail || img.url,
          title: img.title,
          author: photographer?.name || img.author || '未知摄影师',
          authorId: img.authorId,
          authorAvatar: photographer?.avatar,
          location: img.location,
          category: img.category,
          type: 'image',
          duration: '',
          likes: img.likes,
          views: img.views,
          loves: img.loves,
          favorites: img.favorites || 0,
          shares: img.shares,
        };
      });

    // 视频 → 电影胶片卡片（poster 作封面）
    const videos: FeaturedWork[] = dataStore
      .getAllVideos()
      .slice(0, 8)
      .map((vid) => {
        const photographer = dataStore.getPhotographer(vid.authorId || '');
        return {
          id: vid.id,
          image: vid.poster,
          videoUrl: vid.url,
          title: vid.title,
          author: photographer?.name || vid.author || '未知摄影师',
          authorId: vid.authorId,
          authorAvatar: photographer?.avatar || vid.authorAvatar,
          location: vid.location,
          category: vid.category,
          type: 'video',
          duration: vid.duration,
          likes: vid.likes,
          views: vid.views,
          loves: vid.loves,
          favorites: vid.bookmarks || 0,
          shares: vid.shares,
        };
      });

    // 交错合流：每 3 张图片插入 1 个视频，让每批都能看到视频卡片
    const merged: FeaturedWork[] = [];
    let vi = 0;
    photos.forEach((photo, idx) => {
      merged.push(photo);
      if ((idx + 1) % 3 === 0 && vi < videos.length) {
        merged.push(videos[vi++]);
      }
    });
    while (vi < videos.length) merged.push(videos[vi++]);
    return merged;
  });

  // 分批展示：每批固定 4 张，循环切换
  const BATCH_SIZE = 4;
  const currentBatch = ref(0);
  const totalBatches = computed(() =>
    Math.max(1, Math.ceil(featuredWorks.value.length / BATCH_SIZE)),
  );
  const visibleWorks = computed(() =>
    featuredWorks.value.slice(
      currentBatch.value * BATCH_SIZE,
      (currentBatch.value + 1) * BATCH_SIZE,
    ),
  );

  const prevBatch = () => {
    currentBatch.value =
      (currentBatch.value - 1 + totalBatches.value) % totalBatches.value;
  };
  const nextBatch = () => {
    currentBatch.value = (currentBatch.value + 1) % totalBatches.value;
  };

  // 数据异步到达：作品列表就绪后再登记互动基数，避免挂载时为空
  watch(
    () => featuredWorks.value.length,
    () => {
      if (featuredWorks.value.length === 0) return;
      interactionStore.registerBatch(
        featuredWorks.value.map((work) => ({
          id: work.id,
          counts: {
            likes: work.likes || 0,
            loves: work.loves || 0,
            favorites: work.favorites || 0,
            views: work.views || 0,
            shares: work.shares || 0,
          },
        })),
      );
    },
    { immediate: true },
  );
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
