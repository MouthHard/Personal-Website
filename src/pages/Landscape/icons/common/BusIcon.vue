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
      d="M3 17V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path d="M3 17h18" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M4 6v6h16V6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M10.5 6v6M15 6v6" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="7" cy="17.5" r="2.1" />
    <circle cx="17" cy="17.5" r="2.1" />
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
