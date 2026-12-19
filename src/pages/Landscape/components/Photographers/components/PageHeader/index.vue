<template>
  <header class="page-header">
    <!-- 桌面木纹底 -->
    <div class="desk-surface" aria-hidden="true"></div>

    <!-- 明信片本体 -->
    <div class="postcard">
      <!-- 齿孔边 -->
      <span class="perforation top" aria-hidden="true"></span>
      <span class="perforation bottom" aria-hidden="true"></span>
      <span class="perforation left" aria-hidden="true"></span>
      <span class="perforation right" aria-hidden="true"></span>

      <div class="card-content">
        <!-- 左：手写问候 -->
        <div class="title-group">
          <span class="card-salutation">Dear Photographer,</span>
          <h1 class="main-title">定格诗者</h1>
          <p class="subtitle">探索全球顶尖风光摄影师的作品与故事</p>
          <div class="card-signature">With love, the road &amp; light</div>

          <!-- 斜盖邮戳 -->
          <div class="postmark" aria-hidden="true">
            <span class="postmark-city">SCENERY</span>
            <span class="postmark-date">2026 · 12</span>
          </div>
        </div>

        <!-- 右： dividers + 三枚邮票统计 -->
        <div class="card-right">
          <div class="address-lines" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </div>

          <div class="stamps">
            <div class="stamp amber">
              <div class="stamp-inner">
                <LensIcon :stroke-width="1.5" />
                <span class="stamp-value">{{ statsA }}</span>
                <span class="stamp-label">摄影师</span>
                <span class="stamp-denom">12&cent;</span>
              </div>
            </div>
            <div class="stamp cyan">
              <div class="stamp-inner">
                <ImageIcon :stroke-width="1.5" />
                <span class="stamp-value">{{ statsB }}</span>
                <span class="stamp-label">作品</span>
                <span class="stamp-denom">72&cent;</span>
              </div>
            </div>
            <div class="stamp rose">
              <div class="stamp-inner">
                <GlobeIcon :stroke-width="1.5" />
                <span class="stamp-value">{{ statsC }}</span>
                <span class="stamp-label">拍摄地</span>
                <span class="stamp-denom">45&cent;</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useLandscapeDataStore } from '@/stores/landscape';
  import { formatNumber } from '@/utils/landscape/format';
  import LensIcon from '@/pages/Landscape/icons/components/photographers/PageHeader/LensIcon.vue';
  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import GlobeIcon from '@/pages/Landscape/icons/common/GlobeIcon.vue';

  const dataStore = useLandscapeDataStore();

  const statsA = computed(() =>
    formatNumber(dataStore.getAllPhotographers().length),
  );
  const statsB = computed(() =>
    formatNumber(
      dataStore.getAllImages().length + dataStore.getAllVideos().length,
    ),
  );
  const statsC = computed(() => {
    const locations = new Set<string>();
    dataStore.getAllImages().forEach((img) => {
      if (img.location) locations.add(img.location);
    });
    dataStore.getAllVideos().forEach((vid) => {
      if (vid.location) locations.add(vid.location);
    });
    return formatNumber(locations.size);
  });
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
