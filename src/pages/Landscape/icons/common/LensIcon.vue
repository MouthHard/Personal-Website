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
      x="8.6"
      y="5.4"
      width="12.8"
      height="13.2"
      rx="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <circle cx="15" cy="12" r="3.4" />
    <path
      d="M8.6 9H5.4A2.4 2.4 0 0 0 3 11.4v1.2A2.4 2.4 0 0 0 5.4 15h3.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M19 8.4h.01M19 15.6h.01"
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
