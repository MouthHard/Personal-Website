<template>
  <div class="modal-content-wrapper">
    <!-- 卷首语：海图纸上的摘句 -->
    <div :class="['chart-intro', `mode-${travelModeClass}`]">
      <span class="chart-gridline" aria-hidden="true"></span>
      <StarburstIcon class="rose-mark" aria-hidden="true" :stroke-width="1.4" />
      <div class="intro-head">
        <span class="intro-kicker">卷首语</span>
        <span class="intro-no">编号 {{ serial }}</span>
      </div>
      <p>{{ guide.excerpt }}</p>
    </div>

    <!-- 富文本正文 -->
    <div
      v-if="guide.content"
      class="modal-content"
      v-html="sanitizedContent"
    ></div>

    <!-- 分节笔记：编号章节 -->
    <div v-if="guide.sections && guide.sections.length" class="leg-notes">
      <div
        v-for="(section, index) in guide.sections"
        :key="index"
        class="leg-note"
      >
        <div class="leg-badge">
          <span class="leg-num">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="leg-caption">章节</span>
        </div>
        <div class="leg-body">
          <h4 class="leg-title">{{ section.title }}</h4>
          <ul class="leg-items">
            <li v-for="(item, idx) in section.items" :key="idx">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 装备清单：分类准备清单 -->
    <div
      v-if="guide.equipments && guide.equipments.length"
      class="supply-checklist"
    >
      <div class="sheet-heading">
        <span class="sheet-icon"><LayersIcon /></span>
        <h4>装备清单</h4>
        <span class="sheet-rule" aria-hidden="true"></span>
      </div>
      <div class="supply-grid">
        <div
          v-for="(equipment, index) in guide.equipments"
          :key="index"
          class="supply-card"
        >
          <span class="supply-clip" aria-hidden="true"></span>
          <div class="supply-card-head">
            <span class="supply-icon">
              <component
                :is="resolveEquipIcon(equipment.icon, equipment.title)"
                :stroke-width="1.9"
              />
            </span>
            <span class="supply-title">{{ equipment.title }}</span>
            <span class="supply-index">
              {{ String(index + 1).padStart(2, '0') }}
            </span>
          </div>
          <ul class="supply-items">
            <li v-for="(item, idx) in equipment.items" :key="idx">
              <span class="check-box" aria-hidden="true"></span>
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 实用提示：便签卡片 -->
    <div v-if="guide.tips && guide.tips.length" class="sea-notes">
      <div class="sheet-heading">
        <span class="sheet-icon"><LightbulbIcon /></span>
        <h4>出行备忘</h4>
        <span class="sheet-rule" aria-hidden="true"></span>
      </div>
      <div class="notes-list">
        <div
          v-for="(tip, index) in guide.tips"
          :key="index"
          :class="['note-card', `note-${tip.type || 'info'}`]"
        >
          <span class="note-tape" aria-hidden="true"></span>
          <span class="note-icon">
            <SparkleIcon v-if="tip.type === 'tip'" :stroke-width="2" />
            <InfoIcon v-else :stroke-width="2" />
          </span>
          <div class="note-content">
            <h5 class="note-title">{{ tip.title }}</h5>
            <p class="note-text">{{ tip.content }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 行程参数：速览表 -->
    <div v-if="hasExtraInfo" class="nav-section">
      <div class="sheet-heading">
        <span class="sheet-icon"><InfoIcon /></span>
        <h4>行程速览</h4>
        <span class="sheet-rule" aria-hidden="true"></span>
      </div>
      <div class="nav-sheet">
        <div v-if="guide.bestTime" class="nav-row">
          <span class="nav-label">最佳时节</span>
          <span class="nav-value">{{ guide.bestTime }}</span>
          <span class="nav-dots" aria-hidden="true"></span>
        </div>
        <div v-if="guide.weather" class="nav-row">
          <span class="nav-label">天气参考</span>
          <span class="nav-value">{{ guide.weather }}</span>
          <span class="nav-dots" aria-hidden="true"></span>
        </div>
        <div v-if="guide.transportation" class="nav-row">
          <span class="nav-label">交通方式</span>
          <span class="nav-value">{{ guide.transportation }}</span>
          <span class="nav-dots" aria-hidden="true"></span>
        </div>
        <div v-if="guide.accommodation" class="nav-row">
          <span class="nav-label">住宿建议</span>
          <span class="nav-value">{{ guide.accommodation }}</span>
          <span class="nav-dots" aria-hidden="true"></span>
        </div>
        <div v-if="guide.budgetDetail" class="nav-row nav-row-wide">
          <span class="nav-label">预算参考</span>
          <span class="nav-value">{{ guide.budgetDetail }}</span>
        </div>
      </div>
    </div>

    <!-- 安全须知：深底警示牌，亮字亮 icon -->
    <div
      v-if="guide.safetyNotes && guide.safetyNotes.length"
      class="storm-caution"
    >
      <div class="caution-ribbon">
        <ShieldIcon :stroke-width="2" />
        安全提醒
      </div>
      <ul class="caution-list">
        <li v-for="(note, index) in guide.safetyNotes" :key="index">
          {{ note }}
        </li>
      </ul>
    </div>

    <!-- 行程路线：站点顺序 -->
    <div
      v-if="guide.routePoints && guide.routePoints.length"
      class="harbor-route"
    >
      <div class="sheet-heading">
        <span class="sheet-icon"><CompassIcon /></span>
        <h4>行程路线</h4>
        <span class="sheet-rule" aria-hidden="true"></span>
      </div>
      <div class="harbor-track">
        <div
          v-for="(point, index) in guide.routePoints"
          :key="index"
          class="harbor-stop"
        >
          <span class="harbor-node">{{ index + 1 }}</span>
          <span class="harbor-text">{{ point }}</span>
        </div>
      </div>
    </div>

    <!-- 建议携带：行李牌式标签 -->
    <div
      v-if="guide.recommendedGear && guide.recommendedGear.length"
      class="rope-tags"
    >
      <div class="sheet-heading">
        <span class="sheet-icon"><TagIcon /></span>
        <h4>建议携带</h4>
        <span class="sheet-rule" aria-hidden="true"></span>
      </div>
      <div class="gear-tags">
        <span
          v-for="(gear, index) in guide.recommendedGear"
          :key="index"
          class="rope-tag"
        >
          <span class="rope-ring" aria-hidden="true"></span>
          {{ gear }}
        </span>
      </div>
    </div>

    <!-- 后期处理：米黄仪表板，深色数码窗 -->
    <div
      v-if="guide.postProcessing && guide.postProcessing.length"
      class="instrument-strip"
    >
      <div class="instrument-rule" aria-hidden="true"></div>
      <div class="instrument-head">
        <SettingsIcon />
        <span>后期处理</span>
      </div>
      <ul class="processing-list">
        <li v-for="(step, index) in guide.postProcessing" :key="index">
          <span class="instrument-frame">
            {{ String(index + 1).padStart(2, '0') }}
          </span>
          {{ step }}
        </li>
      </ul>
    </div>

    <!-- 出行方式提示：票根式卡片 -->
    <div :class="['boarding-pass', `mode-${travelModeClass}`]">
      <div class="pass-head">
        <div :class="['pass-seal', `mode-${travelModeClass}`]">
          <component :is="travelModeIcon" :stroke-width="2.2" />
        </div>
        <div class="pass-title">
          <h3>{{ travelModeTitle }}</h3>
          <p>{{ travelModeSubtitle }}</p>
        </div>
        <span class="pass-no">编号 {{ serial }}</span>
      </div>

      <div v-if="travelMode === 'self'" class="pass-grid">
        <div class="pass-card">
          <div class="pass-icon"><MapIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>路线规划</h4>
            <p>建议使用高德地图或百度地图离线导航，部分路段信号较差。</p>
          </div>
        </div>
        <div class="pass-card">
          <div class="pass-icon"><FuelIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>加油提示</h4>
            <p>提前在县城加满油，部分偏远路段可能超过200公里无加油站。</p>
          </div>
        </div>
        <div class="pass-card">
          <div class="pass-icon"><CarIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>车辆准备</h4>
            <p>建议驾驶四驱SUV，携带备胎、千斤顶、防滑链等工具。</p>
          </div>
        </div>
      </div>

      <div
        v-else-if="travelMode === 'group' || travelMode === 'guide'"
        class="pass-grid"
      >
        <div class="pass-card">
          <div class="pass-icon"><BusIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>交通指南</h4>
            <p>当地公共交通便捷，可使用打车软件或公交出行。</p>
          </div>
        </div>
        <div class="pass-card">
          <div class="pass-icon"><BowlIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>美食推荐</h4>
            <p>推荐品尝当地特色小吃，可询问民宿老板获取美食攻略。</p>
          </div>
        </div>
        <div class="pass-card">
          <div class="pass-icon"><BedIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>住宿建议</h4>
            <p>建议住在老城区或景区附近，出行更方便。</p>
          </div>
        </div>
      </div>

      <div v-else class="pass-grid">
        <div class="pass-card">
          <div class="pass-icon"><ClipboardIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>出行贴士</h4>
            <p>{{ travelModeTitle }}相关的出行信息，出发前再核对一遍。</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 话题标签：缆绳标签 -->
    <div v-if="guide.tags && guide.tags.length" class="bag-tags">
      <span v-for="tag in guide.tags" :key="tag" class="rope-tag">
        <span class="rope-ring" aria-hidden="true"></span>
        {{ tag }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, type Component } from 'vue';
  import DOMPurify from 'dompurify';
  import { travelModeMap, resolveTravelModeKey } from '@/constants/landscape';
  import SparkleIcon from '@/pages/Landscape/icons/common/SparkleIcon.vue';
  import CompassIcon from '@/pages/Landscape/icons/common/CompassIcon.vue';
  import ShieldIcon from '@/pages/Landscape/icons/common/ShieldIcon.vue';
  import LightbulbIcon from '@/pages/Landscape/icons/common/LightbulbIcon.vue';
  import InfoIcon from '@/pages/Landscape/icons/common/InfoIcon.vue';
  import TagIcon from '@/pages/Landscape/icons/common/TagIcon.vue';
  import LayersIcon from '@/pages/Landscape/icons/common/LayersIcon.vue';
  import SettingsIcon from '@/pages/Landscape/icons/common/SettingsIcon.vue';
  import StarburstIcon from '@/pages/Landscape/icons/common/StarburstIcon.vue';
  import CameraIcon from '@/pages/Landscape/icons/common/CameraIcon.vue';
  import LensIcon from '@/pages/Landscape/icons/common/LensIcon.vue';
  import TripodIcon from '@/pages/Landscape/icons/common/TripodIcon.vue';
  import FlashIcon from '@/pages/Landscape/icons/common/FlashIcon.vue';
  import JacketIcon from '@/pages/Landscape/icons/common/JacketIcon.vue';
  import BootIcon from '@/pages/Landscape/icons/common/BootIcon.vue';
  import MountainIcon from '@/pages/Landscape/icons/common/MountainIcon.vue';
  import FlowerIcon from '@/pages/Landscape/icons/common/FlowerIcon.vue';
  import CarIcon from '@/pages/Landscape/icons/common/CarIcon.vue';
  import MapIcon from '@/pages/Landscape/icons/common/MapIcon.vue';
  import FuelIcon from '@/pages/Landscape/icons/common/FuelIcon.vue';
  import BusIcon from '@/pages/Landscape/icons/common/BusIcon.vue';
  import BowlIcon from '@/pages/Landscape/icons/common/BowlIcon.vue';
  import BedIcon from '@/pages/Landscape/icons/common/BedIcon.vue';
  import ClipboardIcon from '@/pages/Landscape/icons/common/ClipboardIcon.vue';
  import UsersIcon from '@/pages/Landscape/icons/common/UsersIcon.vue';
  import type { GlobalGuide } from '@/typesOfPages/landscape/data';

  interface Props {
    guide: GlobalGuide;
  }

  const props = defineProps<Props>();

  const sanitizedContent = computed(() => {
    const content = props.guide.content || '';
    return DOMPurify.sanitize(content, {
      ALLOWED_TAGS: [
        'p',
        'br',
        'strong',
        'em',
        'b',
        'i',
        'ul',
        'ol',
        'li',
        'h3',
        'h4',
        'h5',
        'span',
        'div',
        'a',
        'img',
        'blockquote',
      ],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'class', 'target', 'rel'],
    });
  });

  const serial = computed(() => props.guide.id.slice(-4).toUpperCase());
  // 后端可能返回中文标签（如「自驾房车」），先归一成映射表的 key，再取展示文案
  const travelMode = computed(() =>
    resolveTravelModeKey(props.guide.travelMode),
  );
  const travelModeClass = computed(() => {
    return travelModeMap[travelMode.value]?.class || 'default';
  });
  // 出行方式 → 图标组件（不在常量层引 .vue，避免 constants 依赖组件）
  const TRAVEL_MODE_ICONS: Record<string, Component> = {
    self: CarIcon,
    group: UsersIcon,
    guide: MapIcon,
    hiking: MountainIcon,
  };

  // 后端 equipments.icon 目前是 emoji（📷 / 🦿 之类），这里归一成同语义的线性图标。
  // 键用 Unicode 转义书写，避免源码里再出现 emoji 字符。
  const EQUIP_ICON_MAP: Record<string, Component> = {
    '\u{1F4F7}': CameraIcon, // 相机
    '\u{1F4F8}': CameraIcon, // 带闪光相机
    '\u{1F3A5}': CameraIcon, // 摄影机
    '\u{1F50D}': LensIcon, // 放大镜 → 镜头
    '\u{1F50E}': LensIcon,
    '\u{1F9BF}': TripodIcon, // 机械腿 → 三脚架
    '\u{1F4A1}': FlashIcon, // 灯泡 → 布光
    '\u{1F526}': FlashIcon, // 手电 → 补光
    '\u{1F9E5}': JacketIcon, // 外套
    '\u{1F9E3}': JacketIcon, // 围巾 → 防寒
    '\u{1F697}': CarIcon, // 汽车
    '\u{1F699}': CarIcon, // SUV
    '\u{1F97E}': BootIcon, // 登山靴
    '\u{1F45F}': BootIcon, // 运动鞋
    '\u{1F338}': FlowerIcon, // 樱花
    '\u{1F33A}': FlowerIcon, // 木槿
  };

  const resolveEquipIcon = (icon?: string, title = ''): Component => {
    const key = (icon || '').replace(/\uFE0F/g, '').trim();
    const hit = EQUIP_ICON_MAP[key];
    if (hit) return hit;
    const text = `${key}${title}`;
    if (/镜头/.test(text)) return LensIcon;
    if (/三脚|稳定|支架/.test(text)) return TripodIcon;
    if (/光|闪|灯/.test(text)) return FlashIcon;
    if (/防寒|保暖|羽绒|外套|衣/.test(text)) return JacketIcon;
    if (/鞋|徒步|登山/.test(text)) return BootIcon;
    if (/花|道具|装饰/.test(text)) return FlowerIcon;
    if (/车|自驾|交通/.test(text)) return CarIcon;
    if (/相机|机身|摄影|器材/.test(text)) return CameraIcon;
    return LayersIcon;
  };

  const travelModeIcon = computed<Component>(() => {
    return TRAVEL_MODE_ICONS[travelMode.value] || CompassIcon;
  });
  const travelModeTitle = computed(() => {
    return (
      travelModeMap[travelMode.value]?.title ||
      props.guide.travelMode ||
      '出行信息'
    );
  });
  const travelModeSubtitle = computed(() => {
    return travelModeMap[travelMode.value]?.subtitle || '实用贴士';
  });

  const hasExtraInfo = computed(() => {
    return (
      props.guide.bestTime ||
      props.guide.weather ||
      props.guide.transportation ||
      props.guide.accommodation ||
      props.guide.budgetDetail
    );
  });
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
