<template>
  <section
    id="photographer-all-photographers"
    ref="sectionRef"
    class="all-photographers-section"
  >
    <!-- 终稿 · 暗房接触印样（B''' 立体道具增强版）：
         外层不再有背景，标题 = 独立悬挂的「景区木框黄铜解说牌」（皮革吊带 +
         黄铜鸡眼扣 + 胡桃木框 + 蚀刻铜板 + 四角铜螺丝 + 条码编号），
         计数=铜框机械读数表；筛选=黄铜导轨上的暗色胶片分区标签，
         搜索=皮革机身 + 黄铜镜筒 + 凹屏对焦窗 + 滚花旋钮清除键，
         排序=黄铜刻度拨盘；卡片 = 一条 135 胶片接触印样：
         齿孔胶片条（F.01 大画幅可点击预览 + 蜡笔圈选 + 片边代号文字 +
         F.02/F.03 副片幅）+ 奶油色登记卡（胶带固定 + 摄影师档案 +
         档案信息条（擅长 + 创作类型）+ 取景器四格数据条 + 红色橡皮章关注按钮），
         分页=印样编号。 -->
    <div class="darkroom-sheet">
      <div class="section-header">
        <!-- 标题铭牌：整块木框铜牌独立成一件悬挂道具 -->
        <div class="title-signboard">
          <span class="sign-hanger" aria-hidden="true"></span>
          <span class="hanger-eyelet eyelet-l" aria-hidden="true"></span>
          <span class="hanger-eyelet eyelet-r" aria-hidden="true"></span>
          <div class="sign-frame">
            <span class="frame-screw screw-tl" aria-hidden="true"></span>
            <span class="frame-screw screw-tr" aria-hidden="true"></span>
            <span class="frame-screw screw-bl" aria-hidden="true"></span>
            <span class="frame-screw screw-br" aria-hidden="true"></span>
            <div class="sign-plate">
              <h2 class="section-title">
                <span class="title-medallion">
                  <CameraIcon :stroke-width="2.2" />
                </span>
                所有摄影师
              </h2>
              <p class="section-desc">
                发现全球优秀摄影师，探索精彩作品 ·
                每一卷底片都藏着一段追光的故事
              </p>
              <div class="plate-footer">
                <span class="plate-barcode" aria-hidden="true"></span>
                <span class="plate-code">
                  ARCHIVE NO.06 · ALL PHOTOGRAPHERS
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="header-right">
          <div class="sheet-counter">
            <span class="counter-lens">
              <UsersIcon :stroke-width="2.2" />
            </span>
            <span class="counter-readout">
              <span class="counter-label">ON FILE · 在册</span>
              <span class="counter-value" aria-live="polite">
                显示 {{ startIndex }}-{{ endIndex }} /
                {{ filteredPhotographers.length }} 位
              </span>
            </span>
          </div>
        </div>
      </div>

      <!-- 工具栏：地图板图钉地名分类 + 地图皮夹检索 + 刻度拨盘排序 -->
      <div class="filter-container">
        <div class="filter-left">
          <div class="filter-rail">
            <span class="rail-screw rail-screw-l" aria-hidden="true"></span>
            <span class="rail-screw rail-screw-r" aria-hidden="true"></span>
            <div class="filter-tabs">
              <button
                v-for="tag in visibleFilterTags"
                :key="tag.id"
                :class="['filter-tab', { active: selectedTag === tag.id }]"
                :style="getTagStyle(tag.id)"
                :aria-pressed="selectedTag === tag.id"
                @click="selectedTag = tag.id"
              >
                <span v-if="tag.id === 'all'" class="tab-icon">
                  <CameraIcon :stroke-width="2.2" />
                </span>
                <span class="tab-label">{{ tag.name }}</span>
                <span v-if="tag.count" class="tab-count">{{ tag.count }}</span>
              </button>
              <button
                v-if="hasMoreTags"
                class="filter-tab more-btn"
                :class="{ 'is-open': showAllTags }"
                :aria-expanded="showAllTags"
                @click="showAllTags = !showAllTags"
              >
                <span class="tab-icon">
                  <component
                    :is="showAllTags ? ChevronUpIcon : ChevronDownIcon"
                    :stroke-width="2.2"
                  />
                </span>
                <span class="tab-label">
                  {{ showAllTags ? '收起' : '更多' }}
                </span>
              </button>
            </div>
          </div>
        </div>
        <div class="filter-right">
          <div
            ref="searchBoxRef"
            class="search-box"
            :class="{ 'is-pending': isSearchPending }"
          >
            <button
              class="search-lens"
              type="button"
              aria-label="搜索"
              @click="commitSearch"
            >
              <SearchIcon :stroke-width="2.2" />
            </button>
            <span class="search-screen">
              <input
                ref="searchInputRef"
                v-model="searchQuery"
                type="text"
                placeholder="搜索地点 / 摄影师…"
                aria-label="搜索摄影师、地点或擅长领域"
                autocomplete="off"
                spellcheck="false"
                @focus="handleSearchFocus"
                @blur="handleSearchBlur"
                @input="handleSearch"
                @keydown.enter.prevent="commitSearch"
                @keydown.esc="handleSearchEsc"
              />
            </span>
            <button
              v-if="searchQuery"
              class="clear-btn"
              type="button"
              aria-label="清空搜索"
              @mousedown.prevent
              @click="clearSearchInput"
            >
              <span class="knob-face">
                <CloseIcon :stroke-width="2.6" />
              </span>
            </button>

            <!-- 检索建议面板：搜索历史 + 关键词 -->
            <transition name="search-panel">
              <div
                v-if="showSearchPanel"
                class="search-panel"
                role="listbox"
                aria-label="搜索建议"
                @mousedown.prevent
              >
                <div
                  v-if="!searchQuery.trim() && searchHistory.length"
                  class="panel-block"
                >
                  <div class="panel-head">
                    <span class="panel-title">
                      <ClockIcon :stroke-width="2.2" />
                      搜索历史
                    </span>
                    <button
                      class="panel-clear"
                      type="button"
                      @click="clearHistory"
                    >
                      清空
                    </button>
                  </div>
                  <div class="history-chips">
                    <span
                      v-for="item in searchHistory"
                      :key="item"
                      class="history-chip"
                    >
                      <button
                        class="chip-main"
                        type="button"
                        @click="applyKeyword(item)"
                      >
                        {{ item }}
                      </button>
                      <button
                        class="chip-del"
                        type="button"
                        :aria-label="`删除历史 ${item}`"
                        @click="removeHistory(item)"
                      >
                        <CloseIcon :stroke-width="2.8" />
                      </button>
                    </span>
                  </div>
                </div>

                <div v-if="keywordList.length" class="panel-block">
                  <div class="panel-head">
                    <span class="panel-title">
                      <SearchIcon :stroke-width="2.2" />
                      {{ searchQuery.trim() ? '匹配关键词' : '热门关键词' }}
                    </span>
                    <span class="panel-count">{{ keywordList.length }}</span>
                  </div>
                  <ul class="keyword-list">
                    <li v-for="kw in keywordList" :key="kw">
                      <button
                        class="keyword-row"
                        type="button"
                        @click="applyKeyword(kw)"
                      >
                        <span class="row-lens">
                          <SearchIcon :stroke-width="2.4" />
                        </span>
                        <span class="row-text">{{ kw }}</span>
                        <span class="row-arrow">
                          <ChevronRightIcon :stroke-width="2.4" />
                        </span>
                      </button>
                    </li>
                  </ul>
                </div>

                <div class="panel-foot">
                  <span class="foot-key">ENTER</span>
                  <span>搜索</span>
                  <span class="foot-sep">·</span>
                  <span class="foot-key">ESC</span>
                  <span>关闭</span>
                </div>
              </div>
            </transition>
          </div>
          <div
            ref="sortDropdownRef"
            :class="['sort-dropdown', { open: showSortMenu }]"
          >
            <button
              ref="sortBtnRef"
              class="sort-btn"
              type="button"
              aria-haspopup="listbox"
              :aria-expanded="showSortMenu"
              @click="showSortMenu = !showSortMenu"
              @keydown.esc="closeSortMenu"
            >
              <span class="sort-dial">
                <SortIcon :stroke-width="2.2" />
              </span>
              <span class="sort-label">{{ currentSortLabel }}</span>
              <span class="sort-caret">
                <ChevronDownIcon class="arrow" :stroke-width="2.6" />
              </span>
            </button>
            <div
              v-if="showSortMenu"
              class="sort-menu"
              role="listbox"
              aria-label="排序方式"
            >
              <span class="menu-title">印样规程 · SORT ORDER</span>
              <button
                v-for="sort in sortOptions"
                :key="sort.value"
                :class="['sort-option', { active: sortBy === sort.value }]"
                type="button"
                role="option"
                :aria-selected="sortBy === sort.value"
                @click="selectSort(sort.value)"
              >
                <span>{{ sort.label }}</span>
                <CheckIcon v-if="sortBy === sort.value" :stroke-width="2.4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 印样网格：暗房里一条条接触印样 -->
      <div class="photographers-container grid">
        <article
          v-for="(photographer, index) in paginatedPhotographers"
          :key="photographer.id"
          class="photographer-card contact-card"
          :style="{ '--delay': `${index * 0.05}s` }"
        >
          <!-- 作品区：景区木质展墙，三张明信片钉在木牌上，木牌与信息卡用胶带黏在一起 -->
          <div
            class="film-strip"
            :data-plate="`SCENIC WALL · F.01${
              cardWorks(photographer).length > 1
                ? `–F.0${Math.min(cardWorks(photographer).length, 3)}`
                : ''
            }`"
          >
            <template v-if="cardWorks(photographer).length > 0">
              <div
                class="frame frame-main"
                :title="cardWorks(photographer)[0].title || '查看作品'"
                role="button"
                tabindex="0"
                :aria-label="`查看 ${photographer.name} 的${workTypeLabel(cardWorks(photographer)[0].type)}作品`"
                @click="openWork(photographer, cardWorks(photographer)[0])"
                @keydown.enter.prevent="
                  openWork(photographer, cardWorks(photographer)[0])
                "
                @keydown.space.prevent="
                  openWork(photographer, cardWorks(photographer)[0])
                "
              >
                <LandscapeImage
                  loading="lazy"
                  :src="cardWorks(photographer)[0].image"
                  :alt="
                    cardWorks(photographer)[0].title ||
                    `代表作 · ${photographer.name}`
                  "
                />
                <span class="frame-type">
                  {{ workTypeLabel(cardWorks(photographer)[0].type) }}
                </span>
                <span
                  v-if="cardWorks(photographer)[0].type === 'video'"
                  class="frame-play"
                  aria-hidden="true"
                >
                  <PlayIcon />
                </span>
                <span class="frame-code">F.01</span>
              </div>

              <div v-if="cardWorks(photographer).length > 1" class="frame-row">
                <div
                  v-for="(work, i) in cardWorks(photographer).slice(1, 3)"
                  :key="work.id || i"
                  class="frame frame-sub"
                  role="button"
                  tabindex="0"
                  :title="work.title || '查看作品'"
                  :aria-label="`查看 ${photographer.name} 的${workTypeLabel(work.type)}作品`"
                  @click="openWork(photographer, work)"
                  @keydown.enter.prevent="openWork(photographer, work)"
                  @keydown.space.prevent="openWork(photographer, work)"
                >
                  <LandscapeImage
                    loading="lazy"
                    :src="work.image"
                    :alt="work.title || `底片 · ${photographer.name}`"
                  />
                  <span class="frame-type">{{ workTypeLabel(work.type) }}</span>
                  <span
                    v-if="work.type === 'video'"
                    class="frame-play is-small"
                    aria-hidden="true"
                  >
                    <PlayIcon />
                  </span>
                  <span class="frame-code">F.0{{ i + 2 }}</span>
                </div>
              </div>
            </template>
          </div>

          <!-- 登记卡：被两只榉木小夹夹在木牌下方的奶油色档案卡 -->
          <div class="record-card">
            <span class="paper-pin paper-pin-l" aria-hidden="true"></span>
            <span class="paper-pin paper-pin-r" aria-hidden="true"></span>
            <!-- 黄铜立式夹：把登记卡夹在木牌上 -->
            <span class="card-clip" aria-hidden="true"></span>

            <div class="record-head">
              <div class="avatar-wrapper">
                <LandscapeImage
                  loading="lazy"
                  :src="photographer.avatar"
                  :alt="photographer.name"
                  class="avatar"
                  variant="avatar"
                />
              </div>
              <div class="record-id">
                <div class="name-row">
                  <h3 class="name">{{ photographer.name }}</h3>
                  <div class="badges">
                    <span v-if="photographer.verified" class="badge verified">
                      <VerifiedBadgeIcon :stroke-width="2.2" />
                    </span>
                    <span v-if="photographer.isPro" class="badge pro">PRO</span>
                    <span v-if="photographer.isOnline" class="badge online">
                      在线
                    </span>
                  </div>
                </div>
                <p class="card-title">{{ photographer.title }}</p>
                <p v-if="photographer.location" class="card-loc">
                  <LocationIcon :stroke-width="2.2" />
                  <span>{{ photographer.location }}</span>
                </p>
              </div>
            </div>

            <!-- 档案备注：bio -->
            <p
              v-if="photographer.bio"
              class="record-note"
              :title="photographer.bio"
            >
              {{ photographer.bio }}
            </p>

            <!-- 档案信息模块：擅长领域 + 创作类型合并为一条，只留必要信息 -->
            <div
              v-if="photographer.tags?.length || photographer.workTypes?.length"
              class="record-meta"
            >
              <div v-if="photographer.tags?.length" class="meta-specialty">
                <span class="meta-label">擅长</span>
                <span
                  v-for="tag in photographer.tags.slice(0, 3)"
                  :key="tag"
                  class="specialty-chip"
                  role="button"
                  tabindex="0"
                  @click="selectedTag = tag"
                  @keydown.enter.prevent="selectedTag = tag"
                >
                  {{ tag }}
                </span>
              </div>
              <div v-if="photographer.workTypes?.length" class="meta-types">
                <span
                  v-for="typeId in photographer.workTypes.slice(0, 4)"
                  :key="typeId"
                  class="type-chip"
                  :style="{ '--type-color': getWorkTypeColor(typeId) }"
                  :title="getWorkTypeName(typeId)"
                >
                  <component
                    :is="workTypeIconMap[typeId] || CameraIcon"
                    :stroke-width="2.2"
                  />
                </span>
              </div>
            </div>

            <!-- 取景器数据条：获赞 / 粉丝 / 浏览 / 作品 四项并排 -->
            <div class="record-stats">
              <div class="vf-cell">
                <span class="vf-label">获赞</span>
                <b class="vf-value">
                  {{
                    formatCount(
                      interactionStore.getCount(getPhotographerId(photographer))
                        .likes,
                    )
                  }}
                </b>
              </div>
              <div class="vf-cell">
                <span class="vf-label">粉丝</span>
                <b class="vf-value">
                  {{
                    formatCount(
                      interactionStore.getCount(getPhotographerId(photographer))
                        .followers,
                    )
                  }}
                </b>
              </div>
              <div class="vf-cell">
                <span class="vf-label">浏览</span>
                <b class="vf-value">
                  {{
                    formatCount(
                      interactionStore.getCount(getPhotographerId(photographer))
                        .views,
                    )
                  }}
                </b>
              </div>
              <div class="vf-cell">
                <span class="vf-label">作品</span>
                <b class="vf-value">
                  {{ photographer.worksCount ?? photographer.works ?? 0 }}
                </b>
              </div>
            </div>

            <!-- 操作行：红章关注 + 点赞 -->
            <div class="record-actions">
              <button
                class="action-btn stamp-btn"
                :class="{ following: getFollowingState(photographer) }"
                @click="handleFollow(photographer)"
              >
                <UserPlusIcon
                  v-if="!getFollowingState(photographer)"
                  :stroke-width="2.2"
                />
                <CheckIcon v-else :stroke-width="2.2" />
                <span>
                  {{ getFollowingState(photographer) ? '已关注' : '关注' }}
                </span>
              </button>
              <button
                class="action-btn secondary like-btn"
                :class="{
                  active: interactionStore.isLiked(
                    getPhotographerId(photographer),
                  ),
                }"
                @click="toggleLike(photographer)"
              >
                <ThumbUpIcon
                  class="like-icon"
                  :filled="
                    interactionStore.isLiked(getPhotographerId(photographer))
                  "
                  :stroke-width="2.5"
                />
              </button>
            </div>
          </div>
        </article>
      </div>

      <nav
        v-if="totalPages > 1"
        class="pagination-container"
        aria-label="摄影师分页"
      >
        <button
          class="pagination-btn prev"
          type="button"
          aria-label="上一页"
          :disabled="currentPage === 1"
          @click="prevPage"
        >
          <ChevronLeftIcon />
          <span>上一页</span>
        </button>
        <div class="pagination-numbers">
          <template v-for="page in visiblePages" :key="page">
            <span
              v-if="page === '...'"
              class="page-number ellipsis"
              aria-hidden="true"
            >
              …
            </span>
            <button
              v-else
              type="button"
              :class="['page-number', { active: currentPage === page }]"
              :aria-label="`第 ${page} 页`"
              :aria-current="currentPage === page ? 'page' : undefined"
              @click="goToPage(page as number)"
            >
              {{ page }}
            </button>
          </template>
        </div>
        <button
          class="pagination-btn next"
          type="button"
          aria-label="下一页"
          :disabled="currentPage === totalPages"
          @click="nextPage"
        >
          <span>下一页</span>
          <ChevronRightIcon />
        </button>
      </nav>

      <div
        v-if="filteredPhotographers.length === 0"
        class="empty-state"
        role="status"
      >
        <!-- 暗房空印样台：透镜 + 光锥 + 未曝光的相纸 -->
        <div class="blank-stage" aria-hidden="true">
          <span class="stage-beam"></span>
          <span class="blank-sheet">
            <span class="sheet-perf top"></span>
            <span class="sheet-perf bottom"></span>
            <span class="sheet-stamp">
              <SearchIcon :stroke-width="2.4" />
            </span>
            <span class="sheet-mark">NO CONTACT PRINT</span>
            <span class="sheet-gloss"></span>
          </span>
          <span class="blank-lens">
            <span class="lens-rim"></span>
            <span class="lens-glint"></span>
          </span>
          <span class="stage-dust dust-a"></span>
          <span class="stage-dust dust-b"></span>
          <span class="stage-dust dust-c"></span>
        </div>

        <h3>未找到摄影师</h3>
        <p v-if="appliedQuery">
          暗房里没有「{{ appliedQuery }}」的印样，换个关键词再试
        </p>
        <p v-else>当前筛选条件下没有在册摄影师</p>

        <div v-if="emptySuggestTags.length" class="empty-suggests">
          <span class="suggests-label">换个题材看看</span>
          <div class="suggests-list">
            <button
              v-for="tag in emptySuggestTags"
              :key="tag.id"
              class="suggest-chip"
              type="button"
              @click="applySuggestTag(tag.id)"
            >
              {{ tag.name }}
              <span class="chip-count">{{ tag.count }}</span>
            </button>
          </div>
        </div>

        <div class="empty-actions">
          <button
            v-if="appliedQuery"
            class="reset-btn"
            type="button"
            @click="clearSearchOnly"
          >
            清空搜索词
          </button>
          <button
            class="reset-btn"
            :class="{ ghost: Boolean(appliedQuery) }"
            type="button"
            @click="resetFilters"
          >
            重置全部筛选
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import {
    ref,
    computed,
    watch,
    onMounted,
    onUnmounted,
    onActivated,
    nextTick,
    type Component,
  } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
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

  import {
    workTypes,
    workTypeIcons,
    workTypeLabels,
    sortOptions as sortOptionsData,
  } from '@/constants/landscape';
  import { usePhotographersViewData } from '@/composables/landscape';
  import { useSearchSuggestions } from '@/composables/landscape/useSearchSuggestions';
  import ThumbUpIcon from '@/pages/Landscape/icons/common/ThumbUpIcon.vue';
  import SearchIcon from '@/pages/Landscape/icons/common/SearchIcon.vue';
  import CloseIcon from '@/pages/Landscape/icons/common/CloseIcon.vue';
  import CheckIcon from '@/pages/Landscape/icons/common/CheckIcon.vue';
  import ChevronDownIcon from '@/pages/Landscape/icons/common/ChevronDownIcon.vue';
  import LandscapeImage from '../../../common/LandscapeImage/index.vue';
  import ChevronUpIcon from '@/pages/Landscape/icons/common/ChevronUpIcon.vue';
  import ChevronLeftIcon from '@/pages/Landscape/icons/common/ChevronLeftIcon.vue';
  import ChevronRightIcon from '@/pages/Landscape/icons/common/ChevronRightIcon.vue';

  import UsersIcon from '@/pages/Landscape/icons/common/UsersIcon.vue';
  import UserPlusIcon from '@/pages/Landscape/icons/common/UserPlusIcon.vue';
  import LocationIcon from '@/pages/Landscape/icons/common/LocationIcon.vue';
  import SortIcon from '@/pages/Landscape/icons/components/photographers/AllPhotographers/SortIcon.vue';
  import VerifiedBadgeIcon from '@/pages/Landscape/icons/components/photographers/AllPhotographers/VerifiedBadgeIcon.vue';
  import CameraIcon from '@/pages/Landscape/icons/common/CameraIcon.vue';
  import VideoIcon from '@/pages/Landscape/icons/common/VideoIcon.vue';
  import BookIcon from '@/pages/Landscape/icons/common/BookIcon.vue';
  import PanoramaIcon from '@/pages/Landscape/icons/common/PanoramaIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';
  import AerialIcon from '@/pages/Landscape/icons/common/AerialIcon.vue';
  import SparkleIcon from '@/pages/Landscape/icons/common/SparkleIcon.vue';
  import StarIcon from '@/pages/Landscape/icons/common/StarIcon.vue';
  import RainbowIcon from '@/pages/Landscape/icons/common/RainbowIcon.vue';
  import PlayIcon from '@/pages/Landscape/icons/common/PlayIcon.vue';

  import type { Photographer } from '@/typesOfPages/landscape';

  const workTypeIconMap: Record<string, Component> = {
    photo: CameraIcon,
    video: VideoIcon,
    guide: BookIcon,
    panorama: PanoramaIcon,
    timelapse: ClockIcon,
    aerial: AerialIcon,
    longexp: SparkleIcon,
    startrail: StarIcon,
    hdr: RainbowIcon,
  };

  const emit = defineEmits<{
    'toggle-follow': [photographer: Photographer];
    preview: [
      data: {
        image?: string;
        author?: string;
        authorId?: string;
        authorAvatar?: string;
        id?: string;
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
      },
    ];
  }>();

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

  const route = useRoute();
  const router = useRouter();

  const queryString = (value: unknown): string => {
    if (Array.isArray(value)) return String(value[0] ?? '');
    return typeof value === 'string' ? value : '';
  };

  const sortOptions = sortOptionsData;
  const sortValues = sortOptions.map((opt) => opt.value);

  const normalizePage = (value: unknown): number => {
    const page = Number.parseInt(queryString(value), 10);
    return Number.isFinite(page) && page > 0 ? page : 1;
  };

  // 初始状态直接取自 URL，刷新 / 分享链接 / 前进后退都能还原
  const selectedTag = ref(queryString(route.query.tag) || 'all');
  // 输入框里的草稿词：只影响建议，不参与筛选
  const searchQuery = ref(queryString(route.query.q));
  // 已确认的关键词：回车、点击建议、点击搜索键后才会更新，列表只看它
  const appliedQuery = ref(queryString(route.query.q));
  const sortBy = ref(
    sortValues.includes(queryString(route.query.sort))
      ? queryString(route.query.sort)
      : 'default',
  );
  const currentPage = ref(normalizePage(route.query.page));
  const itemsPerPage = ref(12);
  const showSortMenu = ref(false);
  const showSearchPanel = ref(false);
  const searchHistory = ref<string[]>([]);

  const sectionRef = ref<HTMLElement | null>(null);
  const sortBtnRef = ref<HTMLElement | null>(null);
  let syncingFromRoute = false;

  const sortDropdownRef = ref<HTMLElement | null>(null);

  const searchBoxRef = ref<HTMLElement | null>(null);

  const searchInputRef = ref<HTMLInputElement | null>(null);

  const handleClickOutside = (e: MouseEvent) => {
    const target = e.target as Node;
    if (sortDropdownRef.value && !sortDropdownRef.value.contains(target)) {
      showSortMenu.value = false;
    }
    if (searchBoxRef.value && !searchBoxRef.value.contains(target)) {
      showSearchPanel.value = false;
    }
  };

  const { allPhotographers } = usePhotographersViewData();
  const photographers = computed(() => allPhotographers());

  const dataStore = useLandscapeDataStore();

  // ---------- 检索建议：搜索历史 + 关键词 ----------
  const SEARCH_HISTORY_KEY = 'landscape:photographers:search-history';
  const SEARCH_HISTORY_MAX = 6;

  const { suggestions, updateSuggestions } = useSearchSuggestions();

  const readSearchHistory = () => {
    try {
      const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item): item is string => typeof item === 'string')
        .slice(0, SEARCH_HISTORY_MAX);
    } catch {
      return [];
    }
  };

  const writeSearchHistory = () => {
    try {
      localStorage.setItem(
        SEARCH_HISTORY_KEY,
        JSON.stringify(searchHistory.value),
      );
    } catch {
      // 隐私模式等场景写不进去就只保留内存态
    }
  };

  const pushSearchHistory = (keyword: string) => {
    const value = keyword.trim();
    if (!value) return;
    searchHistory.value = [
      value,
      ...searchHistory.value.filter((item) => item !== value),
    ].slice(0, SEARCH_HISTORY_MAX);
    writeSearchHistory();
  };

  const removeHistory = (keyword: string) => {
    searchHistory.value = searchHistory.value.filter(
      (item) => item !== keyword,
    );
    writeSearchHistory();
  };

  const clearHistory = () => {
    searchHistory.value = [];
    writeSearchHistory();
  };

  // 未输入时给热门关键词：取摄影师题材与所在地里出现最多的词
  const hotKeywords = computed(() => {
    const counter = new Map<string, number>();
    const bump = (value?: string) => {
      const key = value?.trim();
      if (!key) return;
      counter.set(key, (counter.get(key) || 0) + 1);
    };
    photographers.value.forEach((photographer) => {
      photographer.tags?.forEach(bump);
      bump(photographer.location);
    });
    return [...counter.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name]) => name);
  });

  const keywordList = computed(() =>
    searchQuery.value.trim()
      ? suggestions.value.slice(0, 6)
      : hotKeywords.value,
  );

  // 草稿词与已确认词不一致时，搜索键亮起，提示需要确认
  const isSearchPending = computed(
    () => searchQuery.value.trim() !== appliedQuery.value,
  );

  const handleSearchFocus = () => {
    showSearchPanel.value = true;
    updateSuggestions(searchQuery.value);
  };

  // 面板只跟随聚焦状态：失焦即收起
  const handleSearchBlur = () => {
    showSearchPanel.value = false;
  };

  const blurSearchInput = () => {
    searchInputRef.value?.blur();
    showSearchPanel.value = false;
  };

  const handleSearchEsc = () => {
    blurSearchInput();
  };

  const applyKeyword = (keyword: string) => {
    searchQuery.value = keyword;
    appliedQuery.value = keyword;
    pushSearchHistory(keyword);
    updateSuggestions(keyword);
    currentPage.value = 1;
    // 确认后主动失焦：既让面板自然收起，也不挡住筛选结果
    blurSearchInput();
  };

  // 确认搜索：列表、历史、URL 一起更新
  const commitSearch = () => {
    const value = searchQuery.value.trim();
    appliedQuery.value = value;
    if (value) pushSearchHistory(value);
    currentPage.value = 1;
    blurSearchInput();
  };

  // 清空：输入框与已生效的搜索词一起清掉，列表立即复原
  const clearSearchInput = () => {
    searchQuery.value = '';
    appliedQuery.value = '';
    updateSuggestions('');
    currentPage.value = 1;
    showSearchPanel.value = true;
  };

  interface CardWork {
    id?: string | number;
    image: string;
    title?: string;
    type: 'photo' | 'video';
    likes?: number;
    views?: number;
    duration?: string;
    videoUrl?: string;
  }

  /** 只有真实视频文件才交给播放器，图片地址不误判 */
  const isPlayableVideo = (url?: string): boolean =>
    !!url && /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url);

  const toCardWork = (work: unknown): CardWork | null => {
    if (typeof work === 'string') return { image: work, type: 'photo' };
    if (!work || typeof work !== 'object') return null;
    const item = work as Record<string, unknown>;
    const image = item.image || item.cover || item.thumbnail;
    if (typeof image !== 'string') return null;
    return {
      id: item.id as string | number | undefined,
      image,
      title: typeof item.title === 'string' ? item.title : undefined,
      type: item.type === 'video' ? 'video' : 'photo',
      likes: typeof item.likes === 'number' ? item.likes : undefined,
      views: typeof item.views === 'number' ? item.views : undefined,
      duration: typeof item.duration === 'string' ? item.duration : undefined,
      videoUrl:
        typeof item.videoUrl === 'string' && isPlayableVideo(item.videoUrl)
          ? item.videoUrl
          : undefined,
    };
  };

  // 卡片三格作品：优先取该作者真实作品（图片 + 视频），没有则回退到静态预览
  const pickCardWorks = (photographer: Photographer): CardWork[] => {
    const author = dataStore.getWorksByAuthor(getPhotographerId(photographer));
    const images = (author.images || [])
      .map((item) =>
        toCardWork({
          id: item.id,
          image: item.thumbnail || item.url,
          title: item.title,
          type: 'photo',
          likes: item.likes,
          views: item.views,
        }),
      )
      .filter((item): item is CardWork => Boolean(item));
    const videos = (author.videos || [])
      .map((item) =>
        toCardWork({
          id: item.id,
          image: item.poster,
          title: item.title,
          type: 'video',
          likes: item.likes,
          views: item.views,
          duration: item.duration,
          videoUrl: isPlayableVideo(item.url) ? item.url : undefined,
        }),
      )
      .filter((item): item is CardWork => Boolean(item));

    const buckets = [images, videos].filter((bucket) => bucket.length > 0);
    if (buckets.length > 0) {
      const picked: CardWork[] = [];
      let cursor = 0;
      while (picked.length < 3) {
        const bucket = buckets[cursor % buckets.length];
        const next = bucket.shift();
        if (next) picked.push(next);
        cursor += 1;
        if (buckets.every((item) => item.length === 0)) break;
      }
      if (picked.length > 0) return picked;
    }

    return (photographer.worksPreview || [])
      .map(toCardWork)
      .filter((item): item is CardWork => Boolean(item))
      .slice(0, 3);
  };

  const cardWorksMap = computed(() => {
    const map = new Map<string, CardWork[]>();
    photographers.value.forEach((photographer) => {
      map.set(getPhotographerId(photographer), pickCardWorks(photographer));
    });
    return map;
  });

  const cardWorks = (photographer: Photographer): CardWork[] => {
    return cardWorksMap.value.get(getPhotographerId(photographer)) || [];
  };

  const workTypeLabel = (type?: string) => {
    return workTypeLabels[type || 'photo'] || '照片';
  };

  onMounted(() => {
    document.addEventListener('click', handleClickOutside, true);
    searchHistory.value = readSearchHistory();
  });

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

  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside, true);
  });

  const tagColors = [
    { main: '#D4943A', light: '#FFB74D', dark: '#B4641E' },
    { main: '#F59E0B', light: '#FBBF24', dark: '#D97706' },
    { main: '#06B6D4', light: '#22D3EE', dark: '#0891B2' },
    { main: '#F43F5E', light: '#FB7185', dark: '#E11D48' },
    { main: '#10B981', light: '#34D399', dark: '#059669' },
    { main: '#8B5CF6', light: '#A78BFA', dark: '#7C3AED' },
    { main: '#3B82F6', light: '#60A5FA', dark: '#2563EB' },
    { main: '#EF4444', light: '#FCA5A5', dark: '#DC2626' },
  ];

  const hashString = (str: string): number => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  };

  const getTagStyle = (tagId: string): Record<string, string> => {
    if (tagId === 'all') return {};
    const color = tagColors[hashString(tagId) % tagColors.length];
    return {
      '--tag-color': color.main,
      '--tag-color-light': color.light,
      '--tag-color-dark': color.dark,
    };
  };

  const filterTags = computed(() => {
    const tagCountMap = new Map<string, number>();
    photographers.value.forEach((p) => {
      p.tags?.forEach((tag) => {
        tagCountMap.set(tag, (tagCountMap.get(tag) || 0) + 1);
      });
    });
    const tags = Array.from(tagCountMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ id: name, name, icon: '🏷️', count }));
    return [
      {
        id: 'all',
        name: '全部',
        icon: '📷',
        count: photographers.value.length,
      },
      ...tags,
    ];
  });

  const showAllTags = ref(false);
  const MAX_TAGS_INLINE = 6;

  const visibleFilterTags = computed(() => {
    if (showAllTags.value) {
      return filterTags.value;
    }
    return filterTags.value.slice(0, MAX_TAGS_INLINE);
  });

  const hasMoreTags = computed(() => filterTags.value.length > MAX_TAGS_INLINE);

  const workTypesList = ref(
    workTypes.map((key) => ({
      key,
      icon: workTypeIcons[key] || '📷',
      name: workTypeLabels[key] || key,
      color: '#F59E0B',
    })),
  );

  const filteredPhotographers = computed(() => {
    let result = [...photographers.value];

    if (selectedTag.value !== 'all') {
      result = result.filter(
        (p) => p.tags && p.tags.includes(selectedTag.value),
      );
    }

    if (appliedQuery.value) {
      const query = appliedQuery.value.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.title.toLowerCase().includes(query) ||
          (p.location || '').toLowerCase().includes(query) ||
          (p.specialty || '').toLowerCase().includes(query) ||
          (p.bio || '').toLowerCase().includes(query) ||
          (p.category || '').toLowerCase().includes(query) ||
          p.tags?.some((tag) => tag.toLowerCase().includes(query)) ||
          p.worksPreview?.some((work) =>
            (work.title || '').toLowerCase().includes(query),
          ),
      );
    }

    if (sortBy.value === 'works') {
      result.sort(
        (a, b) =>
          parseCount(String(b.worksCount ?? b.works ?? '0')) -
          parseCount(String(a.worksCount ?? a.works ?? '0')),
      );
    } else if (sortBy.value === 'likes') {
      result.sort((a, b) => parseCount(b.likes) - parseCount(a.likes));
    } else if (sortBy.value === 'followers') {
      result.sort((a, b) => parseCount(b.followers) - parseCount(a.followers));
    } else if (sortBy.value === 'views') {
      // 浏览口径 = 该摄影师全部作品浏览量总和，与卡片展示保持一致
      result.sort(
        (a, b) => sumWorkViews(b.worksPreview) - sumWorkViews(a.worksPreview),
      );
    }

    return result;
  });

  const totalPages = computed(() =>
    Math.ceil(filteredPhotographers.value.length / itemsPerPage.value),
  );
  const startIndex = computed(
    () => (currentPage.value - 1) * itemsPerPage.value + 1,
  );
  const endIndex = computed(() =>
    Math.min(
      currentPage.value * itemsPerPage.value,
      filteredPhotographers.value.length,
    ),
  );

  const paginatedPhotographers = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage.value;
    const end = start + itemsPerPage.value;
    return filteredPhotographers.value.slice(start, end);
  });

  const visiblePages = computed(() => {
    const pages: (number | string)[] = [];
    const total = totalPages.value;
    const current = currentPage.value;

    if (total <= 7) {
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (current > 3) {
        pages.push('...');
      }
      for (
        let i = Math.max(2, current - 1);
        i <= Math.min(total - 1, current + 1);
        i++
      ) {
        pages.push(i);
      }
      if (current < total - 2) {
        pages.push('...');
      }
      pages.push(total);
    }
    return pages;
  });

  const currentSortLabel = computed(() => {
    const option = sortOptions.find((opt) => opt.value === sortBy.value);
    return option?.label || '默认排序';
  });

  // 输入时只刷新建议，不立刻筛选列表
  const handleSearch = () => {
    updateSuggestions(searchQuery.value);
    showSearchPanel.value = true;
  };

  const selectSort = (value: string) => {
    sortBy.value = value;
    showSortMenu.value = false;
  };

  const closeSortMenu = () => {
    showSortMenu.value = false;
    sortBtnRef.value?.focus();
  };

  const openWork = (photographer: Photographer, work?: CardWork) => {
    if (!work?.image) return;
    emit('preview', {
      image: work.image,
      cover: work.image,
      title: work.title,
      type: work.type,
      likes: work.likes,
      views: work.views,
      duration: work.duration,
      videoUrl: work.videoUrl,
      id: work.id === undefined ? undefined : String(work.id),
      author: photographer.name,
      authorId: String(photographer.id),
      authorAvatar: photographer.avatar,
    });
  };

  const handleFollow = (photographer: Photographer) => {
    emit('toggle-follow', photographer);
  };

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

  const getWorkTypeName = (typeId: string) => {
    const type = workTypesList.value.find((t) => t.key === typeId);
    return type?.name || typeId;
  };

  const getWorkTypeColor = (typeId: string) => {
    const type = workTypesList.value.find((t) => t.key === typeId);
    return type?.color || '#F59E0B';
  };

  const resetFilters = () => {
    selectedTag.value = 'all';
    searchQuery.value = '';
    appliedQuery.value = '';
    sortBy.value = 'default';
    currentPage.value = 1;
  };

  // 空状态里的题材快捷入口：直接切到该题材（同时清空搜索词）
  const emptySuggestTags = computed(() =>
    filterTags.value.filter((tag) => tag.id !== 'all').slice(0, 5),
  );

  const applySuggestTag = (tagId: string) => {
    searchQuery.value = '';
    appliedQuery.value = '';
    selectedTag.value = tagId;
  };

  const prevPage = () => {
    if (currentPage.value > 1) currentPage.value--;
  };

  const nextPage = () => {
    if (currentPage.value < totalPages.value) currentPage.value++;
  };

  const goToPage = (page: number) => {
    currentPage.value = page;
  };

  const scrollToSectionTop = () => {
    sectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 把筛选状态写回 URL，保持可刷新、可分享、可前进后退
  const writeQuery = () => {
    const query: Record<string, string> = {};
    if (selectedTag.value !== 'all') query.tag = selectedTag.value;
    if (appliedQuery.value) query.q = appliedQuery.value;
    if (sortBy.value !== 'default') query.sort = sortBy.value;
    if (currentPage.value > 1) query.page = String(currentPage.value);

    const same =
      Object.keys(query).length === Object.keys(route.query).length &&
      Object.entries(query).every(
        ([key, value]) => queryString(route.query[key]) === value,
      );

    if (!same) void router.replace({ query });
  };

  const syncFromRoute = () => {
    syncingFromRoute = true;
    const tag = queryString(route.query.tag) || 'all';
    const query = queryString(route.query.q);
    const sort = queryString(route.query.sort);
    const nextSort = sortValues.includes(sort) ? sort : 'default';
    const page = normalizePage(route.query.page);

    if (selectedTag.value !== tag) selectedTag.value = tag;
    if (searchQuery.value !== query) searchQuery.value = query;
    if (appliedQuery.value !== query) appliedQuery.value = query;
    if (sortBy.value !== nextSort) sortBy.value = nextSort;
    if (currentPage.value !== page) currentPage.value = page;

    void nextTick(() => {
      syncingFromRoute = false;
    });
  };

  // 只有已确认的关键词变化才重置页码并同步 URL
  watch([selectedTag, appliedQuery, sortBy], () => {
    if (syncingFromRoute) return;
    currentPage.value = 1;
    writeQuery();
  });

  watch(currentPage, () => {
    if (!syncingFromRoute) writeQuery();
    scrollToSectionTop();
  });

  watch(
    () => [route.query.tag, route.query.q, route.query.sort, route.query.page],
    () => syncFromRoute(),
  );

  watch(totalPages, (total) => {
    if (total > 0 && currentPage.value > total) currentPage.value = total;
  });

  onActivated(() => syncFromRoute());

  const clearSearchOnly = () => {
    searchQuery.value = '';
    appliedQuery.value = '';
    currentPage.value = 1;
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
