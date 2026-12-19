<template>
  <section
    id="photographer-new-photographers"
    class="new-photographers-section"
  >
    <div class="section-header">
      <div class="header-tag">
        <span class="tag-hole" aria-hidden="true"></span>
        <span class="tag-string" aria-hidden="true"></span>
        <div class="tag-body">
          <div class="tag-inner">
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
          <div class="tag-footer">
            <span class="tag-barcode" aria-hidden="true"></span>
            <span class="tag-code">NO. 001 · NEW TALENT</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 方案 A · 摄影护照：卡片 = 一本摊开的旅行护照。首张与末张为「对开页」大卡，
         其余为单页卡错落排布。字段沿用数据原始语义：头像 / 姓名 / 头衔 /
         所在地 / 加入时间 / 器材 / 擅长领域标签 / 验讫章数据 / 代表作品。 -->
    <div v-if="photographers.length > 0" class="new-photographers-grid">
      <article
        v-for="(photographer, index) in photographers"
        :key="photographer.id"
        class="passport-card"
        :class="{ 'is-featured': index === 0 }"
        :style="{ '--delay': `${index * 0.1}s` }"
      >
        <span class="card-corner card-corner-tl" aria-hidden="true"></span>
        <span class="card-corner card-corner-tr" aria-hidden="true"></span>
        <span class="card-corner card-corner-bl" aria-hidden="true"></span>
        <span class="card-corner card-corner-br" aria-hidden="true"></span>

        <!-- 封皮压印顶栏 -->
        <div class="passport-cover-bar">
          <span class="cover-emblem" aria-hidden="true">
            <SparkleIcon :stroke-width="0" />
          </span>
          <span class="cover-title">PHOTOGRAPHIC PASSPORT</span>
          <span class="cover-cn">摄影护照</span>
          <span class="cover-no">
            NO.{{ String(index + 1).padStart(3, '0') }}
          </span>
        </div>

        <!-- 摊开的内页 -->
        <div class="passport-pages">
          <span class="page-spine" aria-hidden="true"></span>

          <!-- 左页：身份资料页 -->
          <div class="page page-identity">
            <span class="page-watermark" aria-hidden="true">IDENTITY</span>
            <div class="identity-head">
              <div class="portrait-frame">
                <LandscapeImage
                  loading="lazy"
                  :src="photographer.avatar"
                  :alt="photographer.name"
                  class="portrait-img"
                  variant="avatar"
                />
                <span class="portrait-glare" aria-hidden="true"></span>
                <span class="portrait-corner tl" aria-hidden="true"></span>
                <span class="portrait-corner tr" aria-hidden="true"></span>
                <span class="portrait-corner bl" aria-hidden="true"></span>
                <span class="portrait-corner br" aria-hidden="true"></span>
                <span class="portrait-caption">PHOTO</span>
              </div>

              <div class="identity-fields">
                <div class="field-holder">
                  <span class="field-label">摄影师 / PHOTOGRAPHER</span>
                  <h3 class="holder-name">{{ photographer.name }}</h3>
                  <span class="holder-title">{{ photographer.title }}</span>
                </div>
                <div class="field-grid">
                  <div class="id-field">
                    <span class="id-label">所在地 / LOCATION</span>
                    <b class="id-value">{{ photographer.location || '—' }}</b>
                  </div>
                  <div class="id-field">
                    <span class="id-label">加入时间 / JOINED</span>
                    <b class="id-value">
                      {{ photographer.joinDate || '新晋' }}
                    </b>
                  </div>
                  <div class="id-field id-field-wide">
                    <span class="id-label">随身器材 / GEAR</span>
                    <b class="id-value id-value-gear">
                      {{ formatEquipment(photographer.equipment) }}
                    </b>
                  </div>
                </div>
              </div>
            </div>

            <!-- 目的地贴纸（真实行李贴纸外形） -->
            <div v-if="photographer.tags?.length" class="dest-tags">
              <span class="dest-tags-label">擅长领域</span>
              <span
                v-for="(tag, tIdx) in photographer.tags.slice(0, 4)"
                :key="tIdx"
                class="dest-tag"
                :style="{
                  '--tag-rot': `${(tIdx % 2 ? 1 : -1) * (2 + tIdx)}deg`,
                }"
              >
                <i class="dest-tag-hole" aria-hidden="true"></i>
                {{ tag }}
              </span>
            </div>

            <!-- 验讫章：四项数据做成圆形油墨印章 -->
            <div class="entrance-stamps">
              <div class="stamp-entry">
                <span class="stamp-disc">
                  <b>{{ photographer.worksCount }}</b>
                  <em>作品</em>
                </span>
                <span class="stamp-foot">WORKS</span>
              </div>
              <div class="stamp-entry">
                <span class="stamp-disc">
                  <b>
                    {{
                      formatCount(
                        interactionStore.getCount(
                          getPhotographerId(photographer),
                        ).likes,
                      )
                    }}
                  </b>
                  <em>获赞</em>
                </span>
                <span class="stamp-foot">LIKES</span>
              </div>
              <div class="stamp-entry">
                <span class="stamp-disc">
                  <b>
                    {{
                      formatCount(
                        interactionStore.getCount(
                          getPhotographerId(photographer),
                        ).followers,
                      )
                    }}
                  </b>
                  <em>粉丝</em>
                </span>
                <span class="stamp-foot">FANS</span>
              </div>
              <div class="stamp-entry">
                <span class="stamp-disc">
                  <b>
                    {{
                      formatCount(
                        interactionStore.getCount(
                          getPhotographerId(photographer),
                        ).views,
                      )
                    }}
                  </b>
                  <em>浏览</em>
                </span>
                <span class="stamp-foot">VIEWS</span>
              </div>
            </div>
          </div>

          <!-- 右页：签证贴纸作品页 -->
          <div class="page page-visa">
            <div class="visa-head">
              <span class="visa-title">VISA PAGES · 代表作品</span>
              <span class="visa-count">01 — 03</span>
            </div>
            <div class="visa-grid">
              <div
                v-for="(work, idx) in pickFeaturedWorks(photographer)"
                :key="idx"
                class="visa-sticker"
                :style="{
                  '--sticker-rot': `${(idx % 2 ? 1 : -1) * (1.5 + idx * 0.6)}deg`,
                }"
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
                  class="visa-photo"
                />
                <span class="visa-perf" aria-hidden="true"></span>
                <span class="visa-no">
                  {{ String(idx + 1).padStart(2, '0') }}
                </span>
                <span class="visa-type" :class="`type-${work.type || 'photo'}`">
                  {{ getWorkTypeLabel(work.type) }}
                </span>
                <span class="visa-approval" aria-hidden="true">APPROVED</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部：火漆蜡封关注滑块 + 复古杠杆快门点赞 + 单反取景器查看占位 -->
        <div class="passport-deck">
          <button
            class="follow-toggle"
            :class="{ following: getFollowingState(photographer) }"
            :aria-pressed="getFollowingState(photographer)"
            @click="$emit('toggle-follow', photographer)"
          >
            <span class="toggle-track" aria-hidden="true">
              <span class="track-groove"></span>
              <span class="seal-wax">
                <span class="seal-star">✦</span>
              </span>
            </span>
            <span class="toggle-label">
              {{ getFollowingState(photographer) ? '已关注' : '关注' }}
            </span>
          </button>

          <!-- 点赞：复古相机杠杆快门，按下即曝光（模拟快门按钮实体） -->
          <button
            class="device-button shutter-button"
            :class="{
              pressed: interactionStore.isLiked(
                getPhotographerId(photographer),
              ),
            }"
            :aria-pressed="
              interactionStore.isLiked(getPhotographerId(photographer))
            "
            @click="toggleLike(photographer)"
          >
            <span class="shutter-device" aria-hidden="true">
              <span class="shutter-base"></span>
              <span class="shutter-lever"></span>
              <span class="shutter-cap"></span>
            </span>
            <span class="device-label">
              {{
                interactionStore.isLiked(getPhotographerId(photographer))
                  ? '已点赞'
                  : '点赞'
              }}
            </span>
          </button>

          <!-- 查看：单反取景器目镜，点击暂不开放任何作品 -->
          <button class="device-button viewfinder-button" type="button">
            <span class="viewfinder-device" aria-hidden="true">
              <span class="vf-body"></span>
              <span class="vf-glass"></span>
              <span class="vf-cross"></span>
              <span class="vf-glint"></span>
            </span>
            <span class="device-label">查看</span>
            <span class="vf-tag" aria-hidden="true">VIEW</span>
          </button>

          <span class="passport-deck-code" aria-hidden="true">
            PASS NO.{{ String(index + 1).padStart(3, '0') }} · VALID FOREVER
          </span>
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
    sumWorkViews,
  } from '@/utils/landscape';
  import {
    useInteractionStore,
    useLandscapeDataStore,
  } from '@/stores/landscape';

  import { workTypeLabels } from '@/constants/landscape';
  import { usePhotographersViewData } from '@/composables/landscape';
  import ChevronRightIcon from '@/pages/Landscape/icons/common/ChevronRightIcon.vue';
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
        duration?: string;
        videoUrl?: string;
      },
    ];
    'toggle-follow': [photographer: Photographer];
  }>();

  const getWorkTypeLabel = (type?: string) =>
    workTypeLabels[type || 'photo'] || '照片';

  interface PreviewWork {
    id?: string;
    image?: string;
    cover?: string;
    title?: string;
    type?: string;
    likes?: number;
    loves?: number;
    favorites?: number;
    views?: number;
    shares?: number;
    duration?: string;
    videoUrl?: string;
  }

  // 稳定伪随机洗牌：同一作者的选片在每次渲染保持一致，不会闪动重排
  const seededShuffle = (list: PreviewWork[], seed: string): PreviewWork[] => {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const out = [...list];
    for (let i = out.length - 1; i > 0; i -= 1) {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      const j = (h >>> 0) % (i + 1);
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  };

  // 从作者真实作品中随机挑 3 个，轮转图片/视频类型，保证不是清一色同一种
  const pickFeaturedWorks = (photographer: Photographer): PreviewWork[] => {
    const authorWorks = dataStore.getWorksByAuthor(String(photographer.id));
    const images: PreviewWork[] = (authorWorks.images || []).map((img) => ({
      id: img.id,
      image: img.thumbnail || img.url,
      title: img.title,
      type: 'photo',
      likes: img.likes,
      views: img.views,
    }));
    const videos: PreviewWork[] = (authorWorks.videos || []).map((vid) => ({
      id: vid.id,
      image: vid.poster,
      title: vid.title,
      type: 'video',
      likes: vid.likes,
      views: vid.views,
      duration: vid.duration,
    }));

    // 数据未就绪时退回作品预览字段
    let pool = seededShuffle(
      [...images, ...videos],
      `${photographer.id}-media`,
    );
    if (pool.length === 0) {
      pool = seededShuffle(
        (photographer.worksPreview || []).map((w) =>
          typeof w === 'string'
            ? { image: w, type: 'photo' }
            : { ...w, type: w.type || 'photo' },
        ),
        `${photographer.id}-fallback`,
      );
    }
    if (pool.length <= 1) return pool;

    // 按类型分桶，每次从「已选最少」的类型里取，优先保证类型混合
    const buckets = new Map<string, PreviewWork[]>();
    pool.forEach((w) => {
      const key = w.type || 'photo';
      const bucket = buckets.get(key);
      if (bucket) bucket.push(w);
      else buckets.set(key, [w]);
    });

    const picked: PreviewWork[] = [];
    const takeCount = new Map<string, number>();
    while (picked.length < 3) {
      const candidates = Array.from(buckets.entries()).filter(
        ([, list]) => list.length > 0,
      );
      if (candidates.length === 0) break;
      candidates.sort((a, b) => {
        const da = takeCount.get(a[0]) || 0;
        const db = takeCount.get(b[0]) || 0;
        return da - db;
      });
      const [key, group] = candidates[0];
      const next = group.shift();
      if (!next) break;
      picked.push(next);
      takeCount.set(key, (takeCount.get(key) || 0) + 1);
    }
    return picked.slice(0, 3);
  };

  const formatEquipment = (equipment?: string | string[]) => {
    if (!equipment) return '—';
    const list = Array.isArray(equipment) ? equipment : [equipment];
    return list.slice(0, 2).join(' · ') || '—';
  };

  const { newPhotographers } = usePhotographersViewData();
  const photographers = computed(() => newPhotographers());
  const interactionStore = useInteractionStore();
  const dataStore = useLandscapeDataStore();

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
  // 摄影护照卡片样式：护照封皮 / 内页 / 验讫章 / 签证贴纸 / 印章按钮
  @use './index.scss';
</style>
