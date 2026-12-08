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
      d="M4 20V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path d="M3 20h10" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M6 8h4v4H6Z" stroke-linecap="round" stroke-linejoin="round" />
    <path
      d="M12 9h2.5a2 2 0 0 1 2 2v5.5a1.5 1.5 0 0 0 3 0V10l-2-2"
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
