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
      d="M19 17h2v-4l-2-5a2 2 0 0 0-1.9-1.3H6.9A2 2 0 0 0 5 8L3 13v4h2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path d="M9 17h6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M5 13h14" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="7" cy="17" r="2" />
    <circle cx="17" cy="17" r="2" />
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
