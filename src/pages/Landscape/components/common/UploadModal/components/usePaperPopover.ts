import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type Ref,
} from 'vue';

export interface PaperPopoverOptions {
  trigger: Ref<HTMLElement | null>;
  panel: Ref<HTMLElement | null>;
  isOpen: Ref<boolean>;
  /** 弹层最小宽度，默认跟随触发器 */
  minWidth?: number;
  /** 弹层期望最大高度 */
  maxHeight?: number;
  align?: 'left' | 'right';
}

/**
 * 手账弹窗内的浮层定位：
 * - 浮层 Teleport 到 body，避免被 `.form-pane` 的 overflow-y 裁剪
 * - 根据视口空间自动上下翻转，并跟随触发器滚动重定位
 * - ESC 在捕获阶段拦截，只关闭浮层，不触发外层弹窗的关闭
 */
export function usePaperPopover(options: PaperPopoverOptions) {
  const {
    trigger,
    panel,
    isOpen,
    minWidth = 0,
    maxHeight = 340,
    align = 'left',
  } = options;

  const style = ref<Record<string, string>>({});
  const placement = ref<'bottom' | 'top'>('bottom');

  const update = () => {
    if (!isOpen.value || !trigger.value) return;

    const rect = trigger.value.getBoundingClientRect();
    // 触发器滚出视口时收起浮层，避免浮层悬空
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      isOpen.value = false;
      return;
    }

    const gap = 8;
    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;
    // scrollHeight 反映完整内容高度，避免日历在底部只露出半截却被判为放得下
    const naturalH = panel.value?.scrollHeight || maxHeight;
    const desiredH = Math.min(naturalH, maxHeight);
    const spaceBelow = viewportH - rect.bottom - gap;
    const spaceAbove = rect.top - gap;

    placement.value =
      spaceBelow >= desiredH || spaceBelow >= spaceAbove ? 'bottom' : 'top';

    const available =
      placement.value === 'bottom'
        ? Math.max(120, spaceBelow)
        : Math.max(120, spaceAbove);
    const height = Math.min(desiredH, available, maxHeight);
    const top =
      placement.value === 'bottom'
        ? rect.bottom + gap
        : Math.max(8, rect.top - height - gap);

    const width = Math.max(rect.width, minWidth);
    let left = align === 'right' ? rect.right - width : rect.left;
    left = Math.max(10, Math.min(left, viewportW - width - 10));

    style.value = {
      position: 'fixed',
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${Math.round(width)}px`,
      maxHeight: `${Math.round(height)}px`,
      zIndex: '2150',
    };
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!isOpen.value) return;
    const target = event.target as Node;
    if (trigger.value?.contains(target) || panel.value?.contains(target))
      return;
    isOpen.value = false;
  };

  const onEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !isOpen.value) return;
    event.stopPropagation();
    event.preventDefault();
    isOpen.value = false;
  };

  watch(isOpen, (open) => {
    if (open) void nextTick(update);
  });

  onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onEscape, true);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown, true);
    document.removeEventListener('keydown', onEscape, true);
    window.removeEventListener('resize', update);
    window.removeEventListener('scroll', update, true);
  });

  return { style, placement, update };
}
