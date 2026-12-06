<template>
  <svg class="visa-clip" viewBox="0 0 40 80" aria-hidden="true">
    <defs>
      <!-- 金属丝渐变随实例唯一，避免同页多个筛选组生成重复 id -->
      <linearGradient :id="gradientId" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f2ae9e" />
        <stop offset="0.32" stop-color="#d8604f" />
        <stop offset="0.68" stop-color="#a03028" />
        <stop offset="1" stop-color="#63160f" />
      </linearGradient>
    </defs>
    <path
      class="clip-shadow"
      d="M27 16 L27 56 A10 10 0 0 1 7 56 L7 24 A8 8 0 0 1 23 24 L23 50 A4.5 4.5 0 0 1 14 50 L14 30"
    />
    <path
      class="clip-wire"
      :stroke="`url(#${gradientId})`"
      d="M27 16 L27 56 A10 10 0 0 1 7 56 L7 24 A8 8 0 0 1 23 24 L23 50 A4.5 4.5 0 0 1 14 50 L14 30"
    />
    <path class="clip-shine" d="M27 19 L27 53 M8 24 A7 7 0 0 1 22 24" />
  </svg>
</template>

<script setup lang="ts">
  import { useId } from 'vue';

  defineOptions({ name: 'VisaClipIcon' });

  const gradientId = useId();
</script>

<style scoped lang="scss">
  // 金属丝三层：落影 / 金属丝（渐变由 attr 注入）/ 高光
  .clip-shadow {
    fill: none;
    stroke: rgba(30, 20, 12, 0.4);
    stroke-width: 6;
    stroke-linecap: round;
    stroke-linejoin: round;
    transform: translate(1.6px, 2px);
  }

  .clip-wire {
    fill: none;
    stroke-width: 6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .clip-shine {
    fill: none;
    stroke: rgba(255, 235, 224, 0.6);
    stroke-width: 1.6;
    stroke-linecap: round;
  }
</style>
