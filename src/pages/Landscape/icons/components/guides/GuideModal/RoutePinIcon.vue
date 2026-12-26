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
    <path d="M3.5 19.5c4 0 3.5-7 8-7h3" />
    <circle cx="3.5" cy="19.5" r="1.8" />
    <path
      d="M18.5 3a3.2 3.2 0 0 0-3.2 3.2c0 2.4 3.2 5.6 3.2 5.6s3.2-3.2 3.2-5.6A3.2 3.2 0 0 0 18.5 3Z"
    />
    <circle cx="18.5" cy="6.2" r="1.1" />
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
