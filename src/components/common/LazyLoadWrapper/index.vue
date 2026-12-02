<template>
  <div ref="containerRef" class="lazy-load-wrapper">
    <div v-if="!isVisible" class="placeholder">
      <div class="skeleton"></div>
    </div>
    <!-- 用 CSS 动画代替 Transition：slot 里可能是多根节点组件，
         Transition 只接受单根，否则控制台会刷警告 -->
    <div v-if="isVisible" class="lazy-reveal">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue';

  const containerRef = ref<HTMLElement | null>(null);
  const isVisible = ref(false);
  let observer: IntersectionObserver | null = null;

  onMounted(() => {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            isVisible.value = true;
            observer?.disconnect();
          }
        });
      },
      {
        rootMargin: '100px',
        threshold: 0.1,
      },
    );

    if (containerRef.value) {
      observer.observe(containerRef.value);
    }
  });

  onUnmounted(() => {
    observer?.disconnect();
  });
</script>

<style scoped lang="scss">
  .lazy-load-wrapper {
    min-height: 200px;
  }

  .placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
  }

  .skeleton {
    width: 100%;
    height: 400px;
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.05) 25%,
      rgba(255, 255, 255, 0.1) 50%,
      rgba(255, 255, 255, 0.05) 75%
    );
    background-size: 200% 100%;
    animation: skeleton-loading 1.5s infinite;
    border-radius: 12px;
  }

  @keyframes skeleton-loading {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }

  .lazy-reveal {
    animation: lazy-reveal 0.3s ease both;
  }

  @keyframes lazy-reveal {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .lazy-reveal {
      animation: none;
    }
  }
</style>
