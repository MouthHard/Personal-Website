<template>
  <div class="paper-date" :class="{ 'is-invalid': invalid }">
    <button
      :id="inputId"
      ref="triggerRef"
      type="button"
      class="paper-date__trigger"
      :class="{ 'is-open': isOpen }"
      :aria-expanded="isOpen"
      aria-haspopup="dialog"
      :disabled="disabled"
      @click="toggle"
      @keydown="onTriggerKeydown"
      @blur="onTriggerBlur"
    >
      <span
        class="paper-date__value"
        :class="{ 'is-placeholder': !modelValue }"
      >
        {{ displayValue }}
      </span>
      <CalendarIcon class="paper-date__icon" :stroke-width="2.4" />
    </button>

    <Teleport to="body">
      <Transition name="paper-pop">
        <div
          v-if="isOpen"
          ref="panelRef"
          class="paper-date__panel"
          :style="popoverStyle"
          role="dialog"
          aria-label="选择拍摄日期"
          @click.stop
        >
          <div class="paper-date__fastener" aria-hidden="true"><i></i></div>

          <div class="paper-date__head">
            <button
              type="button"
              class="paper-date__arrow"
              aria-label="上一个月"
              :disabled="prevDisabled"
              @click="shiftMonth(-1)"
            >
              <ChevronLeftIcon :stroke-width="2.8" />
            </button>
            <strong class="paper-date__title">
              {{ viewYear }} 年 {{ viewMonth + 1 }} 月
            </strong>
            <button
              type="button"
              class="paper-date__arrow"
              aria-label="下一个月"
              :disabled="nextDisabled"
              @click="shiftMonth(1)"
            >
              <ChevronRightIcon :stroke-width="2.8" />
            </button>
          </div>

          <div class="paper-date__weekday" aria-hidden="true">
            <span v-for="day in weekdays" :key="day">{{ day }}</span>
          </div>

          <div class="paper-date__grid">
            <button
              v-for="cell in cells"
              :key="cell.iso"
              type="button"
              class="paper-date__day"
              :class="{
                'is-out': !cell.inMonth,
                'is-today': cell.isToday,
                'is-selected': cell.iso === modelValue,
                'is-focused': cell.iso === focusISO,
              }"
              :disabled="cell.disabled"
              :aria-label="cell.iso"
              :aria-pressed="cell.iso === modelValue"
              @click="selectISO(cell.iso)"
            >
              {{ cell.day }}
            </button>
          </div>

          <div class="paper-date__foot">
            <button type="button" class="paper-date__foot-btn" @click="clear">
              清除
            </button>
            <button
              type="button"
              class="paper-date__foot-btn paper-date__foot-btn--today"
              @click="selectToday"
            >
              今天
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue';
  import CalendarIcon from '@/pages/Landscape/icons/common/CalendarIcon.vue';
  import ChevronLeftIcon from '@/pages/Landscape/icons/common/ChevronLeftIcon.vue';
  import ChevronRightIcon from '@/pages/Landscape/icons/common/ChevronRightIcon.vue';
  import { usePaperPopover } from '../usePaperPopover';

  defineOptions({ name: 'PaperDatePicker' });

  const props = withDefaults(
    defineProps<{
      modelValue: string;
      max?: string;
      min?: string;
      inputId?: string;
      disabled?: boolean;
      invalid?: boolean;
    }>(),
    {
      disabled: false,
      invalid: false,
    },
  );

  const emit = defineEmits<{
    'update:modelValue': [value: string];
    blur: [];
  }>();

  const pad = (n: number) => String(n).padStart(2, '0');
  const toISO = (year: number, month: number, day: number) =>
    `${year}-${pad(month + 1)}-${pad(day)}`;

  const localToday = () => {
    const now = new Date();
    return toISO(now.getFullYear(), now.getMonth(), now.getDate());
  };

  const parseISO = (value: string): Date | null => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const date = new Date(year, month, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    ) {
      return null;
    }
    return date;
  };

  const maxISO = computed(() => props.max || localToday());
  const minISO = computed(() => props.min || '1900-01-01');
  const todayISO = computed(() => localToday());
  const weekdays = ['一', '二', '三', '四', '五', '六', '日'];

  const initialDate =
    parseISO(props.modelValue) || parseISO(todayISO.value) || new Date();
  const viewYear = ref(initialDate.getFullYear());
  const viewMonth = ref(initialDate.getMonth());
  const focusISO = ref(props.modelValue || todayISO.value);

  const triggerRef = ref<HTMLElement | null>(null);
  const panelRef = ref<HTMLElement | null>(null);
  const isOpen = ref(false);

  const { style: popoverStyle, update } = usePaperPopover({
    trigger: triggerRef,
    panel: panelRef,
    isOpen,
    minWidth: 316,
    maxHeight: 380,
  });

  const displayValue = computed(() => {
    const date = parseISO(props.modelValue);
    if (!date) return '选择拍摄日期';
    return `${date.getFullYear()} / ${pad(date.getMonth() + 1)} / ${pad(date.getDate())}`;
  });

  const prevDisabled = computed(
    () => toISO(viewYear.value, viewMonth.value, 1) <= minISO.value,
  );

  const nextDisabled = computed(() => {
    const maxDate = parseISO(maxISO.value);
    if (!maxDate) return false;
    return (
      viewYear.value > maxDate.getFullYear() ||
      (viewYear.value === maxDate.getFullYear() &&
        viewMonth.value >= maxDate.getMonth())
    );
  });

  const cells = computed(() => {
    const first = new Date(viewYear.value, viewMonth.value, 1);
    // 周一为每周第一天
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(viewYear.value, viewMonth.value, 1 - offset);
    const result: Array<{
      iso: string;
      day: number;
      inMonth: boolean;
      disabled: boolean;
      isToday: boolean;
    }> = [];

    for (let i = 0; i < 42; i += 1) {
      const date = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + i,
      );
      const iso = toISO(date.getFullYear(), date.getMonth(), date.getDate());
      result.push({
        iso,
        day: date.getDate(),
        inMonth: date.getMonth() === viewMonth.value,
        disabled: iso > maxISO.value || iso < minISO.value,
        isToday: iso === todayISO.value,
      });
    }
    return result;
  });

  watch(
    () => props.modelValue,
    (value) => {
      const date = parseISO(value);
      if (date) {
        viewYear.value = date.getFullYear();
        viewMonth.value = date.getMonth();
        focusISO.value = value;
      }
    },
  );

  const syncViewToISO = (iso: string) => {
    const date = parseISO(iso);
    if (!date) return;
    viewYear.value = date.getFullYear();
    viewMonth.value = date.getMonth();
    focusISO.value = iso;
    void nextTick(update);
  };

  const open = () => {
    if (props.disabled) return;
    const base = parseISO(props.modelValue) || parseISO(todayISO.value);
    if (base) {
      viewYear.value = base.getFullYear();
      viewMonth.value = base.getMonth();
      focusISO.value = toISO(
        base.getFullYear(),
        base.getMonth(),
        base.getDate(),
      );
    }
    isOpen.value = true;
  };

  const toggle = () => {
    if (isOpen.value) isOpen.value = false;
    else open();
  };

  const onTriggerBlur = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && panelRef.value?.contains(next)) return;
    isOpen.value = false;
    emit('blur');
  };

  const emitDate = (iso: string) => {
    emit('update:modelValue', iso);
    isOpen.value = false;
    void nextTick(() => triggerRef.value?.focus());
  };

  const selectISO = (iso: string) => {
    if (iso > maxISO.value || iso < minISO.value) return;
    emitDate(iso);
  };

  const clear = () => {
    emitDate('');
  };

  const selectToday = () => {
    emitDate(todayISO.value);
  };

  const shiftMonth = (delta: number) => {
    const date = new Date(viewYear.value, viewMonth.value + delta, 1);
    viewYear.value = date.getFullYear();
    viewMonth.value = date.getMonth();
    void nextTick(update);
  };

  const moveFocus = (deltaDays: number) => {
    const base = parseISO(focusISO.value) || parseISO(todayISO.value);
    if (!base) return;
    const next = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + deltaDays,
    );
    const iso = toISO(next.getFullYear(), next.getMonth(), next.getDate());
    if (iso > maxISO.value || iso < minISO.value) return;
    syncViewToISO(iso);
  };

  const onTriggerKeydown = (event: KeyboardEvent) => {
    if (!isOpen.value) {
      if (['ArrowDown', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        open();
      }
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveFocus(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveFocus(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveFocus(-7);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveFocus(7);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectISO(focusISO.value);
    }
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
