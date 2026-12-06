<template>
  <aside class="tree-sidebar">
    <div class="sidebar-header">
      <div class="title-block">
        <h3>分类导航</h3>
        <span class="subtitle">CONSTELLATION MAP</span>
        <span v-if="searchQuery" class="search-hint">
          <i class="hint-dot" aria-hidden="true"></i>
          关键词「{{ searchQuery }}」·
          {{ resultCount ?? countItems.length }} 件命中
        </span>
      </div>
      <button v-if="hasActiveFilters" class="reset-btn" @click="$emit('reset')">
        <TrashIcon />
        重置
      </button>
    </div>

    <div class="tree-container">
      <div class="tree-level-1">
        <div
          v-for="dim in dimensions"
          :key="dim.id"
          class="level-1-item"
          :class="{
            active: activeDimension === dim.id,
            expanded: expandedDimensions.includes(dim.id),
          }"
          :style="{ '--accent': dimensionAccents[dim.id] ?? '96 165 250' }"
        >
          <div
            class="item-header"
            role="button"
            tabindex="0"
            :aria-expanded="expandedDimensions.includes(dim.id)"
            @click="toggleDimension(dim.id)"
            @keydown.enter.prevent="toggleDimension(dim.id)"
            @keydown.space.prevent="toggleDimension(dim.id)"
          >
            <span
              class="node"
              :class="{ open: expandedDimensions.includes(dim.id) }"
            >
              <SidebarIcon :name="dim.id" />
            </span>
            <span class="item-text">
              <span class="item-label">{{ dim.name }}</span>
              <span class="item-meta">
                {{ getCategories(dim.id).length }} 组分类 ·
                {{ getDimensionCount(dim.id) }} 件作品
              </span>
            </span>
            <span class="expand-icon">
              <ChevronDownIcon v-if="expandedDimensions.includes(dim.id)" />
              <ChevronRightIcon v-else />
            </span>
          </div>

          <Transition
            name="tree-expand"
            @enter="onExpandEnter"
            @after-enter="onExpandAfterEnter"
            @leave="onExpandLeave"
            @after-leave="onExpandAfterLeave"
          >
            <div
              v-if="expandedDimensions.includes(dim.id)"
              class="tree-level-2"
            >
              <div
                v-for="cat in getCategories(dim.id)"
                :key="cat.id"
                :class="[
                  'level-2-item',
                  {
                    active:
                      selectedCategory?.id === cat.id &&
                      activeDimension === dim.id,
                    expanded: expandedCategories.includes(
                      `${dim.id}-${cat.id}`,
                    ),
                    'has-children': !!(cat.children && cat.children.length),
                    empty:
                      getCategoryCountSum(dim.id, cat.id, cat.children) === 0,
                  },
                ]"
              >
                <span class="shell-frame" aria-hidden="true"></span>
                <span class="hover-fx" aria-hidden="true">
                  <i></i>
                  <i></i>
                  <i></i>
                </span>
                <div
                  class="item-header"
                  role="button"
                  tabindex="0"
                  :aria-expanded="
                    expandedCategories.includes(`${dim.id}-${cat.id}`)
                  "
                  @click="toggleCategory(dim.id, cat)"
                  @keydown.enter.prevent="toggleCategory(dim.id, cat)"
                  @keydown.space.prevent="toggleCategory(dim.id, cat)"
                >
                  <span class="item-icon">
                    <SidebarIcon :name="cat.id" />
                    <span class="icon-fx" aria-hidden="true"></span>
                  </span>
                  <span class="item-label">{{ cat.name }}</span>
                  <span class="item-count">
                    {{ getCategoryCountSum(dim.id, cat.id, cat.children) }}
                  </span>
                </div>

                <Transition
                  name="tree-expand"
                  @enter="onExpandEnter"
                  @after-enter="onExpandAfterEnter"
                  @leave="onExpandLeave"
                  @after-leave="onExpandAfterLeave"
                >
                  <div
                    v-if="
                      cat.children &&
                      cat.children.length > 0 &&
                      expandedCategories.includes(`${dim.id}-${cat.id}`)
                    "
                    class="tree-level-3"
                  >
                    <div
                      v-for="child in cat.children"
                      :key="child.id"
                      :class="[
                        'level-3-item',
                        {
                          active: isSubCategoryActive(dim.id, cat.id, child.id),
                          empty:
                            getCategoryCount(dim.id, cat.id, child.id) === 0,
                        },
                      ]"
                      role="button"
                      tabindex="0"
                      :aria-current="
                        isSubCategoryActive(dim.id, cat.id, child.id)
                          ? 'true'
                          : undefined
                      "
                      @click.stop="selectSubCategory(dim.id, cat, child)"
                      @keydown.enter.prevent="
                        selectSubCategory(dim.id, cat, child)
                      "
                      @keydown.space.prevent="
                        selectSubCategory(dim.id, cat, child)
                      "
                    >
                      <span class="active-aura" aria-hidden="true"></span>
                      <span class="shell-frame" aria-hidden="true"></span>
                      <span class="hover-fx" aria-hidden="true">
                        <i></i>
                        <i></i>
                        <i></i>
                      </span>
                      <span class="item-icon">
                        <SidebarIcon :name="child.id" />
                        <span class="icon-fx" aria-hidden="true"></span>
                      </span>
                      <span class="item-label">{{ child.name }}</span>
                      <span class="item-count">
                        {{ getCategoryCount(dim.id, cat.id, child.id) }}
                      </span>
                    </div>
                  </div>
                </Transition>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
  import type { LandscapeItem } from '@/typesOfPages/landscape';
  import type { Category } from '@/constants/landscape/categories';
  import { categoryGroups } from '@/constants/landscape/categories';
  import { computed, h } from 'vue';
  import { dimensions } from '@/constants/landscape';
  import TrashIcon from '@/pages/Landscape/icons/common/TrashIcon.vue';
  import ChevronDownIcon from '@/pages/Landscape/icons/common/ChevronDownIcon.vue';
  import ChevronRightIcon from '@/pages/Landscape/icons/common/ChevronRightIcon.vue';

  interface Props {
    /** 用于计算各分类数量的池：已应用搜索词与媒体类型，但不含分类选择 */
    countItems: LandscapeItem[];
    /** 当前列表实际结果数（含分类与筛选），提示语用它才对得上列表 */
    resultCount?: number;
    /** 已确认的搜索词，用于提示「当前数量是按关键词统计的」 */
    searchQuery?: string;
    activeDimension: string;
    selectedCategory: Category | null;
    selectedSubCategory: Category | null;
    expandedDimensions: string[];
    expandedCategories: string[];
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    'update:activeDimension': [value: string];
    'update:selectedCategory': [value: Category | null];
    'update:selectedSubCategory': [value: Category | null];
    'update:expandedDimensions': [value: string[]];
    'update:expandedCategories': [value: string[]];
    reset: [];
  }>();

  // 每个维度一束极光色，外壳保持月光银
  const dimensionAccents: Record<string, string> = {
    theme: '230 160 45',
    location: '45 212 191',
  };

  // SVG 图标路径（24×24，线性风格）
  const iconPaths: Record<string, string[]> = {
    theme: [
      'M12 3a9 9 0 1 0 0 18h1.4a2.4 2.4 0 0 0 0-4.8H12a2.2 2.2 0 0 1 0-4.4h2.2A4.8 4.8 0 0 0 19 7.2 5.2 5.2 0 0 0 14 3Z',
      'M7.5 11h.01',
      'M9.5 7h.01',
      'M14 6.5h.01',
      'M17 9h.01',
    ],
    location: [
      'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z',
      'M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    ],
    landform: ['M2 20 8 7l4 7 3-5 7 11H2Z', 'M6 20l2-4', 'M16 20l2-5'],
    water: [
      'M2 14c2-2.5 4-2.5 6 0s4 2.5 6 0 4-2.5 6 0',
      'M2 19c2-2.5 4-2.5 6 0s4 2.5 6 0 4-2.5 6 0',
      'M12 3s4 5 4 8a4 4 0 0 1-8 0c0-3 4-8 4-8Z',
    ],
    vegetation: [
      'M12 21V10',
      'M12 14c-3 0-5-2-5-4 3 0 5 2 5 4Z',
      'M12 14c3 0 5-2 5-4-3 0-5 2-5 4Z',
      'M12 10c-2 0-3.5-1.5-3.5-3.5C10.5 6.5 12 8 12 10Z',
      'M12 10c2 0 3.5-1.5 3.5-3.5C13.5 8.5 12 10 12 10Z',
    ],
    sky: ['M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z'],
    urban: [
      'M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16',
      'M16 9h2a2 2 0 0 1 2 2v10',
      'M8 7h4',
      'M8 11h4',
      'M8 15h4',
      'M2 21h20',
    ],
    china: [
      'M3 21h18',
      'M5 21V10h14v11',
      'M3 10l9-6 9 6',
      'M9 21v-6',
      'M15 21v-6',
    ],
    overseas: [
      'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z',
      'M2 12h20',
      'M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z',
    ],
    mountain: ['m8 3 4 8 5-5 5 15H2L8 3Z'],
    valley: ['M3 21V8l4 3 2-5v15', 'M21 21V8l-4 3-2-5v15', 'M9 21h6'],
    forest: ['M12 2 7 10h3l-4 6h5v6h2v-6h5l-4-6h3L12 2Z'],
    grassland: [
      'M12 21V9',
      'M12 13c-3 0-5-2-5-4 3 0 5 2 5 4Z',
      'M12 13c3 0 5-2 5-4-3 0-5 2-5 4Z',
      'M12 9c-2 0-3.5-1.5-3.5-3.5C10.5 5.5 12 7 12 9Z',
      'M12 9c2 0 3.5-1.5 3.5-3.5C13.5 5.5 12 7 12 9Z',
    ],
    beach: [
      'M12 2a10 10 0 0 0-10 10h20A10 10 0 0 0 12 2Z',
      'M12 12v8a2 2 0 0 0 4 0',
      'M12 2v2',
    ],
    spring: [
      'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
      'M12 10V6',
      'M12 14v4',
      'M10 12H6',
      'M14 12h4',
      'M9 9 6 6',
      'M15 9l3-3',
      'M9 15l-3 3',
      'M15 15l3 3',
    ],
    'morning-glow': [
      'M12 2v4',
      'M5 9l2 2',
      'M19 9l-2 2',
      'M2 18h20',
      'M6 18a6 6 0 0 1 12 0',
      'M4 22h16',
    ],
    starry: [
      'M12 2.5 15 9l7 .6-5.3 4.6 1.6 6.8L12 17.5 5.7 21l1.6-6.8L2 9.6 9 9l3-6.5Z',
    ],
    aurora: [
      'M4 21c0-6 2-8 2-13S8 4 8 3',
      'M10 21c0-6 2-8 2-13s2-4 2-5',
      'M16 21c0-6 2-8 2-13s2-4 2-5',
    ],
    clouds: [
      'M6 18a4 4 0 0 1 0-8 5 5 0 0 1 9.5-1.5A3.5 3.5 0 0 1 19 18H6Z',
      'M4 21h16',
    ],
    desert: [
      'M2 19c3-4 6-4 9 0 3-4 6-4 9 0',
      'M12 3v9',
      'M9 9l3-3 3 3',
      'M4 22h16',
    ],
    glacier: [
      'M3 20 9 5l3 8 3-6 6 13H3Z',
      'M9 5l3 8 3-6',
      'M6 14h3',
      'M15 16h3',
    ],
    'snow-scene': [
      'M12 2v20',
      'M2 12h20',
      'M5 5l14 14',
      'M19 5 5 19',
      'M12 2l-2 3m2-3 2 3',
    ],
    lake: [
      'M2 15c3-3 6-3 9 0s6 3 9 0',
      'M2 19c3-3 6-3 9 0s6 3 9 0',
      'M8 9l4-5 4 5',
    ],
    waterfall: [
      'M4 4h16',
      'M7 4v10',
      'M12 4v14',
      'M17 4v11',
      'M4 20c3-2 5-2 8 0s5 2 8 0',
    ],
    river: [
      'M3 4c4 0 4 5 9 5s5-5 9-5',
      'M3 11c4 0 4 5 9 5s5-5 9-5',
      'M3 18c4 0 4 5 9 5s5-5 9-5',
    ],
    wetland: [
      'M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
      'M6 18V9',
      'M6 12c-2 0-3-1-3-3 2 0 3 1 3 3Z',
      'M6 12c2 0 3-1 3-3-2 0-3 1-3 3Z',
      'M16 18v-6',
      'M16 14c-1.5 0-2.5-1-2.5-2.5 1.5 0 2.5 1 2.5 2.5Z',
    ],
    flowers: [
      'M12 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
      'M12 8c-1-3 1-5 1-5s2 2 1 5',
      'M9 10c-3-1-5 1-5 1s2 2 5 1',
      'M15 10c3-1 5 1 5 1s-2 2-5 1',
      'M10 15c-2 2-1 5-1 5s3-1 3-4',
      'M14 15c2 2 1 5 1 5s-3-1-3-4',
    ],
    skyline: [
      'M3 21h18',
      'M5 21V9h4v12',
      'M9 21V4h6v17',
      'M15 21v-8h4v8',
      'M11 7h2',
      'M11 11h2',
      'M11 15h2',
    ],
    nightview: [
      'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z',
      'M3 21h18',
      'M7 21v-4h4v4',
    ],
    street: ['M4 21 8 3', 'M20 21 16 3', 'M12 5v2', 'M12 11v2', 'M12 17v2'],
    heritage: [
      'M3 21h18',
      'M5 21V10l7-6 7 6v11',
      'M9 21v-7h6v7',
      'M3 10l9-7 9 7',
    ],
    'china-west': ['m8 3 4 8 5-5 5 15H2L8 3Z'],
    'china-east': [
      'M2 9c2-3 4-3 6 0s4 3 6 0 4-3 6 0',
      'M2 15c2-3 4-3 6 0s4 3 6 0 4-3 6 0',
    ],
    'china-north': ['M12 2v20', 'M2 12h20', 'M5 5l14 14', 'M19 5 5 19'],
    'china-south': [
      'M11 20A7 7 0 0 1 4 13c0-5 4-9 9-9h7v7a9 9 0 0 1-9 9Z',
      'M8 17c2-4 5-7 9-9',
    ],
    europe: [
      'M4 21V8l2-4 2 4v13',
      'M16 21V8l2-4 2 4v13',
      'M8 21V11h8v10',
      'M10 21v-5h4v5',
      'M12 3v4',
    ],
    americas: [
      'M3 21h18',
      'M5 21V10h14v11',
      'M3 10l9-6 9 6',
      'M9 21v-6',
      'M15 21v-6',
    ],
    asia: [
      'M3 5c3 1.5 6 2 9 2s6-.5 9-2',
      'M5 5v3',
      'M19 5v3',
      'M6 10h12',
      'M9 10v11',
      'M15 10v11',
      'M8 21h8',
    ],
    oceania: [
      'M12 21V10',
      'M12 10c-3-3-7-3-9 0 3-1 6 0 9 0Z',
      'M12 10c3-3 7-3 9 0-3-1-6 0-9 0Z',
      'M12 10c-2-4-1-7 2-8 1 2 1 5-2 8Z',
    ],
    africa: [
      'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
      'M12 1v3',
      'M12 20v3',
      'M1 12h3',
      'M20 12h3',
      'M4.2 4.2l2.1 2.1',
      'M17.7 17.7l2.1 2.1',
      'M19.8 4.2l-2.1 2.1',
      'M6.3 17.7l-2.1 2.1',
    ],
    antarctica: [
      'M12 3v18',
      'M4 8l8 4 8-4',
      'M4 16l8-4 8 4',
      'M4 8 2 5',
      'M20 8l2-3',
      'M4 16l-2 3',
      'M20 16l2 3',
    ],
    sparkle: ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z'],
  };

  const SidebarIcon = (props: { name: string }) =>
    h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 1.8,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        class: 'sidebar-svg',
        'aria-hidden': 'true',
      },
      (iconPaths[props.name] ?? iconPaths.sparkle).map((d) => h('path', { d })),
    );

  const hasActiveFilters = computed(() => {
    return (
      props.selectedSubCategory !== null || props.selectedCategory !== null
    );
  });

  const getCategories = (dimId: string) => {
    const group = categoryGroups.find((g) => g.key === dimId);
    return group?.categories || [];
  };

  // 获取数据在该维度的第一个 tag（避免重复计数）
  const getFirstTagInDimension = (item: LandscapeItem, dimId: string) => {
    if (!item.categoryTags || item.categoryTags.length === 0) {
      return null;
    }
    return item.categoryTags.find((tag) => tag.dimension === dimId) || null;
  };

  // 维度下的作品总数：每件作品只按该维度的第一个 tag 计一次
  const getDimensionCount = (dimId: string) => {
    return props.countItems.filter(
      (item) => getFirstTagInDimension(item, dimId) !== null,
    ).length;
  };

  // 三类计数：只匹配该维度的第一个 tag
  const getCategoryCount = (dimId: string, catId: string, childId: string) => {
    return props.countItems.filter((item) => {
      const firstTag = getFirstTagInDimension(item, dimId);
      return (
        firstTag &&
        firstTag.category === catId &&
        firstTag.subCategory === childId
      );
    }).length;
  };

  // 二类计数：只匹配该维度的第一个 tag 的 category
  const getCategoryCountSum = (
    dimId: string,
    catId: string,
    children?: Category[],
  ) => {
    if (!children || children.length === 0) {
      return 0;
    }

    return props.countItems.filter((item) => {
      const firstTag = getFirstTagInDimension(item, dimId);
      return firstTag && firstTag.category === catId;
    }).length;
  };

  const isSubCategoryActive = (
    dimId: string,
    catId: string,
    childId: string,
  ) => {
    return (
      props.selectedSubCategory?.id === childId &&
      props.selectedCategory?.id === catId &&
      props.activeDimension === dimId
    );
  };

  const setStagger = (el: HTMLElement, enable: boolean) => {
    Array.from(el.children).forEach((child, index) => {
      (child as HTMLElement).style.animationDelay = enable
        ? `${index * 40}ms`
        : '';
    });
  };

  const onExpandEnter = (el: Element) => {
    const node = el as HTMLElement;
    node.style.height = '0px';
    setStagger(node, true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        node.style.height = `${node.scrollHeight}px`;
      });
    });
  };

  const onExpandAfterEnter = (el: Element) => {
    const node = el as HTMLElement;
    node.style.height = '';
    setStagger(node, false);
  };

  const onExpandLeave = (el: Element) => {
    const node = el as HTMLElement;
    setStagger(node, false);
    node.style.height = `${node.scrollHeight}px`;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        node.style.height = '0px';
        node.style.opacity = '0';
      });
    });
  };

  const onExpandAfterLeave = (el: Element) => {
    const node = el as HTMLElement;
    node.style.height = '';
    node.style.opacity = '';
  };

  const toggleDimension = (dimId: string) => {
    const isOpen = props.expandedDimensions.includes(dimId);
    // 一级也手风琴：展开当前维度时收起其他维度；再次点击当前维度则收起。
    // 二级组状态不清空，切回来时能恢复上次展开的分支。
    const newExpanded = isOpen ? [] : [dimId];
    emit('update:expandedDimensions', newExpanded);
    emit('update:activeDimension', dimId);
    emit('update:selectedCategory', null);
    emit('update:selectedSubCategory', null);
  };

  const toggleCategory = (dimId: string, cat: Category) => {
    const key = `${dimId}-${cat.id}`;
    const prefix = `${dimId}-`;
    const isOpen = props.expandedCategories.includes(key);

    // 二级组手风琴：同维度只保留一个展开组；再次点击当前组则收起。
    // 不同维度互不影响，一级维度也不参与互斥。
    const newExpanded = props.expandedCategories.filter(
      (item) => !item.startsWith(prefix),
    );
    if (!isOpen) {
      newExpanded.push(key);
    }

    emit('update:expandedCategories', newExpanded);
    emit('update:activeDimension', dimId);
    emit('update:selectedCategory', cat);
    emit('update:selectedSubCategory', null);
  };

  const selectSubCategory = (dimId: string, cat: Category, child: Category) => {
    emit('update:activeDimension', dimId);
    emit('update:selectedCategory', cat);
    emit('update:selectedSubCategory', child);
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
