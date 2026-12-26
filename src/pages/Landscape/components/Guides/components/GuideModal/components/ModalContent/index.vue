<template>
  <div class="modal-content-wrapper">
    <!-- 卷首语：海图纸上的摘句 -->
    <div :class="['chart-intro', `mode-${travelModeClass}`]">
      <span class="chart-gridline" aria-hidden="true"></span>
      <StarburstIcon class="rose-mark" aria-hidden="true" :stroke-width="1.4" />
      <div class="intro-head">
        <span class="intro-kicker">卷首语</span>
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
        <div class="leg-body">
          <div class="leg-head">
            <span class="leg-index" aria-hidden="true">{{ index + 1 }}</span>
            <h4 class="leg-title">{{ section.title }}</h4>
          </div>
          <ul class="leg-items">
            <li v-for="(item, idx) in section.items" :key="idx">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 行前清单：帆布分装收纳袋，拉链轨道 + 缝制布标 + 米白清单内页 -->
    <div
      v-if="guide.equipments && guide.equipments.length"
      class="supply-checklist"
    >
      <div class="sheet-heading">
        <span class="sheet-icon"><PouchIcon /></span>
        <h4>行前清单</h4>
        <span class="sheet-rule" aria-hidden="true"></span>
      </div>
      <div class="supply-grid">
        <div
          v-for="(equipment, index) in guide.equipments"
          :key="index"
          class="supply-card"
        >
          <span class="pouch-zip" aria-hidden="true"></span>
          <span class="supply-clip" aria-hidden="true"></span>
          <div class="supply-card-head">
            <span class="supply-icon">
              <component
                :is="resolveEquipIcon(equipment.icon, equipment.title)"
                :stroke-width="1.9"
              />
            </span>
            <span class="supply-title">{{ equipment.title }}</span>
          </div>
          <div class="pouch-insert">
            <ul class="supply-items">
              <li v-for="(item, idx) in equipment.items" :key="idx">
                <span class="check-box" aria-hidden="true"></span>
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- 实用提示：便签卡片 -->
    <div v-if="guide.tips && guide.tips.length" class="sea-notes">
      <div class="sheet-heading">
        <span class="sheet-icon"><MemoNoteIcon /></span>
        <h4>避坑备忘</h4>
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
            <WarningNoteIcon
              v-else-if="tip.type === 'warning'"
              :stroke-width="2"
            />
            <InfoIcon v-else :stroke-width="2" />
          </span>
          <div class="note-content">
            <h5 class="note-title">{{ tip.title }}</h5>
            <p class="note-text">{{ tip.content }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 行程速览：折叠导游地图，折脊 + 四角图钉 + 图例行 -->
    <div v-if="hasExtraInfo" class="nav-section map-section">
      <div class="sheet-heading">
        <span class="sheet-icon"><FoldedMapIcon /></span>
        <h4>行程速览</h4>
        <span class="sheet-rule" aria-hidden="true"></span>
      </div>
      <div class="nav-sheet map-fold">
        <span class="map-crease" aria-hidden="true"></span>
        <span class="map-pin pin-tl" aria-hidden="true"></span>
        <span class="map-pin pin-tr" aria-hidden="true"></span>
        <span class="map-pin pin-bl" aria-hidden="true"></span>
        <span class="map-pin pin-br" aria-hidden="true"></span>
        <span class="map-fold-corner" aria-hidden="true"></span>
        <div v-if="guide.bestTime" class="nav-row">
          <span class="nav-label">
            <SeasonLeafIcon :stroke-width="1.9" />
            最佳时节
          </span>
          <span class="nav-value">{{ guide.bestTime }}</span>
          <span class="nav-dots" aria-hidden="true"></span>
        </div>
        <div v-if="guide.weather" class="nav-row">
          <span class="nav-label">
            <WeatherIcon :stroke-width="1.9" />
            天气参考
          </span>
          <span class="nav-value">{{ guide.weather }}</span>
          <span class="nav-dots" aria-hidden="true"></span>
        </div>
        <div v-if="guide.transportation" class="nav-row">
          <span class="nav-label">
            <TransferIcon :stroke-width="1.9" />
            交通方式
          </span>
          <span class="nav-value">{{ guide.transportation }}</span>
          <span class="nav-dots" aria-hidden="true"></span>
        </div>
        <div v-if="guide.accommodation" class="nav-row">
          <span class="nav-label">
            <InnIcon :stroke-width="1.9" />
            住宿建议
          </span>
          <span class="nav-value">{{ guide.accommodation }}</span>
          <span class="nav-dots" aria-hidden="true"></span>
        </div>
        <div v-if="guide.budgetDetail" class="nav-row nav-row-wide">
          <span class="nav-label">
            <CoinIcon :stroke-width="1.9" />
            预算参考
          </span>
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

    <!-- 行程路线：林间木质路标指示牌，箭头木板 + 黄铜螺钉 + 错落高度 -->
    <div
      v-if="guide.routePoints && guide.routePoints.length"
      class="harbor-route trail-signpost"
    >
      <div class="sheet-heading">
        <span class="sheet-icon"><TrailSignIcon /></span>
        <h4>行程路线</h4>
        <span class="sheet-rule" aria-hidden="true"></span>
      </div>
      <div class="harbor-track signpost-track">
        <div
          v-for="(point, index) in guide.routePoints"
          :key="index"
          class="harbor-stop signpost-stop"
        >
          <span class="harbor-node signpost-screw" aria-hidden="true"></span>
          <span class="harbor-text">{{ point }}</span>
        </div>
      </div>
    </div>

    <!-- 门票与预约：牛皮票夹里的景区门票联，撕孔齿线 + 检票印章 -->
    <div
      v-if="guide.tickets && guide.tickets.length"
      class="nav-section ticket-section"
    >
      <div class="sheet-heading">
        <span class="sheet-icon"><TicketStubIcon /></span>
        <h4>门票与预约</h4>
        <span class="sheet-rule" aria-hidden="true"></span>
      </div>
      <div class="ticket-wallet">
        <span class="wallet-clip" aria-hidden="true"></span>
        <div class="ticket-wallet-head">
          <span class="wallet-brand">景区通行联</span>
          <span class="wallet-stamp" aria-hidden="true">
            <AdmissionStampIcon :stroke-width="2.2" />
          </span>
        </div>
        <div
          v-for="(ticket, index) in guide.tickets"
          :key="index"
          class="ticket-stub"
        >
          <span class="ticket-perf" aria-hidden="true"></span>
          <span class="ticket-label">{{ ticket.label }}</span>
          <span class="ticket-value">{{ ticket.value }}</span>
        </div>
        <div class="ticket-barcode" aria-hidden="true"></div>
      </div>
    </div>

    <!-- 行李清单：行李牌式标签 -->
    <div v-if="guide.packingList && guide.packingList.length" class="rope-tags">
      <div class="sheet-heading">
        <span class="sheet-icon"><LuggageBundleIcon /></span>
        <h4>行李清单</h4>
        <span class="sheet-rule" aria-hidden="true"></span>
      </div>
      <div class="gear-tags">
        <span
          v-for="(gear, index) in guide.packingList"
          :key="index"
          class="rope-tag"
        >
          <span class="rope-ring" aria-hidden="true"></span>
          {{ gear }}
        </span>
      </div>
    </div>

    <!-- 美食推荐：胡桃木框吊挂黑板菜单，粉笔字 + 粉笔槽 -->
    <div
      v-if="guide.dining && guide.dining.length"
      class="instrument-strip menu-board"
    >
      <span class="menu-cord cord-l" aria-hidden="true"></span>
      <span class="menu-cord cord-r" aria-hidden="true"></span>
      <span class="menu-hook hook-l" aria-hidden="true"></span>
      <span class="menu-hook hook-r" aria-hidden="true"></span>
      <div class="menu-frame">
        <div class="instrument-head">
          <MenuBoardIcon />
          <span>美食推荐</span>
        </div>
        <ul class="processing-list">
          <li v-for="(dish, index) in guide.dining" :key="index">
            <span class="menu-no" aria-hidden="true">{{ index + 1 }}</span>
            <span class="menu-dish">{{ dish }}</span>
          </li>
        </ul>
        <div class="menu-chalk-tray" aria-hidden="true">
          <span class="menu-chalk"></span>
        </div>
      </div>
    </div>

    <!-- 出行方式提示：票根式卡片 -->
    <div :class="['boarding-pass', `mode-${travelModeClass}`]">
      <span class="pass-tear" aria-hidden="true"></span>
      <div class="pass-head">
        <div :class="['pass-seal', `mode-${travelModeClass}`]">
          <component :is="travelModeIcon" :stroke-width="2.2" />
        </div>
        <div class="pass-title">
          <h3>{{ travelModeTitle }}</h3>
          <p>{{ travelModeSubtitle }}</p>
        </div>
      </div>

      <div v-if="travelMode === 'self'" class="pass-grid">
        <div class="pass-card">
          <div class="pass-icon"><RouteIcon :stroke-width="1.9" /></div>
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
          <div class="pass-icon"><ToolkitIcon :stroke-width="1.9" /></div>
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

      <div v-else-if="travelMode === 'rail'" class="pass-grid">
        <div class="pass-card">
          <div class="pass-icon"><ShuttleIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>车次与接驳</h4>
            <p>
              高铁站到景区常需换乘专线或巴士，订票时把末班接驳时间一起算进去。
            </p>
          </div>
        </div>
        <div class="pass-card">
          <div class="pass-icon"><ReservationIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>预约与放票</h4>
            <p>热门博物馆与景区门票常需提前数日实名预约，先抢票再敲定车次。</p>
          </div>
        </div>
        <div class="pass-card">
          <div class="pass-icon"><BedIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>住站还是住景区</h4>
            <p>车站附近中转省时，景区周边方便早晚错峰，按行程节奏二选一。</p>
          </div>
        </div>
      </div>

      <div v-else class="pass-grid">
        <div class="pass-card">
          <div class="pass-icon"><ReservationIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>预约先于出发</h4>
            <p>
              先确认门票、观光车与住宿，再锁定大交通，旺季尤其不要颠倒顺序。
            </p>
          </div>
        </div>
        <div class="pass-card">
          <div class="pass-icon"><BowlIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>美食与补给</h4>
            <p>景区内餐食选择有限且溢价高，进山前在镇上备好水与干粮更从容。</p>
          </div>
        </div>
        <div class="pass-card">
          <div class="pass-icon"><BedIcon :stroke-width="1.9" /></div>
          <div class="pass-text">
            <h4>住宿早订可退</h4>
            <p>
              优先订免费取消房源，既锁定价格，也能按天气与放票情况灵活调整。
            </p>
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
  import InfoIcon from '@/pages/Landscape/icons/common/InfoIcon.vue';
  import StarburstIcon from '@/pages/Landscape/icons/common/StarburstIcon.vue';
  import SunIcon from '@/pages/Landscape/icons/common/SunIcon.vue';
  import JacketIcon from '@/pages/Landscape/icons/common/JacketIcon.vue';
  import BootIcon from '@/pages/Landscape/icons/common/BootIcon.vue';
  import FlowerIcon from '@/pages/Landscape/icons/common/FlowerIcon.vue';
  import CarIcon from '@/pages/Landscape/icons/common/CarIcon.vue';
  import FuelIcon from '@/pages/Landscape/icons/common/FuelIcon.vue';
  import BusIcon from '@/pages/Landscape/icons/common/BusIcon.vue';
  import BowlIcon from '@/pages/Landscape/icons/common/BowlIcon.vue';
  import BedIcon from '@/pages/Landscape/icons/common/BedIcon.vue';
  import UsersIcon from '@/pages/Landscape/icons/common/UsersIcon.vue';
  import PouchIcon from '@/pages/Landscape/icons/components/guides/GuideModal/PouchIcon.vue';
  import FoldedMapIcon from '@/pages/Landscape/icons/components/guides/GuideModal/FoldedMapIcon.vue';
  import TicketStubIcon from '@/pages/Landscape/icons/components/guides/GuideModal/TicketStubIcon.vue';
  import MenuBoardIcon from '@/pages/Landscape/icons/components/guides/GuideModal/MenuBoardIcon.vue';
  import MemoNoteIcon from '@/pages/Landscape/icons/components/guides/GuideModal/MemoNoteIcon.vue';
  import WarningNoteIcon from '@/pages/Landscape/icons/components/guides/GuideModal/WarningNoteIcon.vue';
  import TrailSignIcon from '@/pages/Landscape/icons/components/guides/GuideModal/TrailSignIcon.vue';
  import LuggageBundleIcon from '@/pages/Landscape/icons/components/guides/GuideModal/LuggageBundleIcon.vue';
  import SeasonLeafIcon from '@/pages/Landscape/icons/components/guides/GuideModal/SeasonLeafIcon.vue';
  import WeatherIcon from '@/pages/Landscape/icons/components/guides/GuideModal/WeatherIcon.vue';
  import TransferIcon from '@/pages/Landscape/icons/components/guides/GuideModal/TransferIcon.vue';
  import InnIcon from '@/pages/Landscape/icons/components/guides/GuideModal/InnIcon.vue';
  import CoinIcon from '@/pages/Landscape/icons/components/guides/GuideModal/CoinIcon.vue';
  import AdmissionStampIcon from '@/pages/Landscape/icons/components/guides/GuideModal/AdmissionStampIcon.vue';
  import FirstAidIcon from '@/pages/Landscape/icons/components/guides/GuideModal/FirstAidIcon.vue';
  import TicketPassIcon from '@/pages/Landscape/icons/components/guides/GuideModal/TicketPassIcon.vue';
  import DuffelIcon from '@/pages/Landscape/icons/components/guides/GuideModal/DuffelIcon.vue';
  import SteeringIcon from '@/pages/Landscape/icons/components/guides/GuideModal/SteeringIcon.vue';
  import ScarfIcon from '@/pages/Landscape/icons/components/guides/GuideModal/ScarfIcon.vue';
  import SneakerIcon from '@/pages/Landscape/icons/components/guides/GuideModal/SneakerIcon.vue';
  import TrainIcon from '@/pages/Landscape/icons/components/guides/GuideModal/TrainIcon.vue';
  import ShuttleIcon from '@/pages/Landscape/icons/components/guides/GuideModal/ShuttleIcon.vue';
  import RouteIcon from '@/pages/Landscape/icons/components/guides/GuideModal/RouteIcon.vue';
  import ToolkitIcon from '@/pages/Landscape/icons/components/guides/GuideModal/ToolkitIcon.vue';
  import ReservationIcon from '@/pages/Landscape/icons/components/guides/GuideModal/ReservationIcon.vue';
  import TrekIcon from '@/pages/Landscape/icons/components/guides/GuideModal/TrekIcon.vue';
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
    rail: TrainIcon,
    free: CompassIcon,
    group: UsersIcon,
    hiking: TrekIcon,
  };

  // 行前清单 icon 为 emoji，这里归一成同语义的线性图标。
  // 键用 Unicode 转义书写，避免源码里再出现 emoji 字符。
  const EQUIP_ICON_MAP: Record<string, Component> = {
    '\u{1F397}': TicketPassIcon, // 票证/预约
    '\u{1F9F3}': DuffelIcon, // 行李箱
    '\u{2600}': SunIcon, // 防晒
    '\u{1F48A}': FirstAidIcon, // 常备药品
    '\u{1F9E5}': JacketIcon, // 外套
    '\u{1F9E3}': ScarfIcon, // 围巾 → 防寒
    '\u{1F697}': SteeringIcon, // 汽车
    '\u{1F97E}': BootIcon, // 徒步鞋
    '\u{1F45F}': SneakerIcon, // 运动鞋
    '\u{1F33A}': FlowerIcon, // 花季
  };

  const resolveEquipIcon = (icon?: string, title = ''): Component => {
    const key = (icon || '').replace(/\uFE0F/g, '').trim();
    const hit = EQUIP_ICON_MAP[key];
    if (hit) return hit;
    const text = `${key}${title}`;
    if (/证件|预约|门票|票|清单/.test(text)) return TicketPassIcon;
    if (/防晒|太阳|高原|紫外线/.test(text)) return SunIcon;
    if (/药|氧气|高反|补给/.test(text)) return FirstAidIcon;
    if (/围巾|领巾/.test(text)) return ScarfIcon;
    if (/保暖|防寒|羽绒|外套|衣/.test(text)) return JacketIcon;
    if (/运动鞋|跑鞋/.test(text)) return SneakerIcon;
    if (/鞋|徒步|登山/.test(text)) return BootIcon;
    if (/车|自驾|交通/.test(text)) return SteeringIcon;
    return DuffelIcon;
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
