<template>
  <svg
    viewBox="0 0 24 24"
    :fill="fill"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    :class="props.class"
    :style="props.style"
  >
    <path
      d="M5 8.5h14l1.3 10.4a1.8 1.8 0 0 1-1.8 2H5.5a1.8 1.8 0 0 1-1.8-2L5 8.5Z"
    />
    <path d="M3.7 8.5h16.6" />
    <path d="M6 5.5h12l1 3H5l1-3Z" />
    <path d="M9.2 5.5V4a1.4 1.4 0 0 1 1.4-1.4h2.8A1.4 1.4 0 0 1 14.8 4v1.5" />
    <path d="M8 12.8h6.5M16 12.3l1.6 1.3-1.6 1.3" />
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
    class: undefined,
    style: undefined,
  });
</script>
