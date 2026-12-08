<template>
  <svg
    viewBox="0 0 24 24"
    :fill="fill"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    :class="props.class"
    :style="props.style"
  >
    <path d="M12 3v12" stroke-linecap="round" stroke-linejoin="round" />
    <path
      d="M5.5 21 11 14.4M18.5 21 13 14.4M12 14v7"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <rect
      x="8"
      y="1.6"
      width="8"
      height="3.4"
      rx="1.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<script setup lang="ts">
  import type { CSSProperties } from 'vue';
  interface Props {
    fill?: string;
    strokeWidth?: number | string;
    class?: string;
    style?: CSSProperties;
  }

  const props = withDefaults(defineProps<Props>(), {
    fill: 'none',
    strokeWidth: 2,
  });
</script>
