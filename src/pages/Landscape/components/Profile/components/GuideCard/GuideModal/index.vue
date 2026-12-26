<template>
  <Teleport to="body">
    <transition name="journal" appear>
      <div class="journal-overlay" @click.self="$emit('close')">
        <div
          ref="containerRef"
          class="journal-spread"
          role="dialog"
          aria-modal="true"
          :aria-label="`攻略详情：${activeItem.title}`"
          tabindex="-1"
          @click.stop
        >
          <!-- 探险皮箱外壳：皮革缝线 + 黄铜包角 + 提手 -->
          <div class="case-shell" aria-hidden="true">
            <i class="case-stitch"></i>
            <i class="case-handle"></i>
            <i class="case-corner cc-tl"></i>
            <i class="case-corner cc-tr"></i>
            <i class="case-corner cc-bl"></i>
            <i class="case-corner cc-br"></i>
          </div>

          <!-- 箱沿外层凸起小部件：行李吊牌翻页 + 火漆封箱 -->
          <div class="case-controls">
            <button
              class="case-tab tab-prev"
              type="button"
              title="上一个攻略"
              aria-label="上一个攻略"
              :disabled="!canPrev"
              @click="switchGuide(-1)"
            >
              <ChevronLeftIcon :stroke-width="2.6" />
              <span class="tab-text">上一个攻略</span>
            </button>
            <button
              class="case-tab tab-next"
              type="button"
              title="下一个攻略"
              aria-label="下一个攻略"
              :disabled="!canNext"
              @click="switchGuide(1)"
            >
              <ChevronRightIcon :stroke-width="2.6" />
              <span class="tab-text">下一个攻略</span>
            </button>
            <button
              class="case-tab tab-close"
              type="button"
              title="合上行李箱"
              aria-label="合上行李箱"
              @click="$emit('close')"
            >
              <CloseIcon :stroke-width="2.8" />
            </button>
          </div>

          <!-- ===== 左页：箱盖内行李概览（内容可滚动，底部交互牌固定） ===== -->
          <div class="page page-left">
            <div class="paper-grain"></div>
            <div ref="leftScrollRef" class="left-scroll">
              <!-- 黄铜相角固定的照片 -->
              <div class="photo-pasted">
                <div class="photo-frame">
                  <LandscapeImage
                    v-if="activeItem.thumbnail"
                    :src="activeItem.thumbnail"
                    :alt="activeItem.title"
                    class="photo-img"
                    loading="lazy"
                  />
                  <div v-else class="photo-fallback" aria-hidden="true"></div>
                  <div class="photo-overlay"></div>
                  <i class="frame-glass" aria-hidden="true"></i>
                  <i class="photo-clip pc-tl"></i>
                  <i class="photo-clip pc-tr"></i>
                  <i class="photo-clip pc-bl"></i>
                  <i class="photo-clip pc-br"></i>
                </div>
              </div>

              <!-- 烫金皮革标题牌 -->
              <div class="title-plaque">
                <span class="title-icon" aria-hidden="true">
                  <CompassIcon :stroke-width="2.2" />
                </span>
                <h2 class="page-title">{{ activeItem.title }}</h2>
              </div>
              <!-- 行程类别铭牌：与攻略页弹窗保持一致 -->
              <div v-if="badgeItems.length" class="guide-badges">
                <span
                  v-for="badge in badgeItems"
                  :key="badge"
                  class="guide-badge"
                >
                  {{ badge }}
                </span>
              </div>
              <!-- 回形针别住的便签 -->
              <p v-if="activeItem.summary" class="page-summary">
                {{ activeItem.summary }}
              </p>
            </div>

            <!-- 固定在左页底部的黄铜交互牌：点赞/喜爱/收藏/分享 + 浏览 -->
            <div class="left-dock">
              <div class="stats-plate">
                <span class="stat-cell stat-view">
                  <span class="stat-val">
                    {{ formatNumber(getCounts().views) }}
                  </span>
                  <span class="stat-label">浏览</span>
                </span>
                <button
                  class="stat-cell stat-action like-action"
                  :class="{ active: isLiked }"
                  type="button"
                  title="点赞"
                  @click="toggleLike"
                >
                  <ThumbUpIcon :filled="isLiked" :stroke-width="2.2" />
                  <span class="stat-val">
                    {{ formatNumber(getCounts().likes) }}
                  </span>
                  <span class="stat-label">点赞</span>
                </button>
                <button
                  class="stat-cell stat-action love-action"
                  :class="{ active: isLoved }"
                  type="button"
                  title="喜爱"
                  @click="toggleLove"
                >
                  <HeartIcon :filled="isLoved" :stroke-width="2.2" />
                  <span class="stat-val">
                    {{ formatNumber(getCounts().loves) }}
                  </span>
                  <span class="stat-label">喜爱</span>
                </button>
                <button
                  class="stat-cell stat-action collect-action"
                  :class="{ active: isCollected }"
                  type="button"
                  title="收藏"
                  @click="toggleFavorite"
                >
                  <BookmarkIcon :filled="isCollected" :stroke-width="2.2" />
                  <span class="stat-val">
                    {{ formatNumber(getCounts().favorites) }}
                  </span>
                  <span class="stat-label">收藏</span>
                </button>
                <button
                  class="stat-cell stat-action share-action"
                  type="button"
                  title="分享"
                  @click="handleShare"
                >
                  <ShareIcon :stroke-width="2.2" />
                  <span class="stat-val">
                    {{ formatNumber(getCounts().shares) }}
                  </span>
                  <span class="stat-label">分享</span>
                </button>
              </div>
            </div>
          </div>

          <!-- 中缝：皮革中脊 + 黄铜合页（文档流 flex 项，精确落在两页之间） -->
          <div class="spine" aria-hidden="true">
            <i class="case-hinge ch-top"></i>
            <i class="case-hinge ch-bottom"></i>
          </div>

          <!-- ===== 右页：箱内分隔格（可滚动） ===== -->
          <div ref="rightScrollRef" class="page page-right">
            <div class="paper-grain"></div>
            <div :key="activeItem.id" class="right-scroll">
              <!-- 金属长尾夹夹住的托运申报单：基本档案 -->
              <div class="overview-archive">
                <h4 class="block-head">
                  <span class="head-icon"><ClipboardIcon /></span>
                  基本档案
                </h4>
                <div class="meta-list">
                  <i class="doc-clip" aria-hidden="true"></i>
                  <i class="customs-seal" aria-hidden="true"></i>
                  <div v-if="activeItem.location" class="meta-line">
                    <span class="meta-label">目的地</span>
                    <span class="meta-value">{{ activeItem.location }}</span>
                  </div>
                  <div v-if="activeItem.duration" class="meta-line">
                    <span class="meta-label">行程天数</span>
                    <span class="meta-value">{{ activeItem.duration }}</span>
                  </div>
                  <div v-if="activeItem.altitude" class="meta-line">
                    <span class="meta-label">海拔</span>
                    <span class="meta-value">{{ activeItem.altitude }}</span>
                  </div>
                  <div v-if="activeItem.bestTime" class="meta-line">
                    <span class="meta-label">最佳时间</span>
                    <span class="meta-value">{{ activeItem.bestTime }}</span>
                  </div>
                  <div v-if="activeItem.weather" class="meta-line">
                    <span class="meta-label">天气与穿搭</span>
                    <span class="meta-value">{{ activeItem.weather }}</span>
                  </div>
                  <div v-if="activeItem.transportation" class="meta-line">
                    <span class="meta-label">交通</span>
                    <span class="meta-value">
                      {{ activeItem.transportation }}
                    </span>
                  </div>
                  <div v-if="activeItem.budgetDetail" class="meta-line">
                    <span class="meta-label">预算明细</span>
                    <span class="meta-value">
                      {{ activeItem.budgetDetail }}
                    </span>
                  </div>
                  <div v-if="activeItem.audience" class="meta-line">
                    <span class="meta-label">适合人群</span>
                    <span class="meta-value">{{ activeItem.audience }}</span>
                  </div>
                  <div v-if="activeItem.language" class="meta-line">
                    <span class="meta-label">当地语言</span>
                    <span class="meta-value">{{ activeItem.language }}</span>
                  </div>
                </div>
              </div>

              <!-- 行程路线：老式火车站翻牌时刻表 -->
              <div v-if="activeItem.routePoints?.length" class="route-block">
                <h4 class="block-head">
                  <span class="head-icon"><MapIcon /></span>
                  行程路线
                </h4>
                <div class="route-timeline">
                  <i class="map-compass" aria-hidden="true"></i>
                  <div
                    v-for="(point, index) in activeItem.routePoints"
                    :key="index"
                    class="route-point"
                  >
                    <span class="route-marker">{{ index + 1 }}</span>
                    <span class="route-text">{{ point }}</span>
                  </div>
                </div>
              </div>

              <!-- 注意事项：易碎警示胶贴 -->
              <div v-if="activeItem.warnings?.length" class="warning-card">
                <i class="warning-stripe" aria-hidden="true"></i>
                <div class="warning-content">
                  <h4 class="block-head warning-head">
                    <span class="head-icon"><AlertTriangleIcon /></span>
                    注意事项
                  </h4>
                  <span class="warning-text">
                    {{ activeItem.warnings.join(' · ') }}
                  </span>
                </div>
              </div>

              <!-- 富文本正文（兼容早期攻略数据） -->
              <div
                v-if="sanitizedContent"
                class="rich-content"
                v-html="sanitizedContent"
              ></div>

              <!-- 动态章节 -->
              <div v-if="activeItem.sections?.length" class="content-sections">
                <div
                  v-for="(section, index) in activeItem.sections"
                  :key="index"
                  class="section-block"
                >
                  <i class="env-seal" aria-hidden="true"></i>
                  <h4 class="block-head">
                    <span class="head-icon"><BookIcon /></span>
                    {{ section.title }}
                  </h4>
                  <ul class="section-items">
                    <li v-for="(secItem, idx) in section.items" :key="idx">
                      {{ secItem }}
                    </li>
                  </ul>
                </div>
              </div>

              <!-- 核心亮点：黄铜珐琅纪念徽章 -->
              <div
                v-if="activeItem.highlights?.length"
                class="highlights-section"
              >
                <h4 class="block-head">
                  <span class="head-icon">
                    <SparkleIcon :stroke-width="2" />
                  </span>
                  核心亮点
                </h4>
                <div class="highlights-grid">
                  <span
                    v-for="(h, idx) in activeItem.highlights"
                    :key="idx"
                    class="highlight-card"
                  >
                    {{ h }}
                  </span>
                </div>
              </div>

              <!-- 门票与预约：皮革票夹里错落插放的打孔票根 -->
              <div v-if="activeItem.tickets?.length" class="shoot-section">
                <h4 class="block-head">
                  <span class="head-icon"><ClipboardIcon /></span>
                  门票与预约
                </h4>
                <div class="shoot-info">
                  <div class="ticket-stack">
                    <div
                      v-for="(p, idx) in activeItem.tickets"
                      :key="idx"
                      class="ticket-stub"
                    >
                      <span class="stub-no">
                        {{ String(idx + 1).padStart(2, '0') }}
                      </span>
                      <span class="param-label">{{ p.label }}</span>
                      <span class="param-value">{{ p.value }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 行李清单：合并原行前清单与行李标签，避免同一清单重复两遍 -->
              <div v-if="packingGroups.length" class="gear-section">
                <h4 class="block-head">
                  <span class="head-icon"><BoxIcon /></span>
                  行李清单
                </h4>
                <div class="gear-grid">
                  <div
                    v-for="(group, gIdx) in packingGroups"
                    :key="gIdx"
                    class="gear-tag"
                  >
                    <span class="gear-title">{{ group.title }}</span>
                    <ul class="gear-items">
                      <li v-for="(g, idx) in group.items" :key="idx">
                        {{ g }}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- 安全提醒 -->
              <div
                v-if="activeItem.safetyNotes?.length"
                class="safety-notes-section"
              >
                <h4 class="block-head">
                  <span class="head-icon"><ShieldSimpleIcon /></span>
                  安全提醒
                </h4>
                <ul class="safety-list">
                  <li
                    v-for="(note, index) in activeItem.safetyNotes"
                    :key="index"
                    class="safety-item"
                  >
                    <span class="safety-content">{{ note }}</span>
                  </li>
                </ul>
              </div>

              <!-- 避坑备忘卡片 -->
              <div
                v-if="activeItem.guideTips?.length"
                class="guide-tips-section"
              >
                <h4 class="block-head">
                  <span class="head-icon"><InfoIcon /></span>
                  避坑备忘
                </h4>
                <div class="guide-tips-list">
                  <div
                    v-for="(tip, index) in activeItem.guideTips"
                    :key="index"
                    :class="['tip-card', `tip-${tip.type || 'info'}`]"
                  >
                    <div class="tip-icon">
                      <AlertTriangleIcon v-if="tip.type === 'warning'" />
                      <LightbulbIcon v-else-if="tip.type === 'tip'" />
                      <InfoIcon v-else />
                    </div>
                    <div class="tip-content">
                      <h5 class="tip-title">{{ tip.title }}</h5>
                      <p class="tip-text">{{ tip.content }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 美食推荐 -->
              <div
                v-if="activeItem.dining?.length"
                class="post-processing-section"
              >
                <h4 class="block-head">
                  <span class="head-icon"><BowlIcon /></span>
                  美食推荐
                </h4>
                <ul class="post-processing-list">
                  <li v-for="(dish, index) in activeItem.dining" :key="index">
                    {{ dish }}
                  </li>
                </ul>
              </div>

              <!-- 实用贴士（旧版字符串数组；有结构化避坑备忘时不重复展示） -->
              <div
                v-if="!activeItem.guideTips?.length && activeItem.tips?.length"
                class="tips-section"
              >
                <h4 class="block-head">
                  <span class="head-icon"><LightbulbIcon /></span>
                  实用贴士
                </h4>
                <ul class="tips-list">
                  <li v-for="(t, idx) in activeItem.tips" :key="idx">
                    {{ t }}
                  </li>
                </ul>
              </div>

              <div class="page-foot">— 旅途清单完 —</div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue';
  import type { GuideItem } from '@/typesOfPages/landscape';
  import {
    formatNumber,
    showMessage,
    createSimpleInteractionItem,
  } from '@/utils/landscape';
  import { useInteractionStore } from '@/stores/landscape';
  import { useModalA11y } from '@/composables/landscape/useModalA11y';
  import { resolveTravelModeKey, travelModeMap } from '@/constants/landscape';
  import DOMPurify from 'dompurify';
  import CloseIcon from '@/pages/Landscape/icons/common/CloseIcon.vue';
  import ChevronLeftIcon from '@/pages/Landscape/icons/common/ChevronLeftIcon.vue';
  import ChevronRightIcon from '@/pages/Landscape/icons/common/ChevronRightIcon.vue';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import HeartIcon from '@/pages/Landscape/icons/common/HeartIcon.vue';
  import BookmarkIcon from '@/pages/Landscape/icons/common/BookmarkIcon.vue';
  import ShareIcon from '@/pages/Landscape/icons/common/ShareIcon.vue';
  import InfoIcon from '@/pages/Landscape/icons/common/InfoIcon.vue';
  import LightbulbIcon from '@/pages/Landscape/icons/common/LightbulbIcon.vue';
  import ShieldSimpleIcon from '@/pages/Landscape/icons/common/ShieldIcon.vue';
  import BowlIcon from '@/pages/Landscape/icons/common/BowlIcon.vue';
  import BoxIcon from '@/pages/Landscape/icons/components/profile/GuideCard/BoxIcon.vue';
  import AlertTriangleIcon from '@/pages/Landscape/icons/components/profile/GuideCard/AlertTriangleIcon.vue';
  import CompassIcon from '@/pages/Landscape/icons/common/CompassIcon.vue';
  import MapIcon from '@/pages/Landscape/icons/common/MapIcon.vue';
  import BookIcon from '@/pages/Landscape/icons/common/BookIcon.vue';
  import ClipboardIcon from '@/pages/Landscape/icons/common/ClipboardIcon.vue';
  import SparkleIcon from '@/pages/Landscape/icons/common/SparkleIcon.vue';

  interface Props {
    item: GuideItem;
    guideList?: GuideItem[];
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    (e: 'close'): void;
    (e: 'share', item: GuideItem): void;
  }>();

  const containerRef = ref<HTMLElement | null>(null);
  const leftScrollRef = ref<HTMLElement | null>(null);
  const rightScrollRef = ref<HTMLElement | null>(null);

  // 弹窗由父级 v-if 控制挂载：挂载即打开；ESC 关闭 + 焦点陷阱 + 滚动锁
  useModalA11y(() => true, {
    container: containerRef,
    onClose: () => emit('close'),
  });

  const interactionStore = useInteractionStore();

  // 弹窗内左右切换攻略（在 guideList 中循环），模板统一使用 item
  const guideList = computed(() => props.guideList ?? [props.item]);
  const activeId = ref(props.item.id);
  const currentIndex = computed(() => {
    const idx = guideList.value.findIndex((g) => g.id === activeId.value);
    return idx >= 0 ? idx : 0;
  });
  const currentItem = computed(
    () => guideList.value[currentIndex.value] ?? props.item,
  );
  const activeItem = computed(() => currentItem.value);

  // 与攻略页弹窗一致的行程类别铭牌
  const badgeItems = computed(() => {
    const item = activeItem.value as any;
    const modeKey = resolveTravelModeKey(
      item.travelMode || item.transport || '',
    );
    const modeTitle = travelModeMap[modeKey]?.title;
    return [modeTitle, item.sceneryTheme, item.duration, item.season].filter(
      Boolean,
    ) as string[];
  });

  // 行李清单：优先使用结构化行前清单分组；缺失时用扁平 packingList 兜底，避免同一清单重复两遍
  const packingGroups = computed(() => {
    const item = activeItem.value as any;
    if (item.equipments?.length) {
      return item.equipments.map((g: any) => ({
        title: g.title,
        items: g.items || [],
      }));
    }
    if (item.packingList?.length) {
      return [{ title: '随身必备', items: item.packingList }];
    }
    return [];
  });

  // 富文本正文清洗（兼容早期攻略内容）
  const sanitizedContent = computed(() => {
    const content = (activeItem.value as any).content || '';
    if (!content) return '';
    return DOMPurify.sanitize(content, {
      ALLOWED_TAGS: [
        'p',
        'br',
        'strong',
        'em',
        'b',
        'i',
        'ul',
        'ol',
        'li',
        'h3',
        'h4',
        'h5',
        'span',
        'div',
        'a',
        'img',
        'blockquote',
      ],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'class', 'target', 'rel'],
    });
  });

  const canPrev = computed(() => guideList.value.length > 1);
  const canNext = computed(() => guideList.value.length > 1);

  const switchGuide = (delta: number) => {
    if (guideList.value.length < 2) return;
    const next =
      (currentIndex.value + delta + guideList.value.length) %
      guideList.value.length;
    activeId.value = guideList.value[next].id;
    if (leftScrollRef.value) leftScrollRef.value.scrollTop = 0;
    if (rightScrollRef.value) rightScrollRef.value.scrollTop = 0;
  };

  watch(
    () => props.item.id,
    (id) => {
      activeId.value = id;
      if (leftScrollRef.value) leftScrollRef.value.scrollTop = 0;
      if (rightScrollRef.value) rightScrollRef.value.scrollTop = 0;
    },
  );

  const getCounts = () => interactionStore.getCount(currentItem.value.id);
  const isCollected = computed(() =>
    interactionStore.isFavorited(currentItem.value.id),
  );
  const isLiked = computed(() =>
    interactionStore.isLiked(currentItem.value.id),
  );
  const isLoved = computed(() =>
    interactionStore.isLoved(currentItem.value.id),
  );

  const buildCollectItem = () => ({
    id: currentItem.value.id,
    type: 'guide' as const,
    title: currentItem.value.title,
    image: currentItem.value.thumbnail || '',
    location: currentItem.value.location,
    category: currentItem.value.category,
    timestamp: Date.now(),
    likes: currentItem.value.likes,
    views: currentItem.value.views,
    favorites: currentItem.value.saves,
    shares: currentItem.value.shares,
    author: currentItem.value.author,
    authorId: currentItem.value.authorId,
    authorAvatar: currentItem.value.authorAvatar,
  });

  const toggleFavorite = () => {
    const added = interactionStore.toggleFavorite(buildCollectItem());
    if (added) {
      showMessage.favorite.success(currentItem.value.title, 'guide');
    } else {
      showMessage.favorite.cancel(currentItem.value.title, 'guide');
    }
  };

  const toggleLike = () => {
    const simple = createSimpleInteractionItem(
      currentItem.value.id,
      'guide',
      currentItem.value.title,
      {
        image: currentItem.value.thumbnail || '',
        location: currentItem.value.location,
        category: currentItem.value.category,
      },
    );
    const added = interactionStore.toggleLike(simple);
    if (added) {
      showMessage.like.success(currentItem.value.title);
    } else {
      showMessage.like.cancel();
    }
  };

  const toggleLove = () => {
    const added = interactionStore.toggleLove(buildCollectItem());
    if (added) {
      showMessage.love.success(currentItem.value.title, 'guide');
    } else {
      showMessage.love.cancel(currentItem.value.title, 'guide');
    }
  };

  const handleShare = () => emit('share', currentItem.value);
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
