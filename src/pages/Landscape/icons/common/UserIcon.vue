<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    :fill="filled ? 'currentColor' : 'none'"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <template v-if="filled">
      <!-- 实心态：实心圆头 + 实心肩身 -->
      <circle cx="12" cy="7" r="4.5" stroke="none"></circle>
      <path
        d="M4 21v-1.6a4.8 4.8 0 0 1 4.8-4.8h6.4a4.8 4.8 0 0 1 4.8 4.8V21z"
        stroke="none"
      ></path>
    </template>
    <template v-else>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </template>
  </svg>
</template>

<script setup lang="ts">
  withDefaults(defineProps<{ strokeWidth?: number; filled?: boolean }>(), {
    strokeWidth: 2,
    filled: false,
  });
</script>
