<template>
  <div class="guide-card" :style="{ '--delay': delay }">
    <!-- ===== 旅行攻略：国家公园步道木牌 ===== -->
    <div class="trail-board" @click="openModal">
      <!-- 风化木板肌理 -->
      <div class="skin"></div>

      <!-- 顶部雕字横匾 -->
      <div class="head-plank">旅行攻略 · 步道指引</div>

      <!-- 档案照片：相纸角贴 -->
      <div class="pasted-photo">
        <LandscapeImage
          v-if="item.thumbnail"
          :src="item.thumbnail"
          alt=""
          class="photo-img"
          loading="lazy"
        />
        <i class="p-corner c-tl"></i>
        <i class="p-corner c-tr"></i>
        <i class="p-corner c-bl"></i>
        <i class="p-corner c-br"></i>
      </div>

      <!-- 右列：悬挂木牌(地点) + 标题匾 + 铜章 + 介绍纸签 -->
      <div class="side-column">
        <span class="postage-stamp">
          <span class="stamp-frame">{{ item.location || '未知目的地' }}</span>
          <i class="chain ch-a" aria-hidden="true"></i>
          <i class="chain ch-b" aria-hidden="true"></i>
        </span>
        <div class="title-plate">
          <i class="chain ch-a" aria-hidden="true"></i>
          <i class="chain ch-b" aria-hidden="true"></i>
          <h3 class="guide-title">{{ item.title }}</h3>
        </div>
        <span v-if="item.isEditorPick" class="foil-badge">
          <StarIcon />
        </span>
        <p v-if="item.summary" class="note-slip">{{ item.summary }}</p>
      </div>

      <!-- 铁钉：木牌四角固定钉 -->
      <i class="wood-screw ws-tl" aria-hidden="true"></i>
      <i class="wood-screw ws-tr" aria-hidden="true"></i>
      <i class="wood-screw ws-bl" aria-hidden="true"></i>
      <i class="wood-screw ws-br" aria-hidden="true"></i>

      <!-- 底部工具织带：作者 + 互动挂牌 -->
      <div class="tool-strap" @click.stop>
        <div class="author-chip">
          <div class="author-avatar">
            <LandscapeImage
              v-if="item.authorAvatar"
              :src="item.authorAvatar"
              :alt="item.author"
              class="avatar-img"
              loading="lazy"
              variant="avatar"
            />
            <UserIcon v-else />
          </div>
          <div class="author-info">
            <span class="author-name">
              {{ item.author || '未知作者' }}
            </span>
            <span class="author-date">{{ item.date || '最近更新' }}</span>
          </div>
        </div>

        <div class="strap-actions">
          <button
            class="strap-btn like-btn"
            :class="{ active: isLiked }"
            title="点赞"
            @click.stop="toggleLike"
          >
            <span class="gauge">
              <span class="face">
                <ThumbUpIcon :filled="isLiked" :stroke-width="2.4" />
                <span class="num">{{ formatNumber(getCounts().likes) }}</span>
              </span>
            </span>
          </button>

          <button
            class="strap-btn love-btn"
            :class="{ active: isLoved }"
            title="喜爱"
            @click.stop="toggleLove"
          >
            <span class="gauge">
              <span class="face">
                <HeartIcon :filled="isLoved" :stroke-width="2.4" />
                <span class="num">{{ formatNumber(getCounts().loves) }}</span>
              </span>
            </span>
          </button>

          <button
            class="strap-btn collect-btn"
            :class="{ active: isCollected }"
            title="收藏"
            @click.stop="toggleCollect"
          >
            <span class="gauge">
              <span class="face">
                <BookmarkIcon :filled="isCollected" :stroke-width="2.4" />
                <span class="num">
                  {{ formatNumber(getCounts().favorites) }}
                </span>
              </span>
            </span>
          </button>

          <button
            class="strap-btn share-btn"
            title="分享"
            @click.stop="handleShare"
          >
            <span class="gauge">
              <span class="face">
                <ShareIcon :stroke-width="2.4" />
                <span class="num">{{ formatNumber(getCounts().shares) }}</span>
              </span>
            </span>
          </button>

          <button
            class="strap-btn view-btn"
            title="翻开手账"
            @click.stop="openModal"
          >
            <span class="gauge">
              <span class="face">
                <ExpandIcon :stroke-width="2.4" />
                <span class="num">翻开</span>
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- 摊开的手账详情弹窗 -->
    <GuideModal
      v-if="showModal"
      :item="item"
      :guide-list="guideList"
      @close="showModal = false"
      @share="handleShare"
    />

    <ShareMenu v-model:visible="showShareMenu" :work="shareWork" />
  </div>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue';
  import { showMessage, createSimpleInteractionItem } from '@/utils/landscape';
  import type { GuideItem } from '@/typesOfPages/landscape';
  import { formatNumber } from '@/utils/landscape';
  import { useInteractionStore } from '@/stores/landscape';
  import StarIcon from '@/pages/Landscape/icons/common/StarIcon.vue';
  import UserIcon from '@/pages/Landscape/icons/common/UserIcon.vue';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import ShareIcon from '@/pages/Landscape/icons/common/ShareIcon.vue';
  import ShareMenu from '../../../common/ShareMenu/index.vue';
  import ExpandIcon from '@/pages/Landscape/icons/components/profile/GuideCard/ExpandIcon.vue';
  import GuideModal from './GuideModal/index.vue';

  const props = defineProps<{
    item: GuideItem;
    delay?: string;
    guideList?: GuideItem[];
  }>();

  const emit = defineEmits<{
    (e: 'collect', id: string): void;
    (e: 'like', id: string): void;
    (e: 'share', item: GuideItem): void;
    (e: 'click', item: GuideItem): void;
  }>();

  const interactionStore = useInteractionStore();
  const showModal = ref(false);

  const isCollected = computed(() =>
    interactionStore.isFavorited(props.item.id),
  );
  const isLiked = computed(() => interactionStore.isLiked(props.item.id));
  const isLoved = computed(() => interactionStore.isLoved(props.item.id));

  const getCounts = () => interactionStore.getCount(props.item.id);

  const toggleCollect = () => {
    const item = {
      id: props.item.id,
      type: 'guide' as const,
      title: props.item.title,
      image: props.item.thumbnail || '',
      location: props.item.location,
      category: props.item.category,
      timestamp: Date.now(),
      likes: props.item.likes,
      views: props.item.views,
      favorites: props.item.saves,
      shares: props.item.shares,
      author: props.item.author,
      authorId: props.item.authorId,
      authorAvatar: props.item.authorAvatar,
    };
    const isAdded = interactionStore.toggleFavorite(item);
    if (isAdded) {
      showMessage.favorite.success(props.item.title, 'guide');
    } else {
      showMessage.favorite.cancel(props.item.title, 'guide');
    }
    emit('collect', props.item.id);
  };

  const toggleLike = () => {
    const item = createSimpleInteractionItem(
      props.item.id,
      'guide',
      props.item.title,
      {
        image: props.item.thumbnail || '',
        location: props.item.location,
        category: props.item.category,
      },
    );
    const isAdded = interactionStore.toggleLike(item);
    if (isAdded) {
      showMessage.like.success(props.item.title);
    } else {
      showMessage.like.cancel();
    }
    emit('like', props.item.id);
  };

  const toggleLove = () => {
    const item = {
      id: props.item.id,
      type: 'guide' as const,
      title: props.item.title,
      image: props.item.thumbnail || '',
      location: props.item.location,
      category: props.item.category,
      timestamp: Date.now(),
      likes: props.item.likes,
      views: props.item.views,
      favorites: props.item.saves,
      shares: props.item.shares,
      author: props.item.author,
      authorId: props.item.authorId,
      authorAvatar: props.item.authorAvatar,
    };
    const isAdded = interactionStore.toggleLove(item);
    if (isAdded) {
      showMessage.love.success(props.item.title, 'guide');
    } else {
      showMessage.love.cancel(props.item.title, 'guide');
    }
  };

  const showShareMenu = ref(false);
  const shareTarget = ref<GuideItem>(props.item);
  const shareWork = computed(() => ({
    type: 'guide' as const,
    title: shareTarget.value.title,
    description: shareTarget.value.summary,
    cover: shareTarget.value.thumbnail,
    author: shareTarget.value.author,
    date: shareTarget.value.date,
    location: shareTarget.value.location,
    category: shareTarget.value.category,
    rating: shareTarget.value.rating,
  }));

  const handleShare = (target?: GuideItem | Event) => {
    const resolved =
      target &&
      typeof target === 'object' &&
      'id' in target &&
      'title' in target
        ? (target as GuideItem)
        : props.item;
    shareTarget.value = resolved;
    showShareMenu.value = true;
    emit('share', resolved);
  };

  const openModal = () => {
    showModal.value = true;
    emit('click', props.item);
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
