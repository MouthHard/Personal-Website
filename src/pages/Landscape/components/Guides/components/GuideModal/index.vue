<template>
  <transition name="modal">
    <div
      v-if="visible"
      class="guide-modal-overlay"
      @click.self="$emit('close')"
    >
      <div
        ref="containerRef"
        :class="['guide-modal', `mode-${travelModeClass}`]"
        role="dialog"
        aria-modal="true"
        :aria-label="`攻略详情：${guide.title}`"
        tabindex="-1"
        @click.stop
      >
        <button class="modal-close" @click="$emit('close')">×</button>

        <div class="modal-layout">
          <div class="modal-left">
            <div class="modal-left-content">
              <ModalContent :guide="guide" />
            </div>
          </div>

          <div class="modal-right">
            <ModalHeader
              :guide="guide"
              :counts="getCount()"
              :is-liked="isLiked"
              :is-loved="isLoved"
              :is-favorited="isFavorited"
              @toggle-like="handleToggleLike"
              @toggle-love="handleToggleLove"
              @toggle-favorite="handleToggleFavorite"
              @share="$emit('share', guide)"
            />
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import ModalHeader from './components/ModalHeader/index.vue';
  import ModalContent from './components/ModalContent/index.vue';
  import { showMessage, createSimpleInteractionItem } from '@/utils/landscape';
  import { travelModeMap } from '@/constants/landscape';
  import { useInteractionStore } from '@/stores/landscape';
  import { useModalA11y } from '@/composables/landscape/useModalA11y';
  import type { GlobalGuide } from '@/typesOfPages/landscape/data';

  interface Props {
    visible: boolean;
    guide: GlobalGuide;
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    (e: 'close'): void;
    (e: 'like', guide: GlobalGuide): void;
    (e: 'love', guide: GlobalGuide): void;
    (e: 'bookmark', guide: GlobalGuide): void;
    (e: 'share', guide: GlobalGuide): void;
  }>();

  const containerRef = ref<HTMLElement | null>(null);

  // ESC 关闭 + 焦点陷阱 + 滚动锁（切走页面时由父级关闭弹窗触发解锁）
  useModalA11y(() => props.visible, {
    container: containerRef,
    onClose: () => emit('close'),
  });

  const interactionStore = useInteractionStore();

  const travelModeClass = computed(() => {
    const mode = props.guide.travelMode || 'self-drive';
    return travelModeMap[mode]?.class || 'default';
  });

  const getCount = () => interactionStore.getCount(props.guide.id);
  const isLiked = computed(() => interactionStore.isLiked(props.guide.id));
  const isLoved = computed(() => interactionStore.isLoved(props.guide.id));
  const isFavorited = computed(() =>
    interactionStore.isFavorited(props.guide.id),
  );

  const handleToggleLike = () => {
    const item = createSimpleInteractionItem(
      props.guide.id,
      'guide',
      props.guide.title,
      {
        image: props.guide.cover,
        location: props.guide.location,
      },
    );
    const liked = interactionStore.toggleLike(item);
    if (liked) {
      showMessage.like.success(props.guide.title);
    } else {
      showMessage.like.cancel();
    }
  };

  const handleToggleLove = () => {
    const item = createSimpleInteractionItem(
      props.guide.id,
      'guide',
      props.guide.title,
      {
        image: props.guide.cover,
        location: props.guide.location,
      },
    );
    const loved = interactionStore.toggleLove(item);
    if (loved) {
      showMessage.love.success(props.guide.title, 'guide');
    } else {
      showMessage.love.cancel(props.guide.title, 'guide');
    }
  };

  const handleToggleFavorite = () => {
    const item = createSimpleInteractionItem(
      props.guide.id,
      'guide',
      props.guide.title,
      {
        image: props.guide.cover,
        location: props.guide.location,
      },
    );
    const favorited = interactionStore.toggleFavorite(item);
    if (favorited) {
      showMessage.favorite.success(props.guide.title, 'guide');
    } else {
      showMessage.favorite.cancel(props.guide.title, 'guide');
    }
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
