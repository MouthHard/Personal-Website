<template>
  <svg
    class="chevron"
    :class="{ expanded }"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d="M7 8.5 12 13.5 17 8.5" />
    <path d="M7 13.5 12 18.5 17 13.5" />
  </svg>
</template>

<script setup lang="ts">
  defineOptions({ name: 'SectionChevronIcon' });

  defineProps<{ expanded?: boolean }>();
</script>
