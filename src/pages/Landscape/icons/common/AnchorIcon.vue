<template>
  <svg
    viewBox="0 0 24 24"
    :fill="fill"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    :class="props.class"
    :style="props.style"
  >
    <circle cx="12" cy="4.6" r="2.6" />
    <path d="M12 21.4V7.2" stroke-linecap="round" stroke-linejoin="round" />
    <path
      d="M4.6 12.6H2.8a9.2 9.2 0 0 0 18.4 0h-1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path d="M8.5 9.6h7" stroke-linecap="round" stroke-linejoin="round" />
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
