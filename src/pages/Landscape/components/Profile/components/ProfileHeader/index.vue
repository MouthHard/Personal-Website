<template>
  <section class="profile-hero">
    <!-- 登机牌：主票 + 可撕票根 -->
    <div class="boarding-pass">
      <span class="notch notch-top"></span>
      <span class="notch notch-bottom"></span>

      <div class="pass-main">
        <div class="pass-photo">
          <div class="photo-frame">
            <LandscapeImage
              v-if="user.avatar"
              loading="lazy"
              :src="user.avatar"
              :alt="user.name"
              class="avatar-image"
              variant="avatar"
            />
            <div v-else class="avatar-placeholder">
              <UserIcon />
            </div>
          </div>

          <span v-if="user.verified" class="check-stamp" title="认证摄影师">
            <CheckCircleIcon />
          </span>
          <span class="photo-clip" aria-hidden="true">
            <i class="clip-wire"></i>
          </span>
        </div>

        <div class="identity">
          <h1 class="user-name">{{ user.name }}</h1>
          <p class="user-bio">{{ user.bio }}</p>

          <div class="meta-row">
            <span v-if="user.location" class="meta-item">
              <LocationIcon />
              <span>{{ user.location }}</span>
            </span>
            <span
              v-if="primaryGear"
              class="meta-item meta-gear"
              :title="gearTitle"
            >
              <CameraIcon />
              <span>{{ primaryGear }}</span>
            </span>

            <span v-if="user.tags && user.tags.length" class="meta-tags">
              <span v-for="tag in user.tags" :key="tag" class="tag-chip">
                {{ tag }}
              </span>
            </span>
          </div>
        </div>

        <!-- 社交平台矩阵：独立一列，不可点击 -->
        <div class="social-rail" aria-label="社交平台">
          <span v-for="gem in socialGems" :key="gem.key" class="meta-link">
            <component :is="gem.icon" />
          </span>
        </div>
      </div>

      <div class="pass-stub">
        <div class="stub-stats">
          <div
            v-for="(stat, index) in stats"
            :key="stat.key"
            class="stat-tag"
            :class="`tilt-${index}`"
          >
            <span class="tag-eyelet" aria-hidden="true"></span>
            <span class="stat-value">{{ stat.value }}</span>
            <span class="stat-label">{{ stat.label }}</span>
          </div>
        </div>

        <button class="rebook-btn" @click="showEditModal = true">
          <span class="btn-led" aria-hidden="true"></span>
          <EditIcon />
          <span>编辑资料</span>
          <i class="btn-screw screw-left" aria-hidden="true"></i>
          <i class="btn-screw screw-right" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <!-- 编辑资料弹窗 -->
    <Teleport to="body">
      <EditProfileModal
        v-model:visible="showEditModal"
        :user="user"
        @save="handleSaveProfile"
      />
    </Teleport>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import EditProfileModal from './components/EditProfileModal/index.vue';
  import type { ProfileStat, User } from '@/typesOfPages/landscape';
  import UserIcon from '@/pages/Landscape/icons/common/UserIcon.vue';
  import LandscapeImage from '../../../common/LandscapeImage/index.vue';
  import CheckCircleIcon from '@/pages/Landscape/icons/components/profile/ProfileHeader/CheckCircleIcon.vue';
  import LocationIcon from '@/pages/Landscape/icons/common/LocationIcon.vue';
  import CameraIcon from '@/pages/Landscape/icons/common/CameraIcon.vue';
  import GlobeIcon from '@/pages/Landscape/icons/common/GlobeIcon.vue';
  import WeiboIcon from '@/pages/Landscape/icons/common/WeiboIcon.vue';
  import InstagramFilledIcon from '@/pages/Landscape/icons/common/InstagramFilledIcon.vue';
  import WechatIcon from '@/pages/Landscape/icons/common/WechatIcon.vue';
  import YoutubeIcon from '@/pages/Landscape/icons/common/YoutubeIcon.vue';
  import TwitterIcon from '@/pages/Landscape/icons/common/TwitterIcon.vue';
  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import VideoIcon from '@/pages/Landscape/icons/common/VideoIcon.vue';
  import BilibiliIcon from '@/pages/Landscape/icons/components/profile/EditProfileModal/BilibiliIcon.vue';
  import TuchongIcon from '@/pages/Landscape/icons/components/profile/EditProfileModal/TuchongIcon.vue';
  import MafengwoIcon from '@/pages/Landscape/icons/components/profile/EditProfileModal/MafengwoIcon.vue';
  import XiaohongshuIcon from '@/pages/Landscape/icons/components/profile/EditProfileModal/XiaohongshuIcon.vue';
  import EditIcon from '@/pages/Landscape/icons/common/EditIcon.vue';

  const props = defineProps<{
    user: User;
    stats: ProfileStat[];
  }>();

  const emit = defineEmits<{
    'update:user': [value: User];
  }>();

  const showEditModal = ref(false);

  // 头部只放得下主机身和常用镜头，完整器材清单放在 title 里
  const primaryGear = computed(() => {
    const equipment = props.user.equipment || [];
    return equipment.slice(0, 2).join(' · ');
  });

  const gearTitle = computed(() => (props.user.equipment || []).join(' / '));

  // 固定展示 12 个平台，不依赖社交数据条数
  const socialGems = [
    { key: 'website', icon: GlobeIcon },
    { key: 'weibo', icon: WeiboIcon },
    { key: 'xiaohongshu', icon: XiaohongshuIcon },
    { key: 'instagram', icon: InstagramFilledIcon },
    { key: 'wechat', icon: WechatIcon },
    { key: 'bilibili', icon: BilibiliIcon },
    { key: 'tuchong', icon: TuchongIcon },
    { key: 'mafengwo', icon: MafengwoIcon },
    { key: 'twitter', icon: TwitterIcon },
    { key: 'youtube', icon: YoutubeIcon },
    { key: 'px500', icon: ImageIcon },
    { key: 'douyin', icon: VideoIcon },
  ];

  const handleSaveProfile = (data: Partial<User>) => {
    emit('update:user', {
      ...props.user,
      name: data.name || props.user.name,
      title: data.title || props.user.title,
      bio: data.bio || props.user.bio,
      location: data.location || props.user.location,
      tags: data.tags || props.user.tags,
      avatar: data.avatar || props.user.avatar,
    });
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
