<template>
  <div
    class="custom-switch"
    :class="{ 'is-checked': modelValue, 'is-disabled': disabled }"
    @click="toggle"
  >
    <div class="switch-track">
      <div class="switch-thumb">
        <span class="thumb-shine"></span>
        <span class="thumb-highlight"></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  const props = defineProps<{
    modelValue: boolean;
    disabled?: boolean;
  }>();

  const emit = defineEmits<{
    'update:modelValue': [value: boolean];
  }>();

  function toggle() {
    if (!props.disabled) {
      emit('update:modelValue', !props.modelValue);
    }
  }
</script>

<style lang="scss">
  // 全局例外（R2）：本组件被 Setting 的 8 个 section 使用，而那些 section 目前仍是全局样式
  // 并在其 scss 内直接样式化 .custom-switch 内部结构。若本组件改 scoped，这些外部样式化会
  // 失效。需与 8 个 section 一并迁移，见 docs/style-conventions.md R2。
  @use './CustomSwitch.scss';
</style>
