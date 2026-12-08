<template>
  <svg
    viewBox="0 0 24 24"
    :fill="fill"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    :class="props.class"
    :style="props.style"
  >
    <circle cx="12" cy="12" r="1.9" />
    <ellipse cx="12" cy="6.5" rx="2.4" ry="3.3" />
    <ellipse cx="12" cy="6.5" rx="2.4" ry="3.3" transform="rotate(72 12 12)" />
    <ellipse cx="12" cy="6.5" rx="2.4" ry="3.3" transform="rotate(144 12 12)" />
    <ellipse cx="12" cy="6.5" rx="2.4" ry="3.3" transform="rotate(216 12 12)" />
    <ellipse cx="12" cy="6.5" rx="2.4" ry="3.3" transform="rotate(288 12 12)" />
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
