<template>
  <Teleport to="body">
    <div
      v-if="previewWork"
      :class="['work-preview-modal', isMotion ? 'is-slideshow' : 'is-envelope']"
      @click="$emit('close')"
    >
      <div class="lightbox-frame">
        <!-- ============================================================
             视频作品 · 方案 D：老式幻灯机（幕布 + 光锥 + 机身控制台）
             ============================================================ -->
        <div v-if="isMotion" class="slide-stage" @click.stop>
          <!-- ==================== 幕布 ==================== -->
          <div class="screen-rig">
            <div class="rig-rail" aria-hidden="true">
              <span class="rail-cord is-l"></span>
              <span class="rail-cord is-r"></span>
              <span class="rail-bar"></span>
            </div>

            <div class="screen-frame">
              <div class="screen-img">
                <LandscapeImage
                  v-if="isImageType"
                  loading="lazy"
                  :src="previewWork.cover || previewWork.image"
                  alt="作品预览"
                />

                <div v-else-if="isMotion" class="screen-video">
                  <video
                    v-if="hasPlayableVideo"
                    class="screen-video-el"
                    :src="previewWork.videoUrl"
                    :poster="previewWork.cover || previewWork.image"
                    controls
                    autoplay
                    playsinline
                  ></video>
                  <template v-else>
                    <LandscapeImage
                      loading="lazy"
                      :src="previewWork.cover || previewWork.image"
                      alt="作品预览"
                    />
                    <div class="screen-play">
                      <span class="play-ring"></span>
                      <span class="play-disc">
                        <PlayIcon class="play-icon" />
                      </span>
                    </div>
                  </template>
                </div>

                <div v-else-if="workType === 'aerial'" class="screen-aerial">
                  <LandscapeImage
                    loading="lazy"
                    :src="previewWork.cover || previewWork.image"
                    alt="作品预览"
                  />
                </div>

                <LandscapeImage
                  v-else
                  loading="lazy"
                  :src="previewWork.cover || previewWork.image"
                  alt="作品预览"
                />

                <span class="screen-weave" aria-hidden="true"></span>
                <span class="screen-wash" aria-hidden="true"></span>

                <!-- 延时 / 航拍：幕布角标 -->
                <span
                  v-if="workType === 'timelapse'"
                  class="screen-tag is-timelapse"
                >
                  <ClockIcon />
                  <span>延时摄影</span>
                </span>
                <span
                  v-else-if="workType === 'aerial'"
                  class="screen-tag is-aerial"
                >
                  <AerialIcon />
                  <span>航拍视角</span>
                </span>
                <span
                  v-else-if="workType === 'video'"
                  class="screen-tag is-video"
                >
                  <PlayIcon />
                  <span>视频作品</span>
                </span>
              </div>

              <!-- 幕布下沿的字幕条 -->
              <div class="screen-caption">
                <div class="cap-l">
                  <span class="cap-title">
                    {{ previewWork.title || '精选作品' }}
                  </span>
                  <span class="cap-sub">
                    <span v-if="previewWork.author">
                      {{ previewWork.author }}
                    </span>
                    <span
                      v-if="previewWork.author && previewWork.location"
                      class="cap-dot"
                    ></span>
                    <span v-if="previewWork.location">
                      {{ previewWork.location }}
                    </span>
                  </span>
                </div>
                <div class="cap-r">
                  <span v-if="isMotion && previewWork.duration" class="cap-dur">
                    {{ previewWork.duration }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- ==================== 光锥 ==================== -->
          <div class="beam" aria-hidden="true">
            <span class="beam-cone"></span>
            <span class="beam-core"></span>
            <span class="dust is-1"></span>
            <span class="dust is-2"></span>
            <span class="dust is-3"></span>
            <span class="dust is-4"></span>
            <span class="dust is-5"></span>
          </div>

          <!-- ==================== 放映机 ==================== -->
          <div class="projector" aria-hidden="true">
            <span class="proj-reel is-a">
              <span class="reel-spokes"></span>
            </span>
            <span class="proj-reel is-b">
              <span class="reel-spokes"></span>
            </span>
            <span class="proj-body"></span>
            <span class="proj-vents"></span>
            <span class="proj-lamp"></span>
            <span class="proj-lens"><span class="lens-glass"></span></span>
            <span class="proj-badge">幻灯放映机</span>
          </div>

          <!-- ==================== 控制台 ==================== -->
          <div class="console">
            <div class="console-plate">
              <span class="plate-kicker">幻灯片 {{ slideNo }}</span>
              <span class="plate-spec">
                {{ workTypeConfig.name }} ·
                {{ previewWork.duration || '放映中' }}
              </span>
              <span class="plate-loaded">装片 {{ slideDate }}</span>
            </div>

            <div class="console-keys">
              <button
                type="button"
                :class="['pj-key', 'like', { active: isLiked }]"
                aria-label="点赞"
                :aria-pressed="isLiked"
                @click="handleToggleLike"
              >
                <ThumbUpIcon :filled="isLiked" />
                <span class="key-count">
                  {{ formatNumber(getCount().likes) }}
                </span>
              </button>
              <button
                type="button"
                :class="['pj-key', 'love', { active: isLoved }]"
                aria-label="喜爱"
                :aria-pressed="isLoved"
                @click="handleToggleLove"
              >
                <HeartIcon :filled="isLoved" />
                <span class="key-count">
                  {{ formatNumber(getCount().loves) }}
                </span>
              </button>
              <button
                type="button"
                :class="['pj-key', 'bookmark', { active: isFavorited }]"
                aria-label="收藏"
                :aria-pressed="isFavorited"
                @click="handleToggleFavorite"
              >
                <BookmarkIcon :filled="isFavorited" />
                <span class="key-count">
                  {{ formatNumber(getCount().favorites) }}
                </span>
              </button>
              <button
                type="button"
                class="pj-key share"
                aria-label="分享"
                @click="handleShare"
              >
                <ShareIcon />
                <span class="key-count">
                  {{ formatNumber(getCount().shares) }}
                </span>
              </button>
              <button
                type="button"
                class="pj-key download"
                aria-label="下载"
                @click="handleDownload"
              >
                <DownloadIcon />
                <span class="key-count" aria-hidden="true"></span>
              </button>
            </div>
          </div>

          <!-- 关闭：电源钮 -->
          <button
            type="button"
            class="pj-close"
            aria-label="关闭预览"
            @click="$emit('close')"
          >
            <CloseIcon />
          </button>
        </div>

        <div v-else class="envelope-stage" @click.stop>
          <!-- ==================== 上盖：翻到背后翘起 ==================== -->
          <div class="env-flap" aria-hidden="true"></div>

          <!-- ==================== 照片：整张，从封口里抽出来 ==================== -->
          <div class="env-photo">
            <div class="env-photo-paper">
              <LandscapeImage
                loading="lazy"
                :src="previewWork.cover || previewWork.image"
                alt="作品预览"
              />
              <span class="env-glare" aria-hidden="true"></span>

              <!-- 邮戳：圆戳后拖着三道波纹销印 -->
              <span class="env-postmark" aria-hidden="true">
                <span class="postmark-inner">
                  <span class="postmark-loc">
                    <span
                      v-for="(line, li) in postmarkLines"
                      :key="`pm-${li}`"
                      class="postmark-line"
                    >
                      {{ line }}
                    </span>
                  </span>
                  <span class="postmark-rule"></span>
                  <span class="postmark-date">{{ stampDate }}</span>
                </span>
                <span class="postmark-waves"></span>
              </span>

              <!-- 航拍：照片左上角的小标签（延时走幻灯机分支，不在这里） -->
              <span v-if="workType === 'aerial'" class="env-tag is-aerial">
                <AerialIcon />
                <span>航拍视角</span>
              </span>
            </div>
          </div>

          <!-- ==================== 前片：信封正面，真的能写信的那种 ==================== -->
          <div class="env-body">
            <!-- 侧面折片与底折压出来的褶痕 -->
            <svg
              class="env-seams"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 70 L24 100" />
              <path d="M100 70 L76 100" />
              <path class="is-hi" d="M0 71.6 L24 100" />
              <path class="is-hi" d="M100 71.6 L76 100" />
            </svg>

            <!-- 信封底折：前片下缘压出来的一条厚纸边 -->
            <span class="env-bottom-edge" aria-hidden="true"></span>

            <!-- 左右侧折：两层纸压出的斜三角 -->
            <span class="env-fold is-left" aria-hidden="true"></span>
            <span class="env-fold is-right" aria-hidden="true"></span>

            <!-- 左上：拍摄地邮编，按地区真实位数分格 -->
            <div class="env-zip" :title="postCodeHint">
              <span class="zip-cap">拍摄地邮编</span>
              <span class="zip-row" :aria-label="postCodeHint">
                <span
                  v-for="(digit, di) in postCode"
                  :key="`zip-${di}`"
                  class="zip-cell"
                >
                  {{ digit }}
                </span>
              </span>
            </div>

            <!-- 中部：三条书写线，标签按内容本义写，不套信封收寄件人的名目 -->
            <div class="env-address">
              <div class="env-line">
                <span class="line-text is-loc">
                  {{ previewWork.location || '旅途中寄出' }}
                </span>
                <span class="line-cap">拍摄地</span>
              </div>

              <div class="env-line is-name">
                <span class="line-text">
                  {{ previewWork.author || '匿名旅人' }}
                </span>
                <span class="line-cap">摄影师</span>
              </div>

              <div class="env-line">
                <span class="line-text">
                  {{ previewWork.title || '精选作品' }}
                </span>
                <span class="line-cap">作品标题</span>
              </div>
            </div>

            <!-- 右栏印刷小字：只留寄出日，删掉编造的画幅/ISO/编号 -->
            <div class="env-imprint">
              <span class="imprint-posted">
                <b>POSTED</b>
                {{ stampDate }}
              </span>
            </div>

            <!-- 操作：五枚连成一版的邮票——齿孔在四边、撕线在枚间，烫上金箔的就是已选 -->
            <div class="env-acts" role="group" aria-label="作品操作">
              <div class="stamp-sheet">
                <button
                  type="button"
                  :class="['env-stub', 'like', { active: isLiked }]"
                  aria-label="点赞"
                  :aria-pressed="isLiked"
                  @click="handleToggleLike"
                >
                  <span class="stamp-face">
                    <span class="stamp-scene" aria-hidden="true"></span>
                    <span class="stamp-icon">
                      <ThumbUpIcon :filled="isLiked" />
                    </span>
                    <span class="stamp-count">
                      {{ formatNumber(getCount().likes) }}
                    </span>
                    <span class="stamp-rim" aria-hidden="true"></span>
                  </span>
                </button>

                <button
                  type="button"
                  :class="['env-stub', 'love', { active: isLoved }]"
                  aria-label="喜爱"
                  :aria-pressed="isLoved"
                  @click="handleToggleLove"
                >
                  <span class="stamp-face">
                    <span class="stamp-scene" aria-hidden="true"></span>
                    <span class="stamp-icon">
                      <HeartIcon :filled="isLoved" />
                    </span>
                    <span class="stamp-count">
                      {{ formatNumber(getCount().loves) }}
                    </span>
                    <span class="stamp-rim" aria-hidden="true"></span>
                  </span>
                </button>

                <button
                  type="button"
                  :class="['env-stub', 'bookmark', { active: isFavorited }]"
                  aria-label="收藏"
                  :aria-pressed="isFavorited"
                  @click="handleToggleFavorite"
                >
                  <span class="stamp-face">
                    <span class="stamp-scene" aria-hidden="true"></span>
                    <span class="stamp-icon">
                      <BookmarkIcon :filled="isFavorited" />
                    </span>
                    <span class="stamp-count">
                      {{ formatNumber(getCount().favorites) }}
                    </span>
                    <span class="stamp-rim" aria-hidden="true"></span>
                  </span>
                </button>

                <button
                  type="button"
                  class="env-stub share"
                  aria-label="分享"
                  @click="handleShare"
                >
                  <span class="stamp-face">
                    <span class="stamp-scene" aria-hidden="true"></span>
                    <span class="stamp-icon"><ShareIcon /></span>
                    <span class="stamp-count">
                      {{ formatNumber(getCount().shares) }}
                    </span>
                    <span class="stamp-rim" aria-hidden="true"></span>
                  </span>
                </button>

                <button
                  type="button"
                  class="env-stub download"
                  aria-label="下载"
                  @click="handleDownload"
                >
                  <span class="stamp-face">
                    <span class="stamp-scene" aria-hidden="true"></span>
                    <span class="stamp-icon"><DownloadIcon /></span>
                    <span class="stamp-count">下载</span>
                    <span class="stamp-rim" aria-hidden="true"></span>
                  </span>
                </button>
              </div>
            </div>
          </div>

          <!-- 封口的一道压影：照片像插在缝里 -->
          <span class="env-mouth" aria-hidden="true"></span>

          <!-- 关闭：封口上的蜡印 -->
          <button
            type="button"
            class="env-close"
            aria-label="关闭预览"
            @click="$emit('close')"
          >
            <CloseIcon />
          </button>
        </div>
      </div>
    </div>

    <ShareMenu v-model:visible="showShareMenu" :work="shareWork" />
  </Teleport>
</template>

<script setup lang="ts">
  import { computed, ref, onMounted, onBeforeUnmount } from 'vue';
  import { workTypeConfigs } from '@/constants/landscape';
  import { resolvePostalCode } from '@/constants/landscape/postalCodes';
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
    videoUrl?: string;
    title?: string;
    author?: string;
    authorId?: string;
    authorAvatar?: string;
    location?: string;
    category?: string;
    postalCode?: string;
  }

  const props = defineProps<{
    previewWork: PreviewWork | null;
  }>();

  const emit = defineEmits<{
    close: [];
  }>();

  // 图片 / 视频详情弹窗统一支持 Esc 关闭，与关闭按钮并列
  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !props.previewWork) return;
    event.preventDefault();
    emit('close');
  };

  onMounted(() => {
    document.addEventListener('keydown', handleKeydown);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('keydown', handleKeydown);
  });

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
  // 视频与延时都按"动态作品"处理，走幻灯机
  const isMotion = computed(
    () => workType.value === 'video' || workType.value === 'timelapse',
  );
  // 只有当作品带真正的视频文件地址时才内嵌播放器
  const hasPlayableVideo = computed(
    () =>
      !!props.previewWork?.videoUrl &&
      /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(props.previewWork.videoUrl),
  );

  // 信封邮戳：寄出日
  const stampDate = computed(() => {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()} · ${mm} · ${dd}`;
  });

  // 幻灯机铭牌：装片日
  const slideDate = computed(() => {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}.${mm}.${dd}`;
  });

  const workId = computed(() => {
    const pw = props.previewWork;
    if (!pw) return 'work-unknown';
    return pw.globalWorkId || pw.id || `work-${pw.authorId || 'unknown'}`;
  });
  const workTitle = computed(() => props.previewWork?.title || '精选作品');

  // 收件人邮编：优先用作品自带的真实邮编（中国 6 位、冰岛 3 位、
  // 日本 7 位、阿根廷 CPA 等，位数随国家而变）；没有就按地点查表；
  // 最后一层才退回「由作品 id 稳定散列出六位」，保证任何作品都有号码
  const postCode = computed(() => {
    const explicit = props.previewWork?.postalCode;
    if (explicit) return explicit;

    const fromLocation = resolvePostalCode(props.previewWork?.location);
    if (fromLocation) return fromLocation;

    const src = workId.value;
    let h = 7;
    for (let i = 0; i < src.length; i += 1) {
      h = (h * 131 + src.charCodeAt(i)) % 1000000;
    }
    return String(h).padStart(6, '0');
  });

  // 邮编提示：给读屏与 title 用，说明这是哪一级投递局的编号
  const postCodeHint = computed(() => {
    const code = postCode.value;
    const area = props.previewWork?.location || '作品所在地';
    return `${area} · ${code.length} 位邮编 ${code}`;
  });

  // 邮戳地名：真戳上的地名是分行排的，按「·」拆成「国家 / 城市」两行
  const postmarkLines = computed(() => {
    const loc = props.previewWork?.location?.trim();
    if (!loc) return ['SCENIC', 'ROUTE'];
    const parts = loc.split(/[·\s]+/).filter(Boolean);
    return parts.length > 1 ? parts : [parts[0]];
  });

  // 片号：由作品 id 稳定散列，同一张作品每次打开编号一致
  const slideNo = computed(() => {
    const src = workId.value;
    let h = 11;
    for (let i = 0; i < src.length; i += 1) {
      h = (h * 31 + src.charCodeAt(i)) % 999983;
    }
    const n = String(h).padStart(6, '0');
    return `${n.slice(0, 3)}-${n.slice(3)}`;
  });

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
