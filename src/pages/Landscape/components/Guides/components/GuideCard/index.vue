<template>
  <article
    class="guide-card"
    @mousemove="handleCardMouseMove"
    @mouseleave="handleCardMouseLeave"
  >
    <span class="map-frame" aria-hidden="true"></span>
    <span class="sun-wash" aria-hidden="true"></span>

    <!-- 顶部图例标签 -->
    <div class="card-tags top-tags">
      <span v-if="guide.travelMode" class="tag mode">
        {{ guide.travelMode }}
      </span>
      <span v-if="guide.sceneryTheme" class="tag theme">
        {{ guide.sceneryTheme }}
      </span>
      <span class="tag season">{{ seasonLabel }}</span>
    </div>

    <div class="card-image" @click="$emit('click', guide)">
      <!-- 航拍相片：四角图钉钉在地图上 -->
      <div class="photo-print">
        <div class="photo-window">
          <LandscapeImage
            :src="guide.cover"
            :alt="guide.title"
            loading="lazy"
          />
          <div class="image-overlay"></div>

          <!-- 勘察章式状态标签 -->
          <div class="card-badges">
            <span v-if="guide.isFeatured" class="badge featured">
              <StarIcon />
              精选
            </span>
            <span v-if="guide.isNew" class="badge new">
              <CircleIcon />
              新
            </span>
            <span v-if="guide.isHot" class="badge hot">
              <StarIcon />
              热
            </span>
          </div>

          <!-- 季节勘察章 -->
          <div class="survey-stamp" aria-hidden="true">
            <span>{{ seasonLabel }}</span>
            <span>FIELD</span>
          </div>

          <!-- 行进时间 + 地点：并排放在照片底部 -->
          <div class="photo-meta">
            <div class="card-duration">
              <ClockIcon />
              <span>{{ guide.duration }}</span>
            </div>
            <div class="card-location">
              <LocationIcon />
              <span>{{ guide.location }}</span>
            </div>
          </div>
        </div>

        <span class="pin pin-tl" aria-hidden="true"></span>
        <span class="pin pin-tr" aria-hidden="true"></span>
        <span class="pin pin-bl" aria-hidden="true"></span>
        <span class="pin pin-br" aria-hidden="true"></span>

        <!-- 罗盘：放在相片角落，指针跟随鼠标 -->
        <div ref="compassRef" class="compass" aria-hidden="true">
          <span class="compass-letter n">N</span>
          <span class="compass-letter e">E</span>
          <span class="compass-letter s">S</span>
          <span class="compass-letter w">W</span>
          <span class="compass-needle"></span>
          <span class="compass-hub"></span>
        </div>
      </div>
    </div>

    <div class="card-content">
      <h3 class="card-title">
        <button
          type="button"
          class="card-title-btn"
          @click="$emit('click', guide)"
        >
          {{ guide.title }}
        </button>
      </h3>

      <p class="card-excerpt">{{ guide.excerpt }}</p>

      <div class="card-footer">
        <div class="author-info">
          <LandscapeImage
            loading="lazy"
            :src="guide.authorAvatar"
            :alt="guide.author"
            variant="avatar"
          />
          <span class="author-name">{{ guide.author }}</span>
        </div>
        <span v-if="guide.publishDate" class="publish-date">
          {{ guide.publishDate }}
        </span>
      </div>

      <!-- 图例栏：数据 -->
      <div class="card-stats-row">
        <div class="stat-item">
          <EyeIcon />
          <span>{{ formatNumber(counts.views) }}</span>
        </div>
        <button
          class="stat-item interactive"
          type="button"
          :class="{ active: isLiked }"
          @click.stop="toggleLike"
        >
          <ThumbUpIcon :filled="isLiked" />
          <span>{{ formatNumber(counts.likes) }}</span>
        </button>
        <button
          class="stat-item interactive"
          type="button"
          :class="{ active: isLoved }"
          @click.stop="toggleLove"
        >
          <HeartIcon :filled="isLoved" />
          <span>{{ formatNumber(counts.loves) }}</span>
        </button>
        <button
          class="stat-item interactive"
          type="button"
          :class="{ active: isFavorited }"
          @click.stop="toggleBookmark"
        >
          <BookmarkIcon :filled="isFavorited" />
          <span>{{ formatNumber(counts.favorites) }}</span>
        </button>
        <button
          class="stat-item interactive"
          type="button"
          @click.stop="handleShare"
        >
          <ShareIcon />
          <span>{{ formatNumber(counts.shares) }}</span>
        </button>
      </div>
    </div>
  </article>

  <ShareMenu v-model:visible="showShareMenu" :work="shareWork" />
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue';
  import { seasonMap } from '@/constants/landscape';
  import { useInteractionStore } from '@/stores/landscape';
  import { formatNumber } from '@/utils/landscape/format';
  import { showMessage, createSimpleInteractionItem } from '@/utils/landscape';
  import ShareMenu from '../../../common/ShareMenu/index.vue';
  import LandscapeImage from '../../../common/LandscapeImage/index.vue';
  import StarIcon from '@/pages/Landscape/icons/common/StarIcon.vue';
  import CircleIcon from '@/pages/Landscape/icons/components/guides/GuideCard/CircleIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';
  import LocationIcon from '@/pages/Landscape/icons/common/LocationIcon.vue';
  import EyeIcon from '@/pages/Landscape/icons/common/EyeIcon.vue';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import ShareIcon from '@/pages/Landscape/icons/common/ShareIcon.vue';
  import type { GlobalGuide } from '@/typesOfPages/landscape/data';

  interface Props {
    guide: GlobalGuide;
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    (e: 'click', guide: GlobalGuide): void;
  }>();

  const showShareMenu = ref(false);
  const shareWork = computed(() => ({
    type: 'guide' as const,
    title: props.guide.title,
    description: props.guide.excerpt,
    cover: props.guide.cover,
    author: props.guide.author,
    date: props.guide.date || props.guide.publishDate,
    location: props.guide.location,
    category: props.guide.typeName || props.guide.category,
    rating: props.guide.rating,
    readTime: props.guide.readTime,
  }));

  const handleShare = () => {
    showShareMenu.value = true;
  };

  const interactionStore = useInteractionStore();
  const counts = computed(() => interactionStore.getCount(props.guide.id));

  const seasonLabel = computed(() => {
    const season = props.guide.season || 'spring';
    return seasonMap[season] || season;
  });

  const isLiked = computed(() => interactionStore.isLiked(props.guide.id));
  const isLoved = computed(() => interactionStore.isLoved(props.guide.id));
  const isFavorited = computed(() =>
    interactionStore.isFavorited(props.guide.id),
  );

  const toggleLike = () => {
    const item = createSimpleInteractionItem(
      props.guide.id,
      'guide',
      props.guide.title,
      {
        image: props.guide.cover,
        location: props.guide.location,
      },
    );
    const isLiked = interactionStore.toggleLike(item);
    if (isLiked) {
      showMessage.like.success(props.guide.title);
    } else {
      showMessage.like.cancel();
    }
  };

  const toggleLove = () => {
    const item = createSimpleInteractionItem(
      props.guide.id,
      'guide',
      props.guide.title,
      {
        image: props.guide.cover,
        location: props.guide.location,
        author: props.guide.author,
        authorId: props.guide.authorId,
        authorAvatar: props.guide.authorAvatar,
      },
    );
    const isLoved = interactionStore.toggleLove(item);
    if (isLoved) {
      showMessage.love.success(props.guide.title, 'guide');
    } else {
      showMessage.love.cancel(props.guide.title, 'guide');
    }
  };

  const toggleBookmark = () => {
    const item = createSimpleInteractionItem(
      props.guide.id,
      'guide',
      props.guide.title,
      {
        image: props.guide.cover,
        location: props.guide.location,
        author: props.guide.author,
        authorId: props.guide.authorId,
        authorAvatar: props.guide.authorAvatar,
      },
    );
    const isFavorited = interactionStore.toggleFavorite(item);
    if (isFavorited) {
      showMessage.favorite.success(props.guide.title, 'guide');
    } else {
      showMessage.favorite.cancel(props.guide.title, 'guide');
    }
  };

  /** 罗盘元素：用于计算指针朝向 */
  const compassRef = ref<HTMLElement | null>(null);

  /** 纸面倾斜、反光位置，以及罗盘指针朝向 */
  const handleCardMouseMove = (event: MouseEvent) => {
    const card = event.currentTarget as HTMLElement;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    card.style.setProperty('--tilt-y', `${(x - 0.5) * 6}deg`);
    card.style.setProperty('--tilt-x', `${(0.5 - y) * 5}deg`);
    card.style.setProperty('--glow-x', `${x * 100}%`);
    card.style.setProperty('--glow-y', `${y * 100}%`);

    const compass = compassRef.value;
    if (compass) {
      const cr = compass.getBoundingClientRect();
      const cx = cr.left + cr.width / 2;
      const cy = cr.top + cr.height / 2;
      const deg =
        (Math.atan2(event.clientY - cy, event.clientX - cx) * 180) / Math.PI +
        90;
      card.style.setProperty('--needle-angle', `${deg}deg`);
    }
  };

  const handleCardMouseLeave = (event: MouseEvent) => {
    const card = event.currentTarget as HTMLElement;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
    card.style.setProperty('--needle-angle', '0deg');
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
