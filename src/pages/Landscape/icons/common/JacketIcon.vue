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
      d="M9 2.6 8 4.8 4.4 6.2a2 2 0 0 0-1.2 2.3l.5 2.6a1 1 0 0 0 1 .8H6v7.4a1.4 1.4 0 0 0 1.4 1.4h9.2A1.4 1.4 0 0 0 18 19.3v-7.4h1.3a1 1 0 0 0 1-.8l.5-2.6a2 2 0 0 0-1.2-2.3L16 4.8l-1-2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M9 2.6c.8 1.3 1.7 2 3 2s2.2-.7 3-2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path d="M12 10.5v12" stroke-linecap="round" stroke-linejoin="round" />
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
