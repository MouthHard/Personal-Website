<template>
  <svg
    viewBox="0 0 24 24"
    :fill="fill"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    :class="props.class"
    :style="props.style"
  >
    <rect
      x="5"
      y="2.5"
      width="14"
      height="6"
      rx="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path d="M12 8.5V16" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M8.5 21h7" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M9 16h6" stroke-linecap="round" stroke-linejoin="round" />
    <path
      d="M2.5 5.5H4M20 5.5h1.5M12 0.8V2"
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
