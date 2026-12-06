<template>
  <div id="landscape-app">
    <StarBackground />

    <Header @open-upload="showUploadModal = true" />

    <main class="main-content">
      <!-- 数据加载中/加载失败：星系状态组件（自身绝对定位铺满本容器并双向居中） -->
      <StarSystemState
        v-if="dataLoading || dataError"
        :error="dataError"
        @retry="retryLoad"
      />

      <router-view v-else v-slot="{ Component }">
        <keep-alive :include="cachedViewsArray" :max="5">
          <component :is="Component" v-bind="childProps" />
        </keep-alive>
      </router-view>
    </main>

    <!-- 上传弹窗 -->
    <UploadModal
      :visible="showUploadModal"
      @close="showUploadModal = false"
      @upload="handleUpload"
    />
  </div>
</template>

<script setup lang="ts">
  import {
    ref,
    shallowRef,
    computed,
    onMounted,
    defineAsyncComponent,
  } from 'vue';
  import { useRoute } from 'vue-router';
  import StarSystemState from './components/common/StarSystemState/index.vue';
  import {
    useLandscapeDataStore,
    useInteractionStore,
  } from '@/stores/landscape';
  import type { LandscapeItem } from '@/typesOfPages/landscape';
  import { cachedViews } from '@/constants/landscape';
  import { convertToLandscapeItem } from '@/utils/landscape';

  const cachedViewsArray = [...cachedViews];

  const Header = defineAsyncComponent(
    () => import('./components/Header/index.vue'),
  );

  const StarBackground = defineAsyncComponent(
    () => import('./components/common/StarBackground/index.vue'),
  );

  const UploadModal = defineAsyncComponent(
    () => import('./components/common/UploadModal/index.vue'),
  );

  const searchQuery = ref('');
  const showUploadModal = ref(false);

  const route = useRoute();

  /**
   * 只给真正声明了 props / emits 的页面传参。
   * 之前把 items、search-query、open-detail 无差别传给所有子路由，
   * 会以 DOM 属性形式漏到 Guides、Profile 等页面根节点，
   * 还会触发 "Extraneous non-emits event listeners" 警告。
   */
  const childProps = computed<Record<string, unknown>>(() => {
    const name = String(route.name || '');
    if (name === 'LandscapeHome') {
      return { items: landscapeItems.value, onOpenDetail: openDetail };
    }
    if (name.startsWith('LandscapeCategory')) {
      return {
        items: landscapeItems.value,
        searchQuery: searchQuery.value,
        onOpenDetail: openDetail,
        'onUpdate:searchQuery': (value: string) => {
          searchQuery.value = value;
        },
      };
    }
    return {};
  });

  const dataStore = useLandscapeDataStore();
  const interactionStore = useInteractionStore();

  const landscapeItems = shallowRef<LandscapeItem[]>([]);

  const dataLoading = computed(() => dataStore.loading);
  const dataError = computed(() => dataStore.error);

  const assembleItems = () => {
    const images = dataStore.getAllImages();
    const videos = dataStore.getAllVideos();

    landscapeItems.value = [
      ...images.map(convertToLandscapeItem),
      ...videos.map(convertToLandscapeItem),
    ];

    interactionStore.registerBatch(
      landscapeItems.value.map((item) => ({
        id: String(item.id),
        counts: {
          likes: item.likes,
          loves: item.loves,
          views: item.views,
          favorites: item.bookmarks,
          shares: item.shares,
        },
      })),
    );
  };

  onMounted(async () => {
    await dataStore.ensureLoaded();
    if (!dataStore.error) {
      assembleItems();
    }
  });

  const retryLoad = async () => {
    await dataStore.loadAll();
    if (!dataStore.error) {
      assembleItems();
    }
  };

  const openDetail = (_item: LandscapeItem) => {
    void _item;
  };

  const handleUpload = (_file: File) => {
    showUploadModal.value = false;
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
