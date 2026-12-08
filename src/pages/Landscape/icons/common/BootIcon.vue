<template>
  <svg
    viewBox="0 0 24 24"
    :fill="fill"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    :class="props.class"
    :style="props.style"
  >
    <path
      d="M7 3.5h5.5V10l4.6.8a4 4 0 0 1 3.4 3.9V17H4v-5l3-1.6V3.5Z"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path d="M3.6 20.4h16.8" stroke-linecap="round" stroke-linejoin="round" />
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
