<template>
  <!-- 空状态插画：一张摊开的地图纸，路线走到一半断掉，右上角盖着「未收录」邮戳 -->
  <svg
    class="empty-journey"
    viewBox="0 0 260 140"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="ej-paper" x1="0.12" y1="0" x2="0.88" y2="1">
        <stop offset="0" stop-color="#22314e" />
        <stop offset="1" stop-color="#141d30" />
      </linearGradient>
      <radialGradient id="ej-glow" cx="0.5" cy="0.45" r="0.6">
        <stop offset="0" stop-color="#f0c27f" stop-opacity="0.16" />
        <stop offset="1" stop-color="#f0c27f" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="ej-route" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stop-color="#f0c27f" stop-opacity="0.3" />
        <stop offset="1" stop-color="#f0c27f" stop-opacity="0.95" />
      </linearGradient>
    </defs>

    <!-- 纸面下的暖光 -->
    <ellipse cx="132" cy="84" rx="112" ry="58" fill="url(#ej-glow)" />

    <!-- 后层：略错位的第二张纸，叠出厚度 -->
    <rect
      x="44"
      y="46"
      width="150"
      height="88"
      rx="7"
      fill="#0f1728"
      stroke="#8a7346"
      stroke-opacity="0.26"
      transform="rotate(-4 119 90)"
    />

    <!-- 前层纸张 -->
    <rect
      x="56"
      y="36"
      width="150"
      height="88"
      rx="7"
      fill="url(#ej-paper)"
      stroke="#c9a86a"
      stroke-opacity="0.4"
      stroke-width="1.2"
    />

    <!-- 折痕 -->
    <path
      d="M106 36v88M162 36v88"
      stroke="#c9a86a"
      stroke-opacity="0.18"
      stroke-dasharray="3 4"
    />

    <!-- 等高线 -->
    <path
      d="M70 108c9-11 21-15 33-12s17 10 27 7"
      stroke="#f0c27f"
      stroke-opacity="0.13"
      stroke-width="1"
    />
    <path
      d="M74 116c10-8 21-10 31-7"
      stroke="#f0c27f"
      stroke-opacity="0.09"
      stroke-width="1"
    />

    <!-- 左上角一小片水域 -->
    <path
      d="M56 60c10-5 20-3 26 4 5 6 3 13-3 16"
      stroke="#6a98a2"
      stroke-opacity="0.34"
      stroke-width="1"
    />

    <!-- 山脊符号 -->
    <g
      stroke="#c9a86a"
      stroke-opacity="0.3"
      stroke-width="1.1"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M78 96l5-8 5 8" />
      <path d="M90 100l4-6 4 6" />
    </g>

    <!-- 路线：走出一段后断在半途 -->
    <path
      class="ej-route"
      d="M70 118c14 0 20-15 33-22 9-5 16-3 21 3"
      stroke="url(#ej-route)"
      stroke-width="2"
      stroke-dasharray="6 6"
      stroke-linecap="round"
    />

    <!-- 断点：叉号 + 渐散的小点（路没走完） -->
    <g
      class="ej-break"
      stroke="#d9715e"
      stroke-width="2"
      stroke-linecap="round"
    >
      <path d="M119 93l7 7M126 93l-7 7" />
    </g>
    <circle cx="134" cy="87" r="1.5" fill="#d9715e" opacity="0.62" />
    <circle cx="140" cy="97" r="1.1" fill="#d9715e" opacity="0.42" />
    <circle cx="113" cy="82" r="1.1" fill="#d9715e" opacity="0.42" />

    <!-- 邮戳：双环 + 山形 + 底线，压在纸边跨界 -->
    <g
      class="ej-stamp"
      transform="rotate(-11 192 62)"
      stroke="#d9715e"
      stroke-opacity="0.58"
      fill="none"
    >
      <circle
        cx="192"
        cy="62"
        r="25"
        stroke-width="1.4"
        stroke-dasharray="2 3.2"
      />
      <circle cx="192" cy="62" r="19.5" stroke-width="1" />
      <path
        d="M182 68l6-11 5 8 3-4 6 9"
        stroke-width="1.4"
        stroke-linejoin="round"
      />
      <path d="M180 74h24" stroke-width="1.2" stroke-linecap="round" />
    </g>

    <!-- 散落星点 -->
    <g fill="#f0c27f" opacity="0.55">
      <circle class="ej-twinkle" cx="36" cy="40" r="1.4" />
      <circle class="ej-twinkle" cx="228" cy="34" r="1.1" />
      <circle class="ej-twinkle" cx="238" cy="104" r="1.5" />
      <circle class="ej-twinkle" cx="30" cy="112" r="1.1" />
    </g>
  </svg>
</template>

<script setup lang="ts">
  defineOptions({ name: 'EmptyJourneyIcon' });
</script>

<style scoped lang="scss">
  .empty-journey {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  // 路线持续向前走一点又退回，读作「还在找」
  .ej-route {
    animation: ejRouteMarch 2.4s linear infinite;
  }

  @keyframes ejRouteMarch {
    to {
      stroke-dashoffset: -24;
    }
  }

  // 断点轻微呼吸，提示路没走完
  .ej-break {
    animation: ejBreakPulse 2.8s ease-in-out infinite;
  }

  @keyframes ejBreakPulse {
    0%,
    100% {
      opacity: 0.7;
    }

    50% {
      opacity: 1;
    }
  }

  .ej-stamp {
    animation: ejStampFade 5s ease-in-out infinite;
  }

  @keyframes ejStampFade {
    0%,
    100% {
      opacity: 0.82;
    }

    50% {
      opacity: 1;
    }
  }

  .ej-twinkle {
    animation: ejTwinkle 3.6s ease-in-out infinite;
  }

  .ej-twinkle:nth-child(2) {
    animation-delay: 0.9s;
  }

  .ej-twinkle:nth-child(3) {
    animation-delay: 1.8s;
  }

  .ej-twinkle:nth-child(4) {
    animation-delay: 2.6s;
  }

  @keyframes ejTwinkle {
    0%,
    100% {
      opacity: 0.25;
    }

    50% {
      opacity: 0.8;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ej-route,
    .ej-break,
    .ej-stamp,
    .ej-twinkle {
      animation: none;
    }
  }
</style>
