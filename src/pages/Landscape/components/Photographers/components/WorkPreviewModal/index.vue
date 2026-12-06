<template>
  <Teleport to="body">
    <div v-if="previewWork" class="work-preview-modal" @click="$emit('close')">
      <div class="lightbox-frame">
        <div class="modal-content" @click.stop>
          <button class="close-btn" @click="$emit('close')">
            <CloseIcon />
          </button>

          <div class="image-viewport">
            <LandscapeImage
              v-if="isImageType"
              loading="lazy"
              :src="previewWork.cover || previewWork.image"
              alt="作品预览"
            />
            <div
              v-else-if="workType === 'video' || workType === 'timelapse'"
              class="video-viewport"
            >
              <LandscapeImage
                loading="lazy"
                :src="previewWork.cover || previewWork.image"
                alt="作品预览"
              />
              <div class="video-play-overlay">
                <div class="play-btn-ring"></div>
                <PlayIcon :style="{ width: '48px', height: '48px' }" />
              </div>
              <div v-if="workType === 'timelapse'" class="timelapse-badge">
                <ClockIcon :style="{ width: '14px', height: '14px' }" />
                <span>延时摄影</span>
              </div>
              <div v-if="previewWork.duration" class="duration-badge">
                {{ previewWork.duration }}
              </div>
            </div>
            <div v-else-if="workType === 'aerial'" class="aerial-viewport">
              <LandscapeImage
                loading="lazy"
                :src="previewWork.cover || previewWork.image"
                alt="作品预览"
              />
              <div class="aerial-badge">
                <AerialIcon :style="{ width: '16px', height: '16px' }" />
                <span>航拍视角</span>
              </div>
            </div>
            <div v-else>
              <LandscapeImage
                loading="lazy"
                :src="previewWork.cover || previewWork.image"
                alt="作品预览"
              />
            </div>
          </div>

          <div class="info-bar">
            <div class="info-left">
              <h3 v-if="previewWork.title" class="work-title">
                {{ previewWork.title }}
              </h3>
              <div v-if="previewWork.author" class="work-author-row">
                <UserIcon :stroke-width="1.5" />
                <span class="author-name">{{ previewWork.author }}</span>
              </div>
            </div>

            <div class="info-center">
              <button
                :class="['action-btn', 'like', { active: isLiked }]"
                @click="handleToggleLike"
              >
                <ThumbUpIcon />
                <span class="btn-count">
                  {{ formatNumber(getCount().likes) }}
                </span>
              </button>
              <button
                :class="['action-btn', 'love', { active: isLoved }]"
                @click="handleToggleLove"
              >
                <HeartIcon />
                <span class="btn-count">
                  {{ formatNumber(getCount().loves) }}
                </span>
              </button>
              <button
                :class="['action-btn', 'bookmark', { active: isFavorited }]"
                @click="handleToggleFavorite"
              >
                <BookmarkIcon />
                <span class="btn-count">
                  {{ formatNumber(getCount().favorites) }}
                </span>
              </button>
              <button class="action-btn share" @click="handleShare">
                <ShareIcon />
                <span class="btn-count">
                  {{ formatNumber(getCount().shares) }}
                </span>
              </button>
              <button class="action-btn download" @click="handleDownload">
                <DownloadIcon />
              </button>
            </div>

            <div class="info-right">
              <div class="tech-badge">
                <span class="tech-label">格式</span>
                <span class="tech-value">{{ workTypeConfig.format }}</span>
              </div>
              <div class="tech-badge">
                <span class="tech-label">类型</span>
                <span class="tech-value">{{ workTypeConfig.name }}</span>
              </div>
            </div>
          </div>

          <div class="viewport-footer">
            <span class="footer-label">{{ workTypeConfig.format }}</span>
            <span class="footer-dot"></span>
            <span class="footer-label">{{ workTypeConfig.name }}</span>
            <span class="footer-dot"></span>
            <span class="footer-label">ISO 100</span>
          </div>
        </div>
      </div>
    </div>

    <ShareMenu v-model:visible="showShareMenu" :work="shareWork" />
  </Teleport>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { workTypeConfigs } from '@/constants/landscape';
  import { showMessage, createSimpleInteractionItem } from '@/utils/landscape';
  import {
    useInteractionStore,
    type InteractionItem,
  } from '@/stores/landscape';
  import { formatNumber } from '@/utils/landscape/format';
  import CloseIcon from '@/pages/Landscape/icons/common/CloseIcon.vue';
  import PlayIcon from '@/pages/Landscape/icons/common/PlayIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';
  import AerialIcon from '@/pages/Landscape/icons/common/AerialIcon.vue';
  import UserIcon from '@/pages/Landscape/icons/common/UserIcon.vue';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import ShareIcon from '@/pages/Landscape/icons/common/ShareIcon.vue';
  import ShareMenu from '../../../common/ShareMenu/index.vue';
  import LandscapeImage from '../../../common/LandscapeImage/index.vue';
  import DownloadIcon from '@/pages/Landscape/icons/common/DownloadIcon.vue';

  interface PreviewWork {
    id?: string;
    globalWorkId?: string;
    image?: string;
    cover?: string;
    type?: string;
    duration?: string;
    title?: string;
    author?: string;
    authorId?: string;
    authorAvatar?: string;
    location?: string;
    category?: string;
  }

  const props = defineProps<{
    previewWork: PreviewWork | null;
  }>();

  defineEmits<{
    close: [];
  }>();

  const interactionStore = useInteractionStore();

  const workType = computed(() => props.previewWork?.type || 'photo');
  const workTypeConfig = computed(() => {
    return workTypeConfigs[workType.value] || workTypeConfigs.photo;
  });
  const isImageType = computed(() =>
    ['photo', 'panorama', 'hdr', 'startrail', 'longexp'].includes(
      workType.value,
    ),
  );

  const workId = computed(() => {
    const pw = props.previewWork;
    if (!pw) return 'work-unknown';
    return pw.globalWorkId || pw.id || `work-${pw.authorId || 'unknown'}`;
  });
  const workTitle = computed(() => props.previewWork?.title || '精选作品');

  const getCount = () => interactionStore.getCount(workId.value);
  const isLiked = computed(() => interactionStore.isLiked(workId.value));
  const isLoved = computed(() => interactionStore.isLoved(workId.value));
  const isFavorited = computed(() =>
    interactionStore.isFavorited(workId.value),
  );

  const handleToggleLike = () => {
    const item = createSimpleInteractionItem(
      workId.value,
      'image',
      workTitle.value,
      {
        image: props.previewWork?.cover || props.previewWork?.image || '',
        location: props.previewWork?.location || '',
        category: props.previewWork?.category || '',
        author: props.previewWork?.author,
        authorId: props.previewWork?.authorId,
        authorAvatar: props.previewWork?.authorAvatar,
      },
    );
    const liked = interactionStore.toggleLike(item);
    if (liked) {
      showMessage.like.success(workTitle.value);
    } else {
      showMessage.like.cancel();
    }
  };

  const handleToggleLove = () => {
    const item: InteractionItem = {
      id: workId.value,
      type: 'image',
      title: workTitle.value,
      image: props.previewWork?.cover || props.previewWork?.image || '',
      location: props.previewWork?.location || '',
      category: props.previewWork?.category || '',
      timestamp: Date.now(),
      author: props.previewWork?.author,
      authorId: props.previewWork?.authorId,
      authorAvatar: props.previewWork?.authorAvatar,
    };
    const loved = interactionStore.toggleLove(item);
    if (loved) {
      showMessage.love.success(workTitle.value, 'image');
    } else {
      showMessage.love.cancel(workTitle.value, 'image');
    }
  };

  const handleToggleFavorite = () => {
    const item: InteractionItem = {
      id: workId.value,
      type: 'image',
      title: workTitle.value,
      image: props.previewWork?.cover || props.previewWork?.image || '',
      location: props.previewWork?.location || '',
      category: props.previewWork?.category || '',
      timestamp: Date.now(),
      author: props.previewWork?.author,
      authorId: props.previewWork?.authorId,
      authorAvatar: props.previewWork?.authorAvatar,
    };
    const favorited = interactionStore.toggleFavorite(item);
    if (favorited) {
      showMessage.favorite.success(workTitle.value, 'image');
    } else {
      showMessage.favorite.cancel(workTitle.value, 'image');
    }
  };

  const showShareMenu = ref(false);
  const shareWork = computed(() => {
    const w = props.previewWork;
    if (!w) return {};
    const type =
      w.type === 'video' || w.type === 'timelapse'
        ? ('video' as const)
        : ('image' as const);
    return {
      type,
      title: w.title,
      cover: w.cover || w.image,
      author: w.author,
      location: w.location,
      category: w.category,
      duration: w.duration,
    };
  });

  const handleShare = () => {
    showShareMenu.value = true;
  };

  const handleDownload = () => {
    showMessage.download.success(workTitle.value);
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
