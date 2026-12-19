<template>
  <section id="photographer-ranking" class="ranking-section">
    <!-- ===== 旅程里程表 · 仪表台外壳 ===== -->
    <div class="ranking-console">
      <span class="case-corner tl" aria-hidden="true"></span>
      <span class="case-corner tr" aria-hidden="true"></span>
      <span class="case-corner bl" aria-hidden="true"></span>
      <span class="case-corner br" aria-hidden="true"></span>
      <span class="case-hinge upper" aria-hidden="true"></span>
      <span class="case-hinge lower" aria-hidden="true"></span>

      <div class="console-inner">
        <!-- 铭牌表头 -->
        <header class="console-head">
          <div class="head-emblem" aria-hidden="true">
            <span class="emblem-coin">
              <TrophyIcon :stroke-width="2.2" />
            </span>
          </div>
          <div class="head-copy">
            <span class="head-kicker">
              PHOTOGRAPHER TRAIL BOARD · 周榜 / 月榜 / 总榜
            </span>
            <h2 class="section-title">摄影师排行榜</h2>
          </div>
          <div class="head-meter">
            <span class="meter-label">收录摄影师</span>
            <span class="meter-readout">
              <strong>{{ photographers.length }}</strong>
              <em>位</em>
            </span>
          </div>
        </header>

        <!-- 控制台：周期拨盘 + 维度换挡 -->
        <div class="shift-rail">
          <div class="period-console">
            <span class="period-caption">统计周期</span>
            <div class="period-fader" :style="{ '--pos': String(periodIndex) }">
              <div class="fader-track" aria-hidden="true">
                <span class="fader-tick t1"></span>
                <span class="fader-tick t2"></span>
                <span class="fader-tick t3"></span>
                <span class="fader-cap">
                  <span class="cap-grip"></span>
                </span>
              </div>
              <div class="period-stops" role="tablist" aria-label="统计周期">
                <button
                  v-for="period in periods"
                  :key="period.value"
                  type="button"
                  class="period-stop"
                  :class="{ active: activePeriod === period.value }"
                  role="tab"
                  :aria-selected="activePeriod === period.value"
                  @click="selectPeriod(period.value)"
                >
                  {{ period.label }}
                </button>
              </div>
            </div>
          </div>

          <span class="rail-sep" aria-hidden="true"></span>

          <div class="metric-keys" role="tablist" aria-label="排序维度">
            <button
              v-for="tab in rankingTabs"
              :key="tab.value"
              type="button"
              class="shift-key"
              :class="{ active: activeMetric === tab.value }"
              role="tab"
              :aria-selected="activeMetric === tab.value"
              @click="selectTab(tab.value)"
            >
              <span class="switch-slot" aria-hidden="true">
                <span class="switch-lever">
                  <span class="lever-ball"></span>
                </span>
              </span>
              <span class="switch-copy">
                <span class="key-icon">
                  <component
                    :is="rankingTabIconMap[tab.value] || CameraIcon"
                    :stroke-width="2.2"
                  />
                </span>
                <span class="key-label">{{ tab.label }}</span>
              </span>
              <span class="key-lamp" aria-hidden="true"></span>
              <span class="key-glow" aria-hidden="true"></span>
            </button>
          </div>

          <span class="rail-hint">
            {{ activePeriodLabel }} · {{ activeTabLabel }}排序
          </span>
        </div>

        <!-- 榜单：每一行是一块计程表模块 -->
        <ol
          v-if="displayedRows.length > 0"
          id="photographer-ranking-list"
          class="ranking-list"
        >
          <li
            v-for="row in displayedRows"
            :key="`${row.photographer.id}-${activePeriod}-${activeMetric}`"
            class="ranking-row"
            :class="`tier-${row.rank}`"
            :style="{ '--index': row.rank - 1 }"
          >
            <span class="row-grain" aria-hidden="true"></span>
            <span class="sign-border" aria-hidden="true"></span>
            <span class="sign-top" aria-hidden="true"></span>
            <span class="sign-thickness" aria-hidden="true"></span>
            <span class="plank-screw tl" aria-hidden="true"></span>
            <span class="plank-screw tr" aria-hidden="true"></span>
            <span class="plank-screw bl" aria-hidden="true"></span>
            <span class="plank-screw br" aria-hidden="true"></span>

            <!-- 名次铜牌 -->
            <div class="rank-plate">
              <span class="plate-screw tl" aria-hidden="true"></span>
              <span class="plate-screw br" aria-hidden="true"></span>
              <span class="plate-number">{{ padRank(row.rank) }}</span>
            </div>

            <!-- 头像表窗 -->
            <div class="portrait-dial">
              <span class="dial-knurl" aria-hidden="true"></span>
              <span class="dial-bezel">
                <LandscapeImage
                  loading="lazy"
                  :src="row.photographer.avatar"
                  :alt="row.photographer.name"
                  variant="avatar"
                />
              </span>
              <span class="dial-glass" aria-hidden="true"></span>
            </div>

            <!-- 身份铭牌 -->
            <div class="identity">
              <div class="name-line">
                <h3 class="rank-name">{{ row.photographer.name }}</h3>
                <span
                  v-if="row.photographer.verified"
                  class="seal-verified"
                  title="认证摄影师"
                >
                  <CheckIcon :stroke-width="3" />
                </span>
                <span v-if="row.photographer.isPro" class="seal-pro">PRO</span>
              </div>
              <p class="rank-title">{{ row.photographer.title }}</p>
              <ul class="meta-strip">
                <li v-if="row.photographer.location">
                  <LocationIcon :stroke-width="2" />
                  <span>{{ row.photographer.location }}</span>
                </li>
                <li v-if="row.photographer.rating > 0">
                  <StarIcon class="star" />
                  <span>{{ row.photographer.rating.toFixed(1) }}</span>
                </li>
                <li
                  v-if="row.photographer.awards?.length"
                  class="meta-honor"
                  :title="row.photographer.awards.join(' · ')"
                >
                  <TrophyIcon :stroke-width="2" />
                  <span class="honor-name">
                    {{ row.photographer.awards[0] }}
                  </span>
                  <em
                    v-if="row.photographer.awards.length > 1"
                    class="honor-more"
                  >
                    +{{ row.photographer.awards.length - 1 }}
                  </em>
                </li>
                <li
                  v-if="row.photographer.equipment?.length"
                  class="meta-gear"
                  :title="row.photographer.equipment.join(' · ')"
                >
                  <LensIcon :stroke-width="2" />
                  <span>
                    {{ row.photographer.equipment.slice(0, 2).join(' · ') }}
                  </span>
                </li>
              </ul>
            </div>

            <!-- 代表作品：钉在木牌上的照片与视频，可点开查看 -->
            <div v-if="row.works.length" class="work-photos">
              <button
                v-for="(work, workIndex) in row.works"
                :key="workIndex"
                type="button"
                class="photo-pin"
                :class="{ 'is-motion': isMotionWork(work) }"
                :style="{ '--rot': `${(workIndex - 1) * 2.2}deg` }"
                :title="work.title || '查看作品'"
                :aria-label="`查看 ${row.photographer.name} 的${
                  isMotionWork(work) ? '视频' : '照片'
                } ${work.title || workIndex + 1}`"
                @click="emitPreview(row.photographer, work)"
              >
                <span class="photo-paper">
                  <LandscapeImage
                    loading="lazy"
                    :src="work.cover || work.image"
                    :alt="
                      work.title ||
                      `${row.photographer.name} 作品 ${workIndex + 1}`
                    "
                  />
                  <span
                    v-if="isMotionWork(work)"
                    class="photo-motion"
                    aria-hidden="true"
                  >
                    <PlayIcon />
                    <span v-if="work.duration">{{ work.duration }}</span>
                  </span>
                  <span class="photo-title">
                    {{ work.title || '未命名' }}
                  </span>
                </span>
                <span class="pin-tack" aria-hidden="true"></span>
              </button>
            </div>

            <!-- 里程读数 -->
            <div class="readouts">
              <div
                v-for="stat in statItems"
                :key="stat.key"
                class="readout"
                :class="{ lit: activeMetric === stat.key }"
                :aria-label="readoutLabel(row.photographer, stat)"
              >
                <span class="readout-label">
                  <component :is="stat.icon" :stroke-width="2.2" />
                  <span>{{ stat.label }}</span>
                </span>
                <span class="odometer" aria-hidden="true">
                  <span
                    v-for="(char, charIndex) in metricDigits(
                      row.photographer,
                      stat.key,
                    )"
                    :key="charIndex"
                    class="odo-cell"
                    :class="{ unit: !isDigit(char) }"
                  >
                    {{ char }}
                  </span>
                </span>
              </div>
            </div>
          </li>
        </ol>

        <div v-else class="empty-state">
          <div class="empty-icon">
            <StarIcon fill="none" :stroke-width="1.8" />
          </div>
          <p class="empty-text">暂无排行榜数据</p>
          <span class="empty-hint">里程表尚未开始记录</span>
        </div>

        <!-- 展开/收起：旋转锁扣 -->
        <div v-if="hasMore" class="expand-bay">
          <button
            type="button"
            class="expand-handle"
            :class="{ open: expanded }"
            :aria-expanded="expanded"
            aria-controls="photographer-ranking-list"
            @click="expanded = !expanded"
          >
            <span class="lock-dial" aria-hidden="true">
              <span class="lock-knob">
                <span class="lock-bar"></span>
              </span>
              <span class="lock-window"></span>
            </span>
            <span class="lever-copy">
              <strong>{{ expanded ? '收起榜单' : '展开完整榜单' }}</strong>
              <small>
                {{
                  expanded
                    ? 'CLOSE · 收起'
                    : `OPEN · TOP ${rankingRows.length} · 另有 ${
                        rankingRows.length - 5
                      } 位`
                }}
              </small>
            </span>
            <ChevronDownIcon class="handle-chevron" :stroke-width="2.4" />
          </button>
        </div>

        <footer class="console-foot" aria-hidden="true">
          <span class="foot-rule"></span>
          <span class="foot-text">
            TRAIL BOARD · 作品 / 粉丝 / 点赞 / 浏览 全站互动统计
          </span>
          <span class="foot-rule"></span>
        </footer>
      </div>

      <span class="case-glass" aria-hidden="true"></span>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { ref, computed, type Component } from 'vue';
  import { usePhotographersViewData } from '@/composables/landscape';
  import { useLandscapeDataStore } from '@/stores/landscape';
  import { parseCount } from '@/utils/landscape';
  import { rankingTabs } from '@/constants/landscape';
  import type {
    GlobalPhotographer,
    GlobalPhotographerWork,
  } from '@/typesOfPages/landscape/data';
  import CameraIcon from '@/pages/Landscape/icons/common/CameraIcon.vue';
  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import UsersIcon from '@/pages/Landscape/icons/common/UsersIcon.vue';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import EyeIcon from '@/pages/Landscape/icons/common/EyeIcon.vue';
  import StarIcon from '@/pages/Landscape/icons/common/StarIcon.vue';
  import CheckIcon from '@/pages/Landscape/icons/common/CheckIcon.vue';
  import LocationIcon from '@/pages/Landscape/icons/common/LocationIcon.vue';
  import LensIcon from '@/pages/Landscape/icons/common/LensIcon.vue';
  import ChevronDownIcon from '@/pages/Landscape/icons/common/ChevronDownIcon.vue';
  import PlayIcon from '@/pages/Landscape/icons/common/PlayIcon.vue';
  import TrophyIcon from '@/pages/Landscape/icons/components/photographers/RankingSection/TrophyIcon.vue';
  import LandscapeImage from '../../../common/LandscapeImage/index.vue';

  type RankingMetric = 'works' | 'followers' | 'likes' | 'views';
  type RankingPeriod = 'weekly' | 'monthly' | 'all';

  const emit = defineEmits<{
    preview: [
      work: GlobalPhotographerWork & {
        author?: string;
        authorId?: string;
        authorAvatar?: string;
      },
    ];
  }>();

  const rankingTabIconMap: Record<string, Component> = {
    works: ImageIcon,
    followers: UsersIcon,
    likes: ThumbUpIcon,
    views: EyeIcon,
  };

  const statItems: Array<{
    key: RankingMetric;
    label: string;
    icon: Component;
  }> = [
    { key: 'works', label: '作品', icon: ImageIcon },
    { key: 'followers', label: '粉丝', icon: UsersIcon },
    { key: 'likes', label: '点赞', icon: ThumbUpIcon },
    { key: 'views', label: '浏览', icon: EyeIcon },
  ];

  const periods: Array<{ value: RankingPeriod; label: string }> = [
    { value: 'weekly', label: '本周' },
    { value: 'monthly', label: '本月' },
    { value: 'all', label: '总榜' },
  ];

  const RANK_LIMIT = 10;
  const COLLAPSED_COUNT = 5;

  const activeMetric = ref<RankingMetric>('works');
  const activePeriod = ref<RankingPeriod>('all');
  const expanded = ref(false);

  const selectTab = (value: string) => {
    activeMetric.value = value as RankingMetric;
  };

  const selectPeriod = (value: RankingPeriod) => {
    activePeriod.value = value;
  };

  const activeTabLabel = computed(
    () =>
      rankingTabs.find((tab) => tab.value === activeMetric.value)?.label ??
      '作品数',
  );

  const activePeriodLabel = computed(
    () =>
      periods.find((period) => period.value === activePeriod.value)?.label ??
      '总榜',
  );

  const periodIndex = computed(() =>
    periods.findIndex((period) => period.value === activePeriod.value),
  );

  const { allPhotographers } = usePhotographersViewData();
  const dataStore = useLandscapeDataStore();
  const photographers = computed(() => allPhotographers());

  /**
   * 指标取值：周榜 / 月榜取该周期统计，总榜沿用摄影师累计字段，
   * 周期数据缺失时回落到累计值，避免空榜。
   */
  const metricValue = (
    photographer: GlobalPhotographer,
    key: RankingMetric,
    period: RankingPeriod = activePeriod.value,
  ): string => {
    if (period !== 'all') {
      const value = photographer.ranking?.[period]?.[key];
      if (value !== undefined && value !== null && value !== '') {
        return String(value);
      }
    }
    const total = key === 'works' ? photographer.worksCount : photographer[key];
    return String(total ?? '0');
  };

  const metricDigits = (
    photographer: GlobalPhotographer,
    key: RankingMetric,
  ): string[] => metricValue(photographer, key).split('');

  const isDigit = (char: string): boolean => /[0-9.]/.test(char);

  /** 动态作品：视频与延时走同一套播放预览 */
  const isMotionWork = (work: GlobalPhotographerWork): boolean =>
    work.type === 'video' || work.type === 'timelapse';

  /** 只有真正的视频文件才交给 <video>，图片地址不会误当视频播放 */
  const isPlayableVideo = (url?: string): boolean =>
    !!url && /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url);

  /** 摄影师的视频作品，按作者分组一次，避免每行重复遍历全部视频 */
  const videosByAuthor = computed(() => {
    const map = new Map<string, GlobalPhotographerWork[]>();
    dataStore.getAllVideos().forEach((video) => {
      if (!video.authorId) return;
      const list = map.get(video.authorId) ?? [];
      list.push({
        id: video.id,
        globalWorkId: video.id,
        type: 'video',
        title: video.title,
        image: video.poster,
        cover: video.poster,
        likes: video.likes,
        loves: video.loves,
        favorites: video.bookmarks,
        views: video.views,
        shares: video.shares,
        duration: video.duration,
        videoUrl: isPlayableVideo(video.url) ? video.url : undefined,
        postalCode: video.postalCode,
      });
      map.set(video.authorId, list);
    });
    return map;
  });

  const videosOf = (
    photographer: GlobalPhotographer,
  ): GlobalPhotographerWork[] =>
    videosByAuthor.value.get(photographer.id) ?? [];

  /**
   * 代表作：图片 2 张 + 视频 1 条（视频不足时用图片补齐），
   * 按互动排序，保证每块木牌都能同时看到照片和视频。
   */
  const worksOf = (
    photographer: GlobalPhotographer,
  ): GlobalPhotographerWork[] => {
    const stills = (photographer.worksPreview ?? [])
      .filter((work) => work.image || work.cover)
      .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0));
    const motions = videosOf(photographer).sort(
      (a, b) => (b.likes ?? 0) - (a.likes ?? 0),
    );
    const picks = motions.length
      ? [...stills.slice(0, 2), motions[0]]
      : stills.slice(0, 3);
    return picks.sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0));
  };

  const rankingRows = computed(() => {
    const metric = activeMetric.value;
    return [...photographers.value]
      .sort(
        (a, b) =>
          parseCount(metricValue(b, metric)) -
          parseCount(metricValue(a, metric)),
      )
      .slice(0, RANK_LIMIT)
      .map((photographer, index) => ({
        photographer,
        rank: index + 1,
        works: worksOf(photographer),
      }));
  });

  const displayedRows = computed(() =>
    expanded.value
      ? rankingRows.value
      : rankingRows.value.slice(0, COLLAPSED_COUNT),
  );

  const hasMore = computed(() => rankingRows.value.length > COLLAPSED_COUNT);

  const padRank = (rank: number): string => String(rank).padStart(2, '0');

  const readoutLabel = (
    photographer: GlobalPhotographer,
    stat: (typeof statItems)[number],
  ): string =>
    `${activePeriodLabel.value}${stat.label} ${metricValue(photographer, stat.key)}`;

  /** 点击木牌上的照片，交给父级打开作品预览 */
  const emitPreview = (
    photographer: GlobalPhotographer,
    work: GlobalPhotographerWork,
  ) => {
    emit('preview', {
      ...work,
      author: photographer.name,
      authorId: photographer.id,
      authorAvatar: photographer.avatar,
    });
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
