<template>
  <aside class="filter-sidebar">
    <div class="filter-header">
      <span class="header-tape" aria-hidden="true"></span>
      <div class="header-plate">
        <span class="compass" aria-hidden="true">
          <CompassRoseIcon />
        </span>
        <div class="header-copy">
          <span class="header-eyebrow">TRAVEL FILTER</span>
          <h2 class="filter-title">
            <FilterIcon class="filter-icon" :stroke-width="2" />
            <span class="title-text">行囊筛选</span>
          </h2>
        </div>
      </div>
      <button
        v-if="activeFilterCount > 0"
        class="reset-btn"
        title="清除所有筛选"
        @click="clearAllFilters"
      >
        <TrashIcon :stroke-width="2" />
        <span>重置</span>
      </button>
      <button
        class="drawer-close"
        type="button"
        aria-label="关闭筛选"
        @click="emit('closeDrawer')"
      >
        ×
      </button>
    </div>

    <div class="filter-content">
      <div
        v-for="(group, groupIndex) in groups"
        :key="group.id"
        class="filter-group"
        :class="{
          active: activeCategory === group.id,
          open: expandedSections.includes(group.id),
        }"
        :style="{
          '--accent-rgb': group.accent,
          '--accent-deep-rgb': group.deep,
        }"
      >
        <div class="group-head">
          <VisaClipIcon />
          <button
            class="group-trigger"
            :aria-expanded="expandedSections.includes(group.id)"
            @click="toggleSection(group.id)"
          >
            <span class="visa-page">
              <span class="visa-watermark" aria-hidden="true">
                <i class="ripple-ring"></i>
                <i class="ripple-ring"></i>
                <i class="ripple-ring"></i>
                <i class="ripple-ring"></i>
                <i class="ripple-ring"></i>
              </span>
              <span class="visa-sweep" aria-hidden="true"></span>
              <span class="visa-gutter" aria-hidden="true">
                <span class="gutter-hole"></span>
                <span class="gutter-hole"></span>
              </span>
              <span class="visa-seal" aria-hidden="true">
                <span class="seal-outer">
                  <span class="group-icon">
                    <component :is="groupIconMap[group.id]" />
                  </span>
                </span>
              </span>
              <span class="visa-info">
                <span class="group-text">
                  <span class="group-label">{{ group.label }}</span>
                  <span class="group-caption">{{ group.caption }}</span>
                </span>
              </span>
              <!-- 收起组的已选票根：跨组选择不丢，且收起后仍可见 -->
              <span
                v-if="
                  !expandedSections.includes(group.id) &&
                  selectedLabelsOf(group.id).length
                "
                class="group-stubs"
              >
                <span
                  v-for="label in selectedLabelsOf(group.id).slice(0, 4)"
                  :key="label"
                  class="stub-chip"
                >
                  {{ label }}
                </span>
                <span
                  v-if="selectedLabelsOf(group.id).length > 4"
                  class="stub-more"
                >
                  +{{ selectedLabelsOf(group.id).length - 4 }}
                </span>
              </span>
              <span class="chevron-plate">
                <SectionChevronIcon
                  :expanded="expandedSections.includes(group.id)"
                />
              </span>
            </span>
          </button>
        </div>

        <Transition name="unfold">
          <div v-if="expandedSections.includes(group.id)" class="group-options">
            <span class="options-head" aria-hidden="true">
              <span>精选选项 · 可多选</span>
              <span class="head-line"></span>
              <span>{{ String(groupIndex + 1).padStart(2, '0') }} / 05</span>
            </span>
            <div class="options-grid">
              <button
                v-for="(item, index) in group.items"
                :key="item.id"
                :style="{ '--i': index }"
                :class="[
                  'option-card',
                  {
                    selected: selectedOf(group.id).includes(item.id),
                    'is-out':
                      item.count === 0 &&
                      !selectedOf(group.id).includes(item.id),
                  },
                ]"
                :disabled="
                  item.count === 0 && !selectedOf(group.id).includes(item.id)
                "
                :aria-pressed="selectedOf(group.id).includes(item.id)"
                :title="
                  item.count === 0 && !selectedOf(group.id).includes(item.id)
                    ? '与当前已选条件无交集'
                    : undefined
                "
                @click="toggleFilter(group.id, item.id)"
              >
                <span class="ticket-num" aria-hidden="true">
                  {{ String(index + 1).padStart(2, '0') }}
                </span>
                <span class="ticket-label">{{ item.label }}</span>
                <span v-if="item.count > 0" class="ticket-count">
                  {{ item.count }}
                </span>
                <span class="ticket-stamp" aria-hidden="true">✓</span>
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import type { Component } from 'vue';
  import FilterIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/FilterIcon.vue';
  import CompassRoseIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/CompassRoseIcon.vue';
  import VisaClipIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/VisaClipIcon.vue';
  import SectionChevronIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/SectionChevronIcon.vue';
  import GroupLocationIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/GroupLocationIcon.vue';
  import GroupTravelModeIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/GroupTravelModeIcon.vue';
  import GroupSceneryThemeIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/GroupSceneryThemeIcon.vue';
  import GroupDurationIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/GroupDurationIcon.vue';
  import GroupSeasonIcon from '@/pages/Landscape/icons/components/guides/FilterSidebar/GroupSeasonIcon.vue';
  import TrashIcon from '@/pages/Landscape/icons/common/TrashIcon.vue';
  import { FILTER_GROUP_LABELS } from '@/composables/landscape/guides/useGuidesSearchState';

  // 一级分组徽章图标：按 group.id 取用
  const groupIconMap: Record<string, Component> = {
    location: GroupLocationIcon,
    travelMode: GroupTravelModeIcon,
    sceneryTheme: GroupSceneryThemeIcon,
    duration: GroupDurationIcon,
    season: GroupSeasonIcon,
  };

  interface FilterItem {
    id: string;
    label: string;
    count: number;
  }

  interface FacetGroup {
    id: string;
    items: FilterItem[];
  }

  interface Props {
    facets: FacetGroup[];
    selectedFilters: {
      travelMode: string[];
      sceneryTheme: string[];
      location: string[];
      season: string[];
      duration: string[];
    };
    activeFilterCount: number;
    activeCategory: string;
    expandedSections: string[];
  }

  const props = defineProps<Props>();

  // 一级统一为护照签证页造型；accent 为主色、deep 为同色系深色，均为 RGB 三元组
  const GROUP_META: Record<
    string,
    { label: string; caption: string; accent: string; deep: string }
  > = {
    location: {
      label: FILTER_GROUP_LABELS.location,
      caption: 'WHERE TO GO',
      accent: '96, 205, 190',
      deep: '18, 92, 84',
    },
    travelMode: {
      label: FILTER_GROUP_LABELS.travelMode,
      caption: 'HOW TO MOVE',
      accent: '240, 194, 127',
      deep: '124, 79, 24',
    },
    sceneryTheme: {
      label: FILTER_GROUP_LABELS.sceneryTheme,
      caption: 'WHAT TO SEE',
      accent: '129, 178, 240',
      deep: '32, 76, 138',
    },
    duration: {
      label: FILTER_GROUP_LABELS.duration,
      caption: 'HOW LONG',
      accent: '180, 150, 240',
      deep: '86, 58, 140',
    },
    season: {
      label: FILTER_GROUP_LABELS.season,
      caption: 'BEST SEASON',
      accent: '244, 152, 170',
      deep: '140, 56, 80',
    },
  };

  const groups = computed(() =>
    props.facets.map((facet) => ({
      ...GROUP_META[facet.id],
      id: facet.id,
      items: facet.items,
    })),
  );

  const selectedOf = (id: string) =>
    props.selectedFilters[id as keyof Props['selectedFilters']];

  // 该组已选项的 label 列表，供收起态票根 chips 使用
  const selectedLabelsOf = (id: string) => {
    const ids = selectedOf(id);
    if (!ids?.length) return [];
    const group = groups.value.find((g) => g.id === id);
    if (!group) return [];
    return group.items
      .filter((item) => ids.includes(item.id))
      .map((item) => item.label);
  };

  const emit = defineEmits<{
    (e: 'toggleSection', section: string): void;
    (e: 'toggleFilter', category: string, value: string): void;
    (e: 'clearAllFilters'): void;
    (e: 'closeDrawer'): void;
  }>();

  const toggleSection = (section: string) => {
    emit('toggleSection', section);
  };

  const toggleFilter = (category: string, value: string) => {
    emit('toggleFilter', category, value);
  };

  const clearAllFilters = () => {
    emit('clearAllFilters');
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
