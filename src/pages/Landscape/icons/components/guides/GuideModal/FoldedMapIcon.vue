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
    <path d="M3 5.5 8.5 3.5 15.5 6 21 4v14.5l-5.5 2-7-2.5L3 19.5V5.5Z" />
    <path d="M8.5 3.5v16M15.5 6v14.5" />
    <path
      d="M5.4 11c1.8-1.2 2.9-.4 3.3.9.5 1.4 1.9 1.7 3.5.6 1.6-1.1 2.8-1.7 4.4-.5"
    />
    <circle cx="5.4" cy="11" r="1" />
    <circle cx="16.6" cy="12" r="1" />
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
