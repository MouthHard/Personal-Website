<template>
  <section class="new-photographers-section">
    <div class="section-header">
      <h2 class="section-title">
        <span class="title-icon">
          <SparkleIcon :stroke-width="0" />
        </span>
        新晋摄影师
      </h2>
      <div class="header-right">
        <p class="section-desc">最近加入的优秀摄影师</p>
        <button class="show-more-btn">
          <span>展示更多</span>
          <ChevronRightIcon :stroke-width="2.2" />
        </button>
      </div>
    </div>

    <div v-if="photographers.length > 0" class="new-photographers-grid">
      <article
        v-for="(photographer, index) in photographers"
        :key="photographer.id"
        class="photographer-card new"
        :style="{ '--delay': `${index * 0.1}s` }"
      >
        <div class="card-left">
          <div class="avatar-section">
            <div class="avatar-ring"></div>
            <LandscapeImage
              loading="lazy"
              :src="photographer.avatar"
              :alt="photographer.name"
              class="avatar"
              variant="avatar"
            />
            <div class="new-badge">
              <StarIcon fill="currentColor" :stroke-width="0" />
            </div>
          </div>
          <div class="info-section">
            <h3 class="name">{{ photographer.name }}</h3>
            <p class="title">{{ photographer.title }}</p>
            <div class="bio">
              {{ photographer.bio || '专注于摄影艺术创作，用镜头记录美好瞬间' }}
            </div>
            <div class="tags-row">
              <span
                v-for="tag in photographer.tags?.slice(0, 3)"
                :key="tag"
                class="tag"
              >
                {{ tag }}
              </span>
            </div>
            <div class="stats-mini">
              <div class="stat">
                <ImageIcon :stroke-width="2.2" />
                <span>{{ photographer.worksCount }}</span>
              </div>
              <div class="stat">
                <ThumbUpIcon :stroke-width="2.2" />
                <span>
                  {{
                    formatCount(
                      interactionStore.getCount(getPhotographerId(photographer))
                        .likes,
                    )
                  }}
                </span>
              </div>
              <div class="stat">
                <UsersIcon :stroke-width="2.2" />
                <span>
                  {{
                    formatCount(
                      interactionStore.getCount(getPhotographerId(photographer))
                        .followers,
                    )
                  }}
                </span>
              </div>
              <div class="stat">
                <EyeIcon :stroke-width="2.2" />
                <span>
                  {{
                    formatCount(
                      interactionStore.getCount(getPhotographerId(photographer))
                        .views,
                    )
                  }}
                </span>
              </div>
            </div>
            <div class="action-buttons">
              <button
                class="follow-btn"
                :class="{ following: getFollowingState(photographer) }"
                @click="$emit('toggle-follow', photographer)"
              >
                <span>
                  {{ getFollowingState(photographer) ? '已关注' : '关注' }}
                </span>
              </button>
              <button
                class="interaction-btn"
                :class="{
                  active: interactionStore.isLiked(
                    getPhotographerId(photographer),
                  ),
                }"
                @click="toggleLike(photographer)"
              >
                <ThumbUpIcon :stroke-width="2.2" />
                <span>点赞</span>
              </button>
              <button class="view-btn">
                <ImageIcon :stroke-width="2.2" />
              </button>
            </div>
            <div class="join-info">
              <ClockIcon :stroke-width="2.2" />
              <span>{{ photographer.joinDate || '最近加入' }}</span>
            </div>
          </div>
        </div>
        <div class="card-right">
          <div class="works-grid">
            <div
              v-for="(work, idx) in photographer.worksPreview?.slice(0, 6)"
              :key="idx"
              class="work-item"
              @click="
                $emit('preview', {
                  ...work,
                  author: photographer.name,
                  authorId: photographer.id,
                  authorAvatar: photographer.avatar,
                })
              "
            >
              <LandscapeImage
                loading="lazy"
                :src="typeof work === 'string' ? work : work.image"
                :alt="
                  typeof work === 'string'
                    ? `作品 ${idx + 1}`
                    : work.title || `作品 ${idx + 1}`
                "
              />
              <div
                class="work-type-tag"
                :class="`type-${work.type || 'photo'}`"
              >
                {{ getWorkTypeLabel(work.type) }}
              </div>
              <div class="work-overlay">
                <div class="overlay-aperture">
                  <div class="ring"></div>
                  <div class="ring"></div>
                  <div class="ring"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
    <div v-else class="empty-state">
      <div class="empty-icon">
        <SparkleIcon :stroke-width="0" />
      </div>
      <h3>暂无新晋摄影师</h3>
      <p>快来成为第一个新晋摄影师吧</p>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, watch } from 'vue';
  import {
    showMessage,
    createSimpleInteractionItem,
    parseCount,
  } from '@/utils/landscape';
  import { useInteractionStore } from '@/stores/landscape';

  import { workTypeLabels } from '@/constants/landscape';
  import { usePhotographersViewData } from '@/composables/landscape';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import ChevronRightIcon from '@/pages/Landscape/icons/common/ChevronRightIcon.vue';
  import StarIcon from '@/pages/Landscape/icons/common/StarIcon.vue';
  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';

  import UsersIcon from '@/pages/Landscape/icons/common/UsersIcon.vue';
  import EyeIcon from '@/pages/Landscape/icons/common/EyeIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';
  import LandscapeImage from '../../../common/LandscapeImage/index.vue';

  import SparkleIcon from '@/pages/Landscape/icons/common/SparkleIcon.vue';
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

  const getWorkTypeLabel = (type?: string) =>
    workTypeLabels[type || 'photo'] || '照片';

  const { newPhotographers } = usePhotographersViewData();
  const photographers = computed(() => newPhotographers());
  const interactionStore = useInteractionStore();

  const getFollowingState = (photographer: Photographer): boolean => {
    return interactionStore.isFollowing(String(photographer.id));
  };

  const getPhotographerId = (photographer: Photographer): string => {
    return String(photographer.id);
  };

  const formatCount = (count: number) => {
    if (count >= 10000) return (count / 10000).toFixed(1) + 'w';
    if (count >= 1000) return (count / 1000).toFixed(1) + 'k';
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
          views: parseCount(String(photographer.views || '0')),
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
