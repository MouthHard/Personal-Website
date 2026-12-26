<template>
  <div class="paper-select" :class="{ 'is-invalid': invalid }">
    <!-- select：纸片单选触发器；combobox：可自由输入 + 建议筛选 -->
    <button
      v-if="mode === 'select'"
      :id="inputId"
      ref="triggerRef"
      type="button"
      class="paper-select__trigger"
      :class="{ 'is-open': isOpen }"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      :disabled="disabled"
      @click="toggle"
      @keydown="onTriggerKeydown"
      @blur="onTriggerBlur"
    >
      <span
        class="paper-select__value"
        :class="{ 'is-placeholder': !selectedLabel }"
      >
        {{ selectedLabel || placeholder }}
      </span>
      <ChevronDownIcon
        class="paper-select__caret"
        :class="{ 'is-flip': isOpen }"
        :stroke-width="2.8"
      />
    </button>

    <div v-else class="paper-select__combo">
      <input
        :id="inputId"
        ref="triggerRef"
        type="text"
        class="paper-select__input"
        :value="modelValue"
        :maxlength="maxlength"
        :placeholder="placeholder"
        :disabled="disabled"
        autocomplete="off"
        aria-autocomplete="list"
        :aria-expanded="isOpen"
        @focus="open"
        @input="onInput"
        @blur="onTriggerBlur"
        @keydown="onTriggerKeydown"
      />
      <ChevronDownIcon
        class="paper-select__caret"
        :class="{ 'is-flip': isOpen }"
        :stroke-width="2.8"
      />
    </div>

    <Teleport to="body">
      <Transition name="paper-pop">
        <div
          v-if="isOpen"
          ref="panelRef"
          class="paper-select__panel"
          :class="{ 'paper-select__panel--combobox': mode === 'combobox' }"
          :style="popoverStyle"
          @click.stop
        >
          <div class="paper-select__fastener" aria-hidden="true"><i></i></div>

          <div v-if="showSearch" class="paper-select__search">
            <SearchIcon :stroke-width="2.4" />
            <input
              v-model="query"
              type="text"
              placeholder="输入关键字筛选…"
              @input="activeIndex = 0"
              @keydown="onSearchKeydown"
            />
          </div>

          <div
            class="paper-select__list"
            role="listbox"
            :aria-label="ariaLabel"
          >
            <div
              v-for="(option, index) in filtered"
              :key="option.value"
              class="paper-select__option"
              :class="{
                'is-active': index === activeIndex,
                'is-selected': option.value === modelValue,
              }"
              role="option"
              :aria-selected="option.value === modelValue"
              @mouseenter="activeIndex = index"
              @mousedown.prevent
              @click="selectOption(option)"
            >
              <LocationIcon
                v-if="mode === 'combobox'"
                class="paper-select__option-icon"
                :stroke-width="2.2"
              />
              <span>{{ option.label }}</span>
              <CheckIcon
                v-if="option.value === modelValue"
                class="paper-select__check"
                :stroke-width="3"
              />
            </div>
            <p v-if="filtered.length === 0" class="paper-select__empty">
              {{
                mode === 'combobox' && modelValue.trim()
                  ? `按回车保留自定义输入「${modelValue.trim()}」`
                  : '没有匹配的选项'
              }}
            </p>
          </div>

          <div class="paper-select__foot" aria-hidden="true">
            ✂ 手账贴纸 · 选一张吧
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue';
  import CheckIcon from '@/pages/Landscape/icons/common/CheckIcon.vue';
  import ChevronDownIcon from '@/pages/Landscape/icons/common/ChevronDownIcon.vue';
  import LocationIcon from '@/pages/Landscape/icons/common/LocationIcon.vue';
  import SearchIcon from '@/pages/Landscape/icons/common/SearchIcon.vue';
  import { usePaperPopover } from '../usePaperPopover';

  export interface PaperOption {
    label: string;
    value: string;
  }

  defineOptions({ name: 'PaperSelect' });

  const props = withDefaults(
    defineProps<{
      modelValue: string;
      options: readonly PaperOption[];
      mode?: 'select' | 'combobox';
      placeholder?: string;
      ariaLabel?: string;
      inputId?: string;
      maxlength?: number;
      disabled?: boolean;
      invalid?: boolean;
      /** 选项较多时显示面板内搜索框 */
      searchable?: boolean;
    }>(),
    {
      mode: 'select',
      placeholder: '请选择',
      ariaLabel: '下拉选项',
      maxlength: 40,
      disabled: false,
      invalid: false,
      searchable: false,
    },
  );

  const emit = defineEmits<{
    'update:modelValue': [value: string];
    blur: [];
  }>();

  const triggerRef = ref<HTMLElement | null>(null);
  const panelRef = ref<HTMLElement | null>(null);
  const isOpen = ref(false);
  const query = ref('');
  const activeIndex = ref(0);

  const { style: popoverStyle, update } = usePaperPopover({
    trigger: triggerRef,
    panel: panelRef,
    isOpen,
    minWidth: 220,
    maxHeight: 340,
  });

  const selectedLabel = computed(
    () => props.options.find((o) => o.value === props.modelValue)?.label || '',
  );

  const showSearch = computed(
    () =>
      props.mode === 'select' &&
      (props.searchable || props.options.length > 10),
  );

  const filtered = computed(() => {
    const keyword =
      props.mode === 'select'
        ? query.value.trim().toLowerCase()
        : props.modelValue.trim().toLowerCase();
    if (!keyword) return props.options;
    return props.options.filter(
      (o) =>
        o.label.toLowerCase().includes(keyword) ||
        o.value.toLowerCase().includes(keyword),
    );
  });

  watch(filtered, () => {
    activeIndex.value = 0;
    void nextTick(update);
  });

  const open = () => {
    if (props.disabled) return;
    query.value = '';
    activeIndex.value = Math.max(
      0,
      filtered.value.findIndex((o) => o.value === props.modelValue),
    );
    isOpen.value = true;
  };

  const toggle = () => {
    if (isOpen.value) isOpen.value = false;
    else open();
  };

  const onTriggerBlur = (event: FocusEvent) => {
    // 焦点移入面板内搜索框时保持展开；移出则收起并通知父级校验
    const next = event.relatedTarget as Node | null;
    if (next && panelRef.value?.contains(next)) return;
    isOpen.value = false;
    emit('blur');
  };

  const selectOption = (option: PaperOption) => {
    emit('update:modelValue', option.value);
    query.value = '';
    isOpen.value = false;
    void nextTick(() => triggerRef.value?.focus());
  };

  const move = (delta: number) => {
    const count = filtered.value.length;
    if (count === 0) return;
    activeIndex.value = (activeIndex.value + delta + count) % count;
  };

  const onInput = (event: Event) => {
    const value = (event.target as HTMLInputElement).value;
    emit('update:modelValue', value);
    activeIndex.value = 0;
    if (!isOpen.value) isOpen.value = true;
  };

  const onTriggerKeydown = (event: KeyboardEvent) => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!isOpen.value) open();
      else move(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (isOpen.value) move(-1);
    } else if (event.key === 'Enter' && isOpen.value) {
      const option = filtered.value[activeIndex.value];
      if (option) {
        event.preventDefault();
        selectOption(option);
      } else if (props.mode === 'combobox') {
        isOpen.value = false;
      }
    } else if (event.key === ' ' && props.mode === 'select') {
      event.preventDefault();
      toggle();
    }
  };

  const onSearchKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'Enter') {
      const option = filtered.value[activeIndex.value];
      if (option) {
        event.preventDefault();
        selectOption(option);
      }
    }
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
