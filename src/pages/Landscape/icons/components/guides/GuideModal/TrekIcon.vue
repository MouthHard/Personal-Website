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
    <path d="M6 10c0-1.7 1.3-3 3-3s3 1.3 3 3-2.5 4-4 5.5C6.4 14 6 12.4 6 10Z" />
    <path d="M14 15c0-1.7 1.3-3 3-3s3 1.3 3 3-2.5 3.6-4 5c-1.6-1.4-2-3-2-5Z" />
    <path d="m6.5 5.5-2.5-2.5M18 10l2.5-2.5" />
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
