<template>
  <div class="video-card" :style="{ '--delay': delay }">
    <!-- ===== 顶部：尼龙织带 + 黄铜日字扣 ===== -->
    <div class="strap">
      <span class="strap-stripe"></span>
      <span class="strap-stitch"></span>
      <div class="buckle">
        <span class="b-bar"></span>
      </div>
    </div>

    <!-- ===== 卡体：牛皮纸旅行硬卡 ===== -->
    <div class="board">
      <div class="board-grain"></div>
      <span class="corner c-tl"></span>
      <span class="corner c-tr"></span>
      <span class="corner c-bl"></span>
      <span class="corner c-br"></span>

      <!-- 头部：片名 + 地点/作者 + 播放量黄铜铭牌 -->
      <div class="head">
        <div class="head-main">
          <h3 class="title">{{ item.title }}</h3>
          <div class="meta-line">
            <span class="loc-badge">{{ item.location }}</span>
            <span class="byline">@{{ item.author }}</span>
          </div>
        </div>
        <button
          v-if="removable"
          type="button"
          class="video-delete"
          aria-label="删除这个上传作品"
          @click.stop="emit('remove')"
        >
          <TrashIcon :stroke-width="2.6" />
          <span>删除</span>
        </button>
        <div class="views-plate">
          <span class="vp-val">{{ formatCount(getCounts().views) }}</span>
          <span class="vp-label">播放</span>
        </div>
      </div>

      <!-- 黄铜取景窗 -->
      <div class="viewer">
        <div class="frame">
          <div class="screen">
            <LandscapeImage
              :src="item.thumbnail"
              :alt="item.title"
              loading="lazy"
            />
            <!-- 暗角 -->
            <div class="win-vignette"></div>
            <!-- 黄铜播放钮 -->
            <button
              class="play-btn"
              :class="{ 'just-clapped': isLiked }"
              aria-label="播放"
              @click.stop
            >
              <PlayIcon />
            </button>
            <!-- 播放进度条 -->
            <div class="playback-bar">
              <div class="pb-fill"></div>
            </div>
          </div>
          <span class="screws"></span>
        </div>
      </div>

      <!-- 标签：行李托运纸牌（圆头 + 色条 + 系绳） -->
      <div class="tag-row">
        <span class="luggage t-category">
          <i class="string"></i>
          <i class="strip"></i>
          {{ item.category }}
        </span>
        <span v-if="item.tag2" class="luggage t-tag2">
          <i class="string"></i>
          <i class="strip"></i>
          {{ item.tag2 }}
        </span>
        <span v-if="item.tag3" class="luggage t-tag3">
          <i class="string"></i>
          <i class="strip"></i>
          {{ item.tag3 }}
        </span>
      </div>

      <!-- 装备挂牌：按钮 + 数据一体，挂在织带横杆上 -->
      <div class="badge-row">
        <div class="rail"></div>
        <button
          class="tag-badge like"
          :class="{ active: isLiked }"
          @click.stop="toggleLike"
        >
          <ThumbUpIcon :filled="isLiked" :stroke-width="2" />
          <span class="tb-label">点赞</span>
          <span class="tb-val">{{ formatCount(getCounts().likes) }}</span>
        </button>
        <button
          class="tag-badge love"
          :class="{ active: isLoved }"
          @click.stop="toggleLove"
        >
          <HeartIcon :filled="isLoved" :stroke-width="2" />
          <span class="tb-label">喜爱</span>
          <span class="tb-val">{{ formatCount(getCounts().loves) }}</span>
        </button>
        <button
          class="tag-badge collect"
          :class="{ active: isCollected }"
          @click.stop="toggleCollect"
        >
          <BookmarkIcon :filled="isCollected" :stroke-width="2" />
          <span class="tb-label">收藏</span>
          <span class="tb-val">
            {{ formatCount(getCounts().favorites) }}
          </span>
        </button>
        <button
          class="tag-badge share"
          :class="{ active: isShared }"
          @click.stop="toggleShare"
        >
          <ShareIcon :stroke-width="2" />
          <span class="tb-label">分享</span>
          <span class="tb-val">{{ formatCount(getCounts().shares) }}</span>
        </button>
        <span v-if="item.comments" class="tag-badge comments static">
          <CommentIcon />
          <span class="tb-label">评论</span>
          <span class="tb-val">{{ formatCount(item.comments) }}</span>
        </span>
        <span class="cta-wrap">
          <span class="play-cta">
            <span class="pc-text">播放影片</span>
            <ArrowRightIcon />
          </span>
        </span>
      </div>
    </div>

    <ShareMenu v-model:visible="showShareMenu" :work="shareWork" />
  </div>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue';
  import { showMessage } from '@/utils/landscape';
  import type { VideoItem } from '@/typesOfPages/landscape';
  import { useFormatNumber } from '@/composables/landscape';
  import { useInteractionStore } from '@/stores/landscape';
  import PlayIcon from '@/pages/Landscape/icons/common/PlayIcon.vue';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import CommentIcon from '@/pages/Landscape/icons/common/MessageBubbleIcon.vue';
  import ShareIcon from '@/pages/Landscape/icons/common/ShareIcon.vue';
  import TrashIcon from '@/pages/Landscape/icons/common/TrashIcon.vue';
  import ShareMenu from '../../../common/ShareMenu/index.vue';
  import ArrowRightIcon from '@/pages/Landscape/icons/common/ArrowRightIcon.vue';

  const props = defineProps<{
    item: VideoItem;
    delay?: string;
    removable?: boolean;
  }>();

  const emit = defineEmits<{
    remove: [];
  }>();

  const { formatCount } = useFormatNumber();
  const interactionStore = useInteractionStore();

  const isLiked = computed(() => interactionStore.isLiked(props.item.id));
  const isShared = ref(false);
  const showShareMenu = ref(false);
  const shareWork = computed(() => ({
    type: 'video' as const,
    title: props.item.title,
    description: props.item.description,
    cover: props.item.thumbnail || props.item.image,
    author: props.item.author,

    location: props.item.location,
    category: props.item.category,
    duration: props.item.duration,
    resolution: props.item.resolution,
  }));
  const isCollected = computed(() =>
    interactionStore.isFavorited(props.item.id),
  );
  const isLoved = computed(() => interactionStore.isLoved(props.item.id));

  const getCounts = () => interactionStore.getCount(props.item.id);

  /** 互动记录带上完整元数据（标签 / 日期 / 分辨率等），收藏、喜爱页可直接还原展示 */
  const buildInteractionItem = () => {
    const counts = getCounts();
    return {
      id: props.item.id,
      type: 'video' as const,
      title: props.item.title,
      image: props.item.thumbnail || props.item.image || '',
      location: props.item.location,
      category: props.item.category,
      timestamp: Date.now(),
      likes: counts.likes,
      views: counts.views,
      loves: counts.loves,
      favorites: counts.favorites,
      shares: counts.shares,
      author: props.item.author,
      authorId: props.item.authorId,
      authorAvatar: props.item.authorAvatar,
      tags: [...(props.item.tags || [])],
      tag2: props.item.tag2,
      tag3: props.item.tag3,
      resolution: props.item.resolution,
      description: props.item.description,
      summary: props.item.description,
    };
  };

  const toggleLike = () => {
    const isAdded = interactionStore.toggleLike(buildInteractionItem());
    if (isAdded) {
      showMessage.like.success(props.item.title);
    } else {
      showMessage.like.cancel();
    }
  };

  const toggleLove = () => {
    const isAdded = interactionStore.toggleLove(buildInteractionItem());
    if (isAdded) {
      showMessage.love.success(props.item.title, 'video');
    } else {
      showMessage.love.cancel(props.item.title, 'video');
    }
  };

  const toggleShare = () => {
    isShared.value = true;
    showShareMenu.value = true;
  };

  const toggleCollect = () => {
    const isAdded = interactionStore.toggleFavorite(buildInteractionItem());
    if (isAdded) {
      showMessage.favorite.success(props.item.title, 'video');
    } else {
      showMessage.favorite.cancel(props.item.title, 'video');
    }
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
