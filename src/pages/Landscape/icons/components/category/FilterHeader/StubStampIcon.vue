<template>
  <svg class="stub-stamp" viewBox="0 0 44 44">
    <circle
      class="stamp-dash"
      cx="22"
      cy="22"
      r="20"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-dasharray="1 2.6"
    />
    <circle
      cx="22"
      cy="22"
      r="16"
      fill="none"
      stroke="currentColor"
      stroke-width="1"
    />
    <path
      d="M22 11.4c1.05 0 1.7.95 1.7 2.08v5.2l7 4.2v1.6l-7-2.1v4.2l2.6 2v1.35l-4.3-1.25-4.3 1.25v-1.35l2.6-2v-4.2l-7 2.1v-1.6l7-4.2v-5.2c0-1.13.65-2.08 1.7-2.08z"
      fill="currentColor"
    />
    <path
      d="M13.6 33.6h16.8"
      stroke="currentColor"
      stroke-width="1"
      opacity=".65"
    />
  </svg>
</template>

<script setup lang="ts">
  defineOptions({ name: 'StubStampIcon' });
</script>
