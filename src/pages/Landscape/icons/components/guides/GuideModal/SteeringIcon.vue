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
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="2.2" />
    <path d="M3.8 10.5h5.8l1.2 1.5M20.2 10.5h-5.8l-1.2 1.5M12 14.2v6.3" />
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
