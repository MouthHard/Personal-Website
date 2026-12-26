<template>
  <header class="landscape-header">
    <div class="logo" @click="router.push('/landscape/home')">
      <div class="logo-icon">
        <CameraIcon :stroke-width="2" />
      </div>
      <span class="logo-text">风景</span>
    </div>

    <nav class="category-nav">
      <router-link
        v-for="(nav, index) in mainNavs"
        :key="nav.path"
        :to="nav.path"
        class="nav-item"
        :class="{ active: isActiveNav(nav.path) }"
        @mousemove="handleNavMove"
        @mouseleave="handleNavLeave"
      >
        <span class="nav-index" aria-hidden="true">
          {{ String(index + 1).padStart(2, '0') }}
        </span>
        <span class="nav-grain" aria-hidden="true" />
        <span class="nav-glare" aria-hidden="true" />
        <div v-if="isActiveNav(nav.path)" class="active-indicator-left">
          <CameraIcon :stroke-width="2.5" />
        </div>
        <span class="nav-icon">
          <component :is="navIconMap[nav.path]" :stroke-width="2" />
        </span>
        <span class="nav-text">
          <span
            v-for="(char, charIndex) in nav.name"
            :key="charIndex"
            class="nav-char"
            :style="{ '--char-index': charIndex }"
          >
            {{ char }}
          </span>
        </span>
        <div v-if="isActiveNav(nav.path)" class="active-indicator-right">
          <SunAltIcon />
        </div>
      </router-link>
    </nav>

    <div class="user-actions">
      <button
        class="action-btn upload-btn"
        type="button"
        title="上传作品"
        @click="emit('open-upload')"
      >
        <span class="btn-icon"><UploadIcon :stroke-width="2" /></span>
        <span class="btn-label">上传</span>
        <span class="btn-sheen" aria-hidden="true" />
      </button>
      <button
        class="action-btn settings-btn"
        type="button"
        title="设置"
        @click="goToSettings"
      >
        <span class="btn-icon"><SettingsIcon /></span>
        <span class="btn-label">设置</span>
        <span class="btn-sheen" aria-hidden="true" />
      </button>
      <button
        class="action-btn home-btn"
        type="button"
        title="返回网站主页"
        @click="goToHome"
      >
        <span class="btn-icon"><BuildingIcon :stroke-width="2" /></span>
        <span class="btn-label">返回网站主页</span>
        <span class="btn-sheen" aria-hidden="true" />
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
  import { useRouter, useRoute } from 'vue-router';
  import type { Component } from 'vue';
  import CameraIcon from '@/pages/Landscape/icons/common/CameraIcon.vue';
  import UploadIcon from '@/pages/Landscape/icons/common/UploadIcon.vue';
  import BuildingIcon from '@/pages/Landscape/icons/common/BuildingIcon.vue';
  import SettingsIcon from '@/pages/Landscape/icons/common/SettingsIcon.vue';
  import SunAltIcon from '@/pages/Landscape/icons/common/SunIcon.vue';
  import NavHomeIcon from '@/pages/Landscape/icons/components/header/NavHomeIcon.vue';
  import NavCategoryIcon from '@/pages/Landscape/icons/components/header/NavCategoryIcon.vue';
  import NavGuidesIcon from '@/pages/Landscape/icons/components/header/NavGuidesIcon.vue';
  import NavPhotographersIcon from '@/pages/Landscape/icons/components/header/NavPhotographersIcon.vue';
  import NavProfileIcon from '@/pages/Landscape/icons/components/header/NavProfileIcon.vue';
  import NavSearchIcon from '@/pages/Landscape/icons/components/header/NavSearchIcon.vue';
  import { mainNavs } from '@/constants/landscape';

  const router = useRouter();
  const route = useRoute();
  const emit = defineEmits<{
    'open-upload': [];
  }>();

  const navIconMap: Record<string, Component> = {
    '/landscape/home': NavHomeIcon,
    '/landscape/search': NavSearchIcon,
    '/landscape/category': NavCategoryIcon,
    '/landscape/guides': NavGuidesIcon,
    '/landscape/photographers': NavPhotographersIcon,
    '/landscape/profile': NavProfileIcon,
  };

  const isActiveNav = (path: string) => {
    return route.path === path || route.path.startsWith(path + '/');
  };

  // 视线跟随高光：把鼠标相对按钮的位置写入 CSS 变量，金属反光跟手移动
  const handleNavMove = (event: MouseEvent) => {
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--glare-x', `${x}%`);
    el.style.setProperty('--glare-y', `${y}%`);
  };

  const handleNavLeave = (event: MouseEvent) => {
    const el = event.currentTarget as HTMLElement;
    el.style.removeProperty('--glare-x');
    el.style.removeProperty('--glare-y');
  };

  const goToHome = () => {
    router.push('/');
  };

  const goToSettings = () => {
    router.push('/landscape/setting');
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
