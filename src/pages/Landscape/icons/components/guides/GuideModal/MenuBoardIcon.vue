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
    <path d="M6.5 2.5V6M17.5 2.5V6" />
    <rect x="3" y="6" width="18" height="14" rx="2" />
    <path d="M7 10.5h7M7 14h10M7 17h5" />
    <path d="M17 10.5h.01" />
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
