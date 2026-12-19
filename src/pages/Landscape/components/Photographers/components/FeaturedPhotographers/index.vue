<template>
  <section
    id="photographer-featured-photographers"
    class="featured-photographers-section"
  >
    <div class="section-header">
      <div class="header-clapper">
        <!-- 斜条纹打板条 + 铰链 -->
        <div class="clapper-stick">
          <span class="stick-stripes" aria-hidden="true"></span>
          <span class="hinge hinge-l" aria-hidden="true"></span>
          <span class="hinge hinge-r" aria-hidden="true"></span>
        </div>
        <!-- 黑色主板 -->
        <div class="clapper-body">
          <!-- 摄影装饰条：光圈 + 镜头 + 快门 + ISO 图标 -->
          <div class="clapper-deco" aria-hidden="true">
            <span class="deco-aperture"></span>
            <span class="deco-lens"></span>
            <span class="deco-shutter"></span>
            <span class="deco-iso"></span>
          </div>
          <div class="clapper-inner">
            <h2 class="section-title">
              <span class="title-icon">
                <StarIcon :stroke-width="0" />
              </span>
              推荐摄影师
            </h2>
            <div class="header-right">
              <p class="section-desc">精选全球优秀风光摄影师</p>
              <button
                v-if="photographers.length > 6"
                class="show-more-btn"
                aria-label="换一批推荐摄影师"
                @click="showMore"
              >
                <span class="knob" aria-hidden="true">
                  <RefreshIcon :stroke-width="2.4" />
                </span>
                <span class="more-text">展示更多</span>
              </button>
            </div>
          </div>
          <div class="clapper-footer">
            <span class="footer-deco-left" aria-hidden="true"></span>
            <span class="footer-deco-right" aria-hidden="true"></span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="photographers.length > 0" class="featured-grid">
      <article
        v-for="(photographer, index) in displayedPhotographers"
        :key="`${photographer.id}-r${rotateStart}`"
        class="photographer-card featured boarding-pass"
        :style="{ '--delay': `${index * 0.1}s` }"
      >
        <!-- 挂在登机牌上的行李吊牌：头像证件照 + 姓名 -->
        <span class="tag-string" aria-hidden="true"></span>
        <div class="luggage-tag">
          <span class="tag-hole" aria-hidden="true"></span>
          <div class="tag-photo">
            <LandscapeImage
              loading="lazy"
              :src="photographer.avatar"
              :alt="photographer.name"
            />
          </div>
          <span class="tag-name">{{ photographer.name }}</span>
          <span class="tag-code">
            LX-{{ String(index + 1).padStart(3, '0') }}
          </span>
        </div>

        <div class="bp-body">
          <header class="bp-header">
            <div class="airline-brand">
              <span class="brand-emblem" aria-hidden="true">
                <span class="emblem-wing"></span>
              </span>
              <span class="brand-text">
                <strong>FEATURED</strong>
                <small>推荐摄影师</small>
              </span>
            </div>
            <div class="flight-no">
              <span class="flight-label">编号 ID</span>
              <strong>LX-{{ String(index + 1).padStart(3, '0') }}</strong>
            </div>
          </header>

          <div class="bp-ticket-title">
            <div>
              <span class="ticket-kicker">
                PHOTOGRAPHER PROFILE · 精选摄影师
              </span>
              <h3 class="ticket-title">摄影师档案</h3>
            </div>
            <span class="barcode" aria-hidden="true"></span>
          </div>

          <div class="route-grid">
            <div class="destination">
              <span class="field-label">代表作品</span>
              <div class="destination-window">
                <LandscapeImage
                  loading="lazy"
                  :src="photographer.banner || photographer.avatar"
                  :alt="photographer.name"
                />
                <span class="window-shine" aria-hidden="true"></span>
                <span class="window-frame" aria-hidden="true"></span>
                <span class="dest-stamp" aria-hidden="true">
                  <span class="stamp-ring">LX</span>
                  <span class="stamp-year">2026</span>
                </span>
                <span class="dest-name">{{ photographer.location }}</span>
              </div>
            </div>

            <div class="passenger">
              <span class="field-label">PHOTOGRAPHER / 摄影师</span>
              <strong class="passenger-name">{{ photographer.name }}</strong>
              <span class="passenger-title">{{ photographer.title }}</span>
              <div class="pass-tags">
                <span
                  v-for="tag in photographer.tags"
                  :key="tag"
                  class="pass-tag"
                >
                  {{ tag }}
                </span>
              </div>
            </div>

            <!-- ABOUT：横跨两列，填满图片下方的整行空间 -->
            <div class="about-row">
              <span class="bio-label">ABOUT</span>
              <p>{{ photographer.bio }}</p>
            </div>

            <!-- 荣誉行：横跨两列，仅有奖项的摄影师显示 -->
            <div v-if="photographer.awards?.length" class="honors-line">
              <span class="honors-label">HONORS</span>
              <span class="honors-icon" aria-hidden="true">
                <TrophyIcon :stroke-width="2.2" />
              </span>
              <span class="honors-text">
                {{ photographer.awards.join(' · ') }}
              </span>
            </div>
          </div>

          <div class="flight-stats">
            <div class="flight-stat works">
              <span class="stat-code">WORKS</span>
              <span class="stat-label">
                <ImageIcon :stroke-width="2.2" />
                作品
              </span>
              <strong>{{ photographer.worksPreview.length }}</strong>
            </div>
            <div class="flight-stat views">
              <span class="stat-code">VIEWS</span>
              <span class="stat-label">
                <EyeIcon :stroke-width="2.2" />
                浏览
              </span>
              <strong>
                {{
                  formatCount(
                    interactionStore.getCount(getPhotographerId(photographer))
                      .views,
                  )
                }}
              </strong>
            </div>
            <div class="flight-stat likes">
              <span class="stat-code">LIKES</span>
              <span class="stat-label">
                <ThumbUpIcon :stroke-width="2.2" />
                点赞
              </span>
              <strong>
                {{
                  formatCount(
                    interactionStore.getCount(getPhotographerId(photographer))
                      .likes,
                  )
                }}
              </strong>
            </div>
            <div class="flight-stat followers">
              <span class="stat-code">FOLLOWERS</span>
              <span class="stat-label">
                <UsersIcon :stroke-width="2.2" />
                粉丝
              </span>
              <strong>
                {{
                  formatCount(
                    interactionStore.getCount(getPhotographerId(photographer))
                      .followers,
                  )
                }}
              </strong>
            </div>
          </div>

          <div class="works-stubs">
            <div class="stub-head">
              <span>作品展示</span>
              <span>{{ photographer.worksPreview.length }} PHOTOS</span>
            </div>
            <div class="stub-row">
              <button
                v-for="(work, idx) in photographer.worksPreview.slice(0, 3)"
                :key="idx"
                type="button"
                class="work-stub"
                :style="{
                  '--stub': `${idx - 1}`,
                  '--stub-rot': `${(idx - 1) * 1.5}deg`,
                }"
                :aria-label="`查看作品 ${idx + 1}`"
                @click="
                  $emit('preview', {
                    ...work,
                    author: photographer.name,
                    authorId: photographer.id,
                    authorAvatar: photographer.avatar,
                  })
                "
              >
                <span class="stub-perf" aria-hidden="true"></span>
                <span class="stub-photo">
                  <LandscapeImage
                    loading="lazy"
                    :src="work.image"
                    :alt="work.title || `作品 ${idx + 1}`"
                  />
                </span>
                <span class="stub-info">
                  <strong>{{ work.title || `作品 ${idx + 1}` }}</strong>
                </span>
                <span class="stub-tear" aria-hidden="true">VIEW</span>
              </button>
              <span
                v-if="photographer.worksPreview.length > 3"
                class="stub-more"
                aria-hidden="true"
              >
                +{{ photographer.worksPreview.length - 3 }}
              </span>
            </div>
          </div>

          <div class="bp-actions">
            <button
              class="bp-action follow"
              :class="{ sealed: getFollowingState(photographer) }"
              :aria-label="getFollowingState(photographer) ? '已关注' : '关注'"
              :aria-pressed="getFollowingState(photographer)"
              @click="$emit('toggle-follow', photographer)"
            >
              <span class="action-tool punch" aria-hidden="true">
                <i class="punch-body"></i>
                <i class="punch-hole"></i>
              </span>
              <span class="action-copy">
                <strong>
                  {{ getFollowingState(photographer) ? '已关注' : '关注' }}
                </strong>
                <small>
                  {{ getFollowingState(photographer) ? 'FOLLOWED' : 'FOLLOW' }}
                </small>
              </span>
            </button>
            <button
              class="bp-action like"
              :class="{
                sealed: interactionStore.isLiked(
                  getPhotographerId(photographer),
                ),
              }"
              :aria-label="
                interactionStore.isLiked(getPhotographerId(photographer))
                  ? '取消点赞'
                  : '点赞'
              "
              :aria-pressed="
                interactionStore.isLiked(getPhotographerId(photographer))
              "
              @click="toggleLike(photographer)"
            >
              <span class="action-tool stamp" aria-hidden="true">
                <ThumbUpIcon
                  :filled="
                    interactionStore.isLiked(getPhotographerId(photographer))
                  "
                  :stroke-width="2.4"
                />
              </span>
              <span class="action-copy">
                <strong>
                  {{
                    interactionStore.isLiked(getPhotographerId(photographer))
                      ? '已点赞'
                      : '点赞'
                  }}
                </strong>
                <small>
                  {{
                    interactionStore.isLiked(getPhotographerId(photographer))
                      ? 'LIKED'
                      : 'LIKE'
                  }}
                </small>
              </span>
            </button>
            <button class="bp-action view">
              <span class="action-tool tear" aria-hidden="true">
                <SearchPlusIcon :stroke-width="2.2" />
              </span>
              <span class="action-copy">
                <strong>查看详情</strong>
                <small>VIEW PROFILE</small>
              </span>
            </button>
          </div>
        </div>

        <!-- 右侧编号副券：撕口 + 条码 + 序号 -->
        <div class="bp-stub" aria-hidden="true">
          <span class="stub-notch top"></span>
          <span class="stub-notch bottom"></span>
          <span class="stub-vertical">PHOTOGRAPHER</span>
          <span class="stub-barcode"></span>
          <span class="stub-code">
            {{ String(index + 1).padStart(2, '0') }}
          </span>
        </div>
      </article>
    </div>
    <div v-else class="empty-state">
      <div class="empty-icon">
        <CameraIcon :stroke-width="2.2" />
      </div>
      <h3>暂无推荐摄影师</h3>
      <p>敬请期待更多优秀摄影师</p>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import {
    showMessage,
    createSimpleInteractionItem,
    parseCount,
    sumWorkViews,
  } from '@/utils/landscape';
  import { useInteractionStore } from '@/stores/landscape';

  import { usePhotographersViewData } from '@/composables/landscape';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import EyeIcon from '@/pages/Landscape/icons/common/EyeIcon.vue';

  import UsersIcon from '@/pages/Landscape/icons/common/UsersIcon.vue';
  import SearchPlusIcon from '@/pages/Landscape/icons/components/photographers/FeaturedPhotographers/SearchPlusIcon.vue';
  import LandscapeImage from '../../../common/LandscapeImage/index.vue';
  import StarIcon from '@/pages/Landscape/icons/common/StarIcon.vue';
  import CameraIcon from '@/pages/Landscape/icons/common/CameraIcon.vue';
  import RefreshIcon from '@/pages/Landscape/icons/components/home/PopularDestinations/RefreshIcon.vue';
  import TrophyIcon from '@/pages/Landscape/icons/components/photographers/RankingSection/TrophyIcon.vue';
  import type { Photographer } from '@/typesOfPages/landscape';

  defineEmits<{
    preview: [
      work: {
        image?: string;
        type?: string;
        author?: string;
        authorId?: string;
        authorAvatar?: string;
        id?: string;
        cover?: string;
        title?: string;
        likes?: number;
        loves?: number;
        favorites?: number;
        views?: number;
        shares?: number;
      },
    ];
    'toggle-follow': [photographer: Photographer];
  }>();

  const { featuredPhotographers } = usePhotographersViewData();
  const photographers = computed(() => featuredPhotographers());
  const interactionStore = useInteractionStore();

  // 一次最多展示两行 6 张；点击展示更多按 6 张为一轮换一批（循环轮转）
  const PAGE_SIZE = 6;
  const rotateStart = ref(0);

  const displayedPhotographers = computed(() => {
    const list = photographers.value;
    if (list.length <= PAGE_SIZE) return list;
    const start = rotateStart.value % list.length;
    return [...list.slice(start), ...list.slice(0, start)].slice(0, PAGE_SIZE);
  });

  const showMore = () => {
    const len = photographers.value.length;
    if (len <= PAGE_SIZE) return;
    rotateStart.value = (rotateStart.value + PAGE_SIZE) % len;
  };

  const getFollowingState = (photographer: Photographer): boolean => {
    return interactionStore.isFollowing(String(photographer.id));
  };

  const getPhotographerId = (photographer: Photographer): string => {
    return String(photographer.id);
  };

  // Math.round 先归整到 0.1 精度，避免 5399 → "5.3k" 的浮点截断
  const formatCount = (count: number) => {
    if (count >= 10000) return (Math.round(count / 1000) / 10).toFixed(1) + 'w';
    if (count >= 1000) return (Math.round(count / 100) / 10).toFixed(1) + 'k';
    return String(count);
  };

  watch(
    () => photographers.value.length,
    (len) => {
      if (len === 0) return;
      photographers.value.forEach((photographer) => {
        const id = getPhotographerId(photographer);
        interactionStore.registerCount(id, {
          likes: parseCount(String(photographer.likes || '0')),
          // 浏览数据 = 实际作品（worksPreview）浏览量总和
          views: sumWorkViews(photographer.worksPreview),
          loves: 0,
          favorites: 0,
          shares: 0,
          followers: parseCount(String(photographer.followers || '0')),
        });

        if (
          photographer.worksPreview &&
          Array.isArray(photographer.worksPreview)
        ) {
          interactionStore.registerBatch(
            photographer.worksPreview.map((work, idx) => ({
              id:
                work.globalWorkId ||
                work.id ||
                `work-${photographer.id}-${idx}`,
              counts: {
                likes: work.likes || 0,
                loves: work.loves || 0,
                favorites: work.favorites || 0,
                views: work.views || 0,
                shares: work.shares || 0,
              },
            })),
          );
        }
      });
    },
    { immediate: true },
  );

  const toggleLike = (photographer: Photographer) => {
    const id = getPhotographerId(photographer);
    const item = createSimpleInteractionItem(
      id,
      'photographer',
      photographer.name,
      {
        image: photographer.avatar,
        location: photographer.location,
        category: photographer.category,
      },
    );
    const isAdded = interactionStore.toggleLike(item);
    if (isAdded) {
      showMessage.like.success(photographer.name);
    } else {
      showMessage.like.cancel();
    }
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
