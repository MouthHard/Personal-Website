<template>
  <svg
    viewBox="0 0 24 24"
    :fill="fill"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    :class="props.class"
    :style="props.style"
  >
    <path d="M2.6 4v16" stroke-linecap="round" stroke-linejoin="round" />
    <path
      d="M2.6 8h16.8a2 2 0 0 1 2 2v10"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path d="M2.6 17h18.8" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M6.8 8v9" stroke-linecap="round" stroke-linejoin="round" />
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
