<template>
  <div class="lens-rack">
    <div class="lens-track">
      <button
        v-for="(category, index) in categories"
        :key="category.id"
        :style="{ '--tint': lensTints[index] }"
        :class="['lens-unit', { active: selectedCategory === category.id }]"
        @click="$emit('update:selectedCategory', category.id)"
        @mouseenter="onEnter"
        @mouseleave="onLeave"
      >
        <!-- 镜筒：最外层金属环 + 滚花对焦环 + 装饰环 + 光滑高光 -->
        <span class="lens-barrel">
          <span class="barrel-rim"></span>
          <span class="barrel-knurl"></span>
          <span class="barrel-gloss"></span>
          <span class="barrel-ring"></span>
          <!-- 玻璃镜片 + 六叶虹膜光圈 -->
          <span class="lens-glass">
            <span class="iris">
              <span
                v-for="n in 6"
                :key="n"
                class="blade"
                :style="{ '--brot': `${(n - 1) * 60}deg` }"
              ></span>
            </span>
            <span class="glass-sheen"></span>
          </span>
        </span>

        <!-- 底部特色铭牌：包住 SVG 图标 + 中文名 + 计数 -->
        <span class="lens-caption">
          <span class="caption-plate">
            <component :is="category.icon" class="cap-icon" />
            <span class="cap-name">{{ category.name }}</span>
            <span class="cap-count">{{ category.count }}</span>
          </span>
        </span>
      </button>

      <!-- 无分类时（如「我的关注」）的隐形占位镜头：撑住容器高度不坍缩，不可交互 -->
      <template v-if="categories.length === 0">
        <span v-for="n in 3" :key="`ghost-${n}`" class="lens-unit ghost">
          <span class="lens-barrel">
            <span class="lens-glass"></span>
          </span>
          <span class="lens-caption">
            <span class="caption-plate"></span>
          </span>
        </span>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { type Component } from 'vue';

  interface Category {
    id: string;
    name: string;
    icon: string | Component;
    count: number;
  }

  defineProps<{
    categories: Category[];
    selectedCategory: string;
  }>();

  defineEmits<{
    'update:selectedCategory': [id: string];
  }>();

  // 三个镜头的本色光：图片红 / 视频紫 / 攻略绿
  const lensTints = ['248 96 96', '167 139 250', '52 211 153'];

  // 镜片反光跟随鼠标（用 CSS 变量写，避免 Vue 响应式重渲染）
  const setGlow = (e: MouseEvent, reset = false) => {
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const px = reset ? 0.5 : (e.clientX - rect.left) / rect.width;
    const py = reset ? 0.5 : (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const onEnter = (e: MouseEvent) => setGlow(e);
  const onLeave = (e: MouseEvent) => setGlow(e, true);
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
