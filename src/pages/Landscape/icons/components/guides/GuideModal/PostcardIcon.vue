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
    <rect x="2.5" y="5" width="19" height="14" rx="1.6" />
    <path d="M13 6v12" />
    <rect x="15.5" y="7.5" width="4" height="4.4" rx="0.5" />
    <path d="M15.2 15.2h5" />
    <path d="M4.5 9.5h5.5" />
    <path d="M4.5 12.3h5.5" />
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
