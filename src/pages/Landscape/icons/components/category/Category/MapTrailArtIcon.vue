<template>
  <svg class="map-trail" viewBox="0 0 300 190" preserveAspectRatio="none">
    <!-- 海岸线：右上角一小片水域 -->
    <path
      class="map-coast"
      d="M300 6v74c-12-4-22-12-24-24-2-14 6-22 10-32 3-7 3-13 2-18Z"
    />
    <!-- 山脊符号 -->
    <g class="map-peaks">
      <path d="M92 92l7-11 7 11" />
      <path d="M108 95l6-9 6 9" />
      <path d="M188 138l6-9 6 9" />
      <path d="M199 141l5-7 5 7" />
    </g>
    <path
      class="trail-dash"
      d="M26 166c34-4 42-38 72-45 27-6 40 12 62 6 17-5 24-20 44-28"
    />
    <path class="trail-fade" d="M204 99c13-6 25-8 38-6" />
    <circle class="trail-start" cx="26" cy="166" r="2.6" />
  </svg>
</template>

<script setup lang="ts">
  defineOptions({ name: 'MapTrailArtIcon' });
</script>

<style scoped lang="scss">
  // 形状外观随组件走；铺满地图纸的定位（position/inset/尺寸）留在页面样式
  path {
    fill: none;
    stroke-linecap: round;
  }

  .trail-dash {
    stroke: rgba(148, 76, 34, 0.9);
    stroke-width: 2;
    stroke-dasharray: 6 5.5;
    animation: trailMarch 1.8s linear infinite;
  }

  .trail-fade {
    stroke: rgba(150, 84, 42, 0.42);
    stroke-width: 1.2;
    stroke-dasharray: 3 6;
    animation: trailMarchSlow 2.6s linear infinite;
  }

  .trail-start {
    fill: rgba(150, 84, 42, 0.85);
    stroke: rgba(255, 250, 232, 0.7);
    stroke-width: 0.8;
  }

  // 海岸线
  .map-coast {
    fill: rgba(106, 152, 162, 0.18);
    stroke: rgba(88, 116, 112, 0.68);
    stroke-width: 1;
    stroke-linejoin: round;
  }

  // 山脊符号
  .map-peaks {
    fill: none;
    stroke: rgba(112, 78, 38, 0.55);
    stroke-width: 1.1;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  @keyframes trailMarch {
    to {
      stroke-dashoffset: -21;
    }
  }

  @keyframes trailMarchSlow {
    to {
      stroke-dashoffset: -18;
    }
  }
</style>
