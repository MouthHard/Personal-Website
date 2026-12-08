<template>
  <svg
    viewBox="0 0 24 24"
    :fill="fill"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    :class="props.class"
    :style="props.style"
  >
    <path d="M2.6 10.4h18.8" stroke-linecap="round" stroke-linejoin="round" />
    <path
      d="M3.4 10.4a8.6 8.6 0 0 0 17.2 0"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M7.4 7.2c1.3-1.3-.2-2.4 1-3.8M12 7.2c1.3-1.3-.2-2.4 1-3.8M16.6 7.2c1.3-1.3-.2-2.4 1-3.8"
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
