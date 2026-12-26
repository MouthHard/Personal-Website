<template>
  <div class="modal-header">
    <span class="chart-rose" aria-hidden="true"></span>
    <!-- 黄铜舷窗：照片 + 螺栓环 + 玻璃反光 + N/E/S/W 罗盘刻度（深容器，亮字） -->
    <div class="porthole-panel">
      <div class="porthole-wrap">
        <div class="porthole">
          <LandscapeImage
            loading="lazy"
            :src="guide.cover"
            :alt="guide.title"
          />
          <span class="glass-glare" aria-hidden="true"></span>
          <span class="porthole-bolt bolt-n" aria-hidden="true"></span>
          <span class="porthole-bolt bolt-e" aria-hidden="true"></span>
          <span class="porthole-bolt bolt-s" aria-hidden="true"></span>
          <span class="porthole-bolt bolt-w" aria-hidden="true"></span>
        </div>
        <div class="voyage-badge" aria-hidden="true">
          <span class="vb-ar"><ShipWheelIcon :stroke-width="1.8" /></span>
        </div>
      </div>
      <div class="porthole-info">
        <span class="pi-kicker">旅途手记</span>
        <h1 class="pi-title">{{ guide.title }}</h1>
        <div class="pi-tags">
          <span
            v-if="guide.travelMode"
            :class="['pi-tag', `mode-${travelModeClass}`]"
          >
            <span class="tag-buoy" aria-hidden="true"></span>
            {{ guide.travelMode }}
          </span>
          <span v-if="guide.sceneryTheme" class="pi-tag">
            <span class="tag-buoy" aria-hidden="true"></span>
            {{ guide.sceneryTheme }}
          </span>
          <span class="pi-tag">
            <MountainIcon :stroke-width="2" />
            {{ difficultyLabel }}
          </span>
        </div>
      </div>
    </div>

    <!-- 作者档案：旅行明信片，邮票头像 + 波浪邮戳 + 手写地址线 -->
    <div class="captain-file postcard-card">
      <span class="postcard-edge" aria-hidden="true"></span>
      <div class="file-head">
        <span class="file-head-cn">作者档案</span>
        <span class="file-head-rule" aria-hidden="true"></span>
        <span class="passport-crest" aria-hidden="true">
          <PostcardIcon :stroke-width="1.8" />
        </span>
      </div>

      <div class="file-identity">
        <div class="identity-fields">
          <div class="field">
            <small>姓名</small>
            <strong>
              {{ guide.author }}
              <CheckIcon
                v-if="guide.authorVerified"
                class="verified"
                :stroke-width="2.4"
              />
            </strong>
          </div>
          <div class="field">
            <small>攻略分类</small>
            <strong>{{ guide.category }}</strong>
          </div>
          <div class="field field-wide">
            <small>发布时间</small>
            <strong>{{ guide.publishDate || '待定' }}</strong>
          </div>
        </div>
        <div class="identity-photo">
          <span class="photo-strap" aria-hidden="true"></span>
          <span class="photo-case">
            <span class="photo-mat">
              <LandscapeImage
                loading="lazy"
                :src="guide.authorAvatar"
                :alt="guide.author"
                variant="avatar"
              />
              <span class="photo-glare" aria-hidden="true"></span>
            </span>
          </span>
        </div>
      </div>

      <div class="postcard-wave" aria-hidden="true"></div>
      <div class="postcard-lines" aria-hidden="true">
        <span></span>
        <span></span>
      </div>
    </div>

    <!-- 行程概要：车站翻页信息牌，深 slate 机身 + 铆钉 + 中缝翻页格 -->
    <div class="chart-sheet flap-board">
      <span class="board-screw screw-tl" aria-hidden="true"></span>
      <span class="board-screw screw-tr" aria-hidden="true"></span>
      <span class="board-screw screw-bl" aria-hidden="true"></span>
      <span class="board-screw screw-br" aria-hidden="true"></span>
      <div class="chart-head">
        <span class="chart-title">
          <FlapBoardIcon :stroke-width="1.9" />
          行程概要
        </span>
      </div>

      <div class="chart-grid">
        <div class="chart-cell">
          <span class="chart-icon"><CalendarIcon /></span>
          <span class="chart-text">
            <small>发布日期</small>
            <strong>{{ guide.publishDate || '待定' }}</strong>
          </span>
        </div>
        <div class="chart-cell">
          <span class="chart-icon"><ClockIcon /></span>
          <span class="chart-text">
            <small>行程时长</small>
            <strong>{{ guide.duration }}</strong>
          </span>
        </div>
        <div class="chart-cell chart-cell-wide">
          <span class="chart-icon"><LocationIcon /></span>
          <span class="chart-text">
            <small>目的地</small>
            <strong>{{ guide.location }}</strong>
          </span>
        </div>
        <div class="chart-cell chart-cell-wide">
          <span class="chart-icon"><SeasonBadgeIcon /></span>
          <span class="chart-text">
            <small>最佳季节</small>
            <strong>{{ seasonLabel }}</strong>
          </span>
        </div>
      </div>
    </div>

    <!-- 旅途回响：邮票式票根，激活后票身浸染深色同色系，标签切到「已点赞 / 已喜爱 / 已收藏」 -->
    <div class="responses">
      <div class="responses-head">
        <span class="responses-cn">旅途回响</span>
        <span class="responses-line"></span>
      </div>

      <div class="stub-grid">
        <div class="stub tone-view" aria-label="浏览量">
          <span class="stub-icon"><EyeIcon /></span>
          <span class="stub-value">{{ formatNumber(counts.views) }}</span>
          <span class="stub-label">浏览</span>
          <span class="stub-notch stub-notch-l" aria-hidden="true"></span>
          <span class="stub-notch stub-notch-r" aria-hidden="true"></span>
        </div>
        <button
          :class="['stub', 'stub-button', 'tone-like', { active: isLiked }]"
          type="button"
          :aria-pressed="isLiked"
          @click="$emit('toggle-like')"
        >
          <span class="stub-icon"><ThumbUpIcon /></span>
          <span class="stub-value">{{ formatNumber(counts.likes) }}</span>
          <span class="stub-label">{{ isLiked ? '已点赞' : '点赞' }}</span>
          <span class="stub-notch stub-notch-l" aria-hidden="true"></span>
          <span class="stub-notch stub-notch-r" aria-hidden="true"></span>
        </button>
        <button
          :class="['stub', 'stub-button', 'tone-love', { active: isLoved }]"
          type="button"
          :aria-pressed="isLoved"
          @click="$emit('toggle-love')"
        >
          <span class="stub-icon"><HeartIcon /></span>
          <span class="stub-value">{{ formatNumber(counts.loves) }}</span>
          <span class="stub-label">{{ isLoved ? '已喜爱' : '喜爱' }}</span>
          <span class="stub-notch stub-notch-l" aria-hidden="true"></span>
          <span class="stub-notch stub-notch-r" aria-hidden="true"></span>
        </button>
        <button
          :class="['stub', 'stub-button', 'tone-save', { active: isFavorited }]"
          type="button"
          :aria-pressed="isFavorited"
          @click="$emit('toggle-favorite')"
        >
          <span class="stub-icon"><BookmarkIcon /></span>
          <span class="stub-value">{{ formatNumber(counts.favorites) }}</span>
          <span class="stub-label">{{ isFavorited ? '已收藏' : '收藏' }}</span>
          <span class="stub-notch stub-notch-l" aria-hidden="true"></span>
          <span class="stub-notch stub-notch-r" aria-hidden="true"></span>
        </button>
        <button
          class="stub stub-button tone-share"
          type="button"
          aria-label="分享这份攻略"
          @click="$emit('share')"
        >
          <span class="stub-icon"><ShareIcon /></span>
          <span class="stub-value">{{ formatNumber(counts.shares) }}</span>
          <span class="stub-label">分享</span>
          <span class="stub-notch stub-notch-l" aria-hidden="true"></span>
          <span class="stub-notch stub-notch-r" aria-hidden="true"></span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import {
    difficultyMap,
    travelModeMap,
    resolveTravelModeKey,
    seasonMap,
  } from '@/constants/landscape';
  import { formatNumber } from '@/utils/landscape/format';
  import MountainIcon from '@/pages/Landscape/icons/common/MountainIcon.vue';
  import CheckIcon from '@/pages/Landscape/icons/common/CheckIcon.vue';
  import LandscapeImage from '../../../../../common/LandscapeImage/index.vue';
  import CalendarIcon from '@/pages/Landscape/icons/common/CalendarIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';
  import LocationIcon from '@/pages/Landscape/icons/common/LocationIcon.vue';
  import EyeIcon from '@/pages/Landscape/icons/common/EyeIcon.vue';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import ShareIcon from '@/pages/Landscape/icons/common/ShareIcon.vue';
  import ShipWheelIcon from '@/pages/Landscape/icons/components/guides/GuideModal/ShipWheelIcon.vue';
  import PostcardIcon from '@/pages/Landscape/icons/components/guides/GuideModal/PostcardIcon.vue';
  import FlapBoardIcon from '@/pages/Landscape/icons/components/guides/GuideModal/FlapBoardIcon.vue';
  import SeasonBadgeIcon from '@/pages/Landscape/icons/components/guides/GuideModal/SeasonBadgeIcon.vue';

  interface Guide {
    id: string;
    title: string;
    cover: string;
    travelMode?: string;
    sceneryTheme?: string;
    location: string;
    duration: string;
    author: string;
    authorAvatar?: string;
    authorVerified?: boolean;
    category: string;
    difficulty?: 'beginner' | 'intermediate' | 'advanced';
    season?: string;
    publishDate?: string;
  }

  interface Counts {
    views: number;
    likes: number;
    loves: number;
    favorites: number;
    shares: number;
  }

  interface Props {
    guide: Guide;
    counts: Counts;
    isLiked: boolean;
    isLoved: boolean;
    isFavorited: boolean;
  }

  const props = defineProps<Props>();

  defineEmits<{
    (e: 'toggle-like'): void;
    (e: 'toggle-love'): void;
    (e: 'toggle-favorite'): void;
    (e: 'share'): void;
  }>();

  const difficultyLabel = computed(() => {
    const difficulty: 'beginner' | 'intermediate' | 'advanced' =
      props.guide.difficulty || 'intermediate';
    return difficultyMap[difficulty] || difficulty;
  });

  const travelModeClass = computed(() => {
    const mode = resolveTravelModeKey(props.guide.travelMode);
    return travelModeMap[mode]?.class || 'default';
  });

  const seasonLabel = computed(() => {
    const season = props.guide.season || 'spring';
    return seasonMap[season] || season;
  });
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
