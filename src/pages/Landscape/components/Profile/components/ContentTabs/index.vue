<template>
  <section class="typewriter-deck">
    <div class="key-row">
      <button
        v-for="(tab, index) in tabs"
        :key="tab.key"
        :style="{ '--tint': keyTints[index] }"
        :class="['type-key', { active: activeTab === tab.key }]"
        @click="$emit('update:activeTab', tab.key)"
        @mousemove="onMove"
        @mouseleave="onLeave"
      >
        <!-- 黄铜键座 + 键杆 -->
        <span class="key-well"></span>
        <span class="key-stem"></span>
        <!-- 象牙圆键帽 + 中心字片 -->
        <span class="key-cap">
          <span class="key-rim"></span>
          <span class="key-legend">
            <component
              :is="tab.icon"
              v-if="typeof tab.icon !== 'string'"
              :filled="activeTab === tab.key"
            />
            <span v-else class="key-glyph">{{ tab.icon }}</span>
          </span>
          <span class="key-gloss"></span>
        </span>
        <!-- 立体金属铭牌：包住中文名与计数，active 染本按钮色系 -->
        <span class="key-caption">
          <span class="caption-face">
            <span class="caption-holes"></span>
            <span class="key-label">{{ tab.name }}</span>
            <span class="key-count">{{ tab.count }}</span>
          </span>
        </span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
  import type { Component } from 'vue';

  interface Tab {
    key: string;
    name: string;
    count: number;
    icon: string | Component;
  }

  defineProps<{
    tabs: Tab[];
    activeTab: string;
  }>();

  defineEmits<{
    'update:activeTab': [key: string];
  }>();

  // 每个键的专属色系：收藏薄荷绿 / 喜欢玫红 / 上传蓝 / 关注紫
  const keyTints = ['110 231 183', '246 124 148', '96 175 250', '171 143 250'];

  const onMove = (e: MouseEvent) => {
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--hx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--hy', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--tilt-x', `${((0.5 - py) * 16).toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${((px - 0.5) * 16).toFixed(2)}deg`);
  };

  const onLeave = (e: MouseEvent) => {
    const el = e.currentTarget as HTMLElement;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
