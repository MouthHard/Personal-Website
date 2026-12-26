<template>
  <svg
    viewBox="0 0 24 24"
    :fill="filled ? 'currentColor' : 'none'"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <template v-if="filled">
      <!-- 实心态：闭合箭头块 + 闭合托盘块 -->
      <path d="M12 2.5 18 8.5h-3.3v5.2H9.3V8.5H6z" stroke="none" />
      <path
        d="M4 15h2.2v3.8h11.6V15H20v4.6a1.4 1.4 0 0 1-1.4 1.4H5.4A1.4 1.4 0 0 1 4 19.6z"
        stroke="none"
      />
    </template>
    <template v-else>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </template>
  </svg>
</template>

<script setup lang="ts">
  withDefaults(defineProps<{ strokeWidth?: number; filled?: boolean }>(), {
    strokeWidth: 2,
    filled: false,
  });
</script>
