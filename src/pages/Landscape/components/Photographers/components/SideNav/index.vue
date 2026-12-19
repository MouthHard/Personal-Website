<template>
  <!-- 触发热区：屏幕左侧 44px 范围内鼠标进入即展开 -->
  <div
    class="side-nav-trigger"
    @mouseenter="isHovering = true"
    @mouseleave="isHovering = false"
  ></div>

  <!-- 实际导航条 -->
  <nav
    class="photographer-side-nav"
    :class="{ expanded: isExpanded }"
    @mouseenter="isHovering = true"
    @mouseleave="isHovering = false"
  >
    <!-- 顶部装饰：小圆点 + 竖线 -->
    <span class="sdeco top" aria-hidden="true"></span>

    <ul class="nav-list">
      <li
        v-for="item in items"
        :key="item.id"
        class="nav-item"
        :class="{ active: activeId === item.id }"
        @click="scrollTo(item.id)"
      >
        <button class="nav-btn" :aria-label="item.label">
          <span class="btn-halo" aria-hidden="true"></span>
          <component :is="item.icon" class="nav-icon" :stroke-width="2.2" />
        </button>
        <span class="nav-label">
          <span class="label-cn">{{ item.label }}</span>
          <span class="label-en">{{ item.en }}</span>
        </span>
      </li>
    </ul>

    <!-- 底部装饰 -->
    <span class="sdeco bottom" aria-hidden="true"></span>

    <!-- 进度指示条 -->
    <span class="progress-rail" aria-hidden="true">
      <span class="progress-fill" :style="{ height: progressHeight }"></span>
      <span class="progress-thumb" :style="{ top: progressTop }"></span>
    </span>
  </nav>
</template>

<script setup lang="ts">
  import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';

  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import StarIcon from '@/pages/Landscape/icons/common/StarIcon.vue';
  import SparkleIcon from '@/pages/Landscape/icons/common/SparkleIcon.vue';
  import UsersIcon from '@/pages/Landscape/icons/common/UsersIcon.vue';
  import TrophyIcon from '@/pages/Landscape/icons/components/photographers/RankingSection/TrophyIcon.vue';

  interface NavItem {
    id: string;
    label: string;
    en: string;
    icon: any;
  }

  // 子模块配置：id 必须与各 section 根节点的 id 一致
  const items: NavItem[] = [
    {
      id: 'photographer-featured-works',
      label: '精选作品',
      en: 'FEATURED WORKS',
      icon: ImageIcon,
    },
    {
      id: 'photographer-featured-photographers',
      label: '推荐摄影师',
      en: 'FEATURED',
      icon: StarIcon,
    },
    {
      id: 'photographer-new-photographers',
      label: '新晋摄影师',
      en: 'NEW',
      icon: SparkleIcon,
    },
    {
      id: 'photographer-all-photographers',
      label: '全部摄影师',
      en: 'ALL',
      icon: UsersIcon,
    },
    {
      id: 'photographer-ranking',
      label: '摄影师排行',
      en: 'RANKING',
      icon: TrophyIcon,
    },
  ];

  // 简化展开/收起：只依赖 isHovering，watch 直接同步
  const isHovering = ref(false);
  const isExpanded = ref(false);
  const activeId = ref('');
  const scrollProgress = ref(0); // 0~100

  let closeTimer: ReturnType<typeof setTimeout> | null = null;

  // hover → 立即展开；离开 → 200ms 后收起（避免边缘滑闪）
  watch(isHovering, (val) => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (val) {
      isExpanded.value = true;
    } else {
      closeTimer = setTimeout(() => {
        isExpanded.value = false;
      }, 200);
    }
  });

  // 进度条高度 / thumb 位置
  const progressHeight = computed(() => `${scrollProgress.value}%`);
  const progressTop = computed(() => `${scrollProgress.value}%`);

  // 主滚动容器（Photographers/index.scss 中 photographers-page）
  const SCROLLER_SELECTOR = '.photographers-page';

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const scroller = document.querySelector(SCROLLER_SELECTOR) as HTMLElement;
    if (!scroller) return;

    // 让 section 顶部出现在视窗「中上偏上」位置：大约 140px（用户可视区域上方）
    // 但因为滚动容器是 photographers-page 自己，它就是 viewport 高度
    // 所以 target = section.offsetTop - 80 （让 section title 稍微偏上）
    const target = el.offsetTop - 80;
    scroller.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
  };

  const updateActive = () => {
    const scroller = document.querySelector(SCROLLER_SELECTOR) as HTMLElement;
    if (!scroller) return;

    const scrollTop = scroller.scrollTop;
    const viewportMid = scrollTop + scroller.clientHeight * 0.25; // 视窗 1/4 高度处算"中上"

    let hitId = '';
    let minDist = Infinity;
    for (const item of items) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      const rectTop = el.offsetTop;
      const rectBottom = rectTop + el.offsetHeight;
      // section 顶部到视窗 1/4 处的距离
      const dist = Math.abs(rectTop - viewportMid);
      // 若视窗 1/4 处落在 section 内部，直接激活
      if (viewportMid >= rectTop && viewportMid < rectBottom) {
        if (dist < minDist) {
          minDist = dist;
          hitId = item.id;
        }
      }
    }
    // 如果上面没命中（比如滚到最底），用"下一个 section 顶部在 viewport 1/4 之上且最近"的兜底
    if (!hitId) {
      let bestTop = -Infinity;
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.offsetTop <= viewportMid && el.offsetTop > bestTop) {
          bestTop = el.offsetTop;
          hitId = item.id;
        }
      }
    }
    activeId.value = hitId;

    // 滚动进度 0~100
    const max = scroller.scrollHeight - scroller.clientHeight;
    scrollProgress.value = max > 0 ? Math.min(100, (scrollTop / max) * 100) : 0;
  };

  let scrollRAF = 0;
  const onScrollerScroll = () => {
    cancelAnimationFrame(scrollRAF);
    scrollRAF = requestAnimationFrame(updateActive);
  };

  onMounted(() => {
    const scroller = document.querySelector(SCROLLER_SELECTOR);
    if (scroller) {
      scroller.addEventListener('scroll', onScrollerScroll, { passive: true });
      // 也监听 window resize，保证初始定位准确
      window.addEventListener('resize', updateActive);
    }
    updateActive();
  });

  onBeforeUnmount(() => {
    const scroller = document.querySelector(SCROLLER_SELECTOR);
    if (scroller) {
      scroller.removeEventListener('scroll', onScrollerScroll);
    }
    window.removeEventListener('resize', updateActive);
    cancelAnimationFrame(scrollRAF);
    if (closeTimer) clearTimeout(closeTimer);
  });
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
