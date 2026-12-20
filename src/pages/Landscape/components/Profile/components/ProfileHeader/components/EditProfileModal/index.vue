<template>
  <div v-if="visible" class="modal-overlay" @click.self="handleClose">
    <div class="edit-profile-modal">
      <header class="modal-header">
        <div class="title-block">
          <span class="title-mark"></span>
          <h2 class="modal-title">编辑资料</h2>
        </div>
        <button class="close-btn" @click="handleClose">
          <CloseIcon />
        </button>
      </header>

      <div class="modal-body">
        <div class="form-grid">
          <!-- 身份：头像、昵称、头衔、简介 -->
          <section class="form-section identity-section">
            <div class="avatar-column">
              <div class="avatar-frame">
                <img
                  v-if="formData.avatar"
                  :src="formData.avatar"
                  alt="avatar"
                />
                <div v-else class="avatar-placeholder">
                  <UserIcon />
                </div>
              </div>
              <button class="upload-btn">
                <UploadIcon />
                <span>更换头像</span>
              </button>
            </div>

            <div class="identity-fields">
              <div class="field-row two">
                <div class="form-field">
                  <label class="field-label">昵称</label>
                  <input
                    v-model="formData.name"
                    type="text"
                    class="field-input"
                    placeholder="输入昵称"
                    maxlength="30"
                  />
                </div>
                <div class="form-field">
                  <label class="field-label">头衔</label>
                  <input
                    v-model="formData.title"
                    type="text"
                    class="field-input"
                    placeholder="例如：风光 / 星空摄影师"
                    maxlength="40"
                  />
                </div>
              </div>

              <div class="form-field">
                <label class="field-label">
                  简介
                  <span class="char-count">
                    {{ formData.bio?.length || 0 }}/120
                  </span>
                </label>
                <textarea
                  v-model="formData.bio"
                  class="field-textarea"
                  placeholder="一句话讲清你拍什么、怎么拍"
                  maxlength="120"
                  rows="2"
                ></textarea>
              </div>
            </div>
          </section>

          <!-- 公开信息：所在地、网站 -->
          <section class="form-section public-section">
            <div class="section-head">
              <h3 class="section-title">公开信息</h3>
              <span class="section-hint">展示在主页票据抬头</span>
            </div>

            <div class="field-row two">
              <div class="form-field">
                <label class="field-label">所在地</label>
                <RegionCascader
                  v-model="locationValue"
                  :options="chinaRegions"
                  placeholder="选择省/市/区"
                  class="location-cascader"
                  clearable
                  @change="handleLocationChange"
                />
              </div>

              <div class="form-field">
                <label class="field-label">个人网站</label>
                <div class="input-with-icon">
                  <GlobeIcon />
                  <input
                    v-model="formData.website"
                    type="url"
                    class="field-input"
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            </div>
          </section>

          <!-- 题材标签 -->
          <section class="form-section tags-section">
            <div class="section-head">
              <h3 class="section-title">题材标签</h3>
              <span class="section-hint">最多 5 个</span>
            </div>

            <div class="tag-editor">
              <div class="tags-container">
                <span
                  v-for="(tag, index) in formData.tags"
                  :key="index"
                  class="tag-item"
                >
                  {{ tag }}
                  <button class="tag-remove" @click="removeTag(index)">
                    ×
                  </button>
                </span>
                <input
                  v-model="tagInput"
                  type="text"
                  class="tag-input"
                  placeholder="输入后回车添加"
                  @keydown.enter="addTag"
                />
              </div>

              <div class="tag-suggestions">
                <button
                  v-for="tag in availableSuggestedTags"
                  :key="tag"
                  class="suggestion-btn"
                  @click="addSuggestedTag(tag)"
                >
                  + {{ tag }}
                </button>
              </div>
            </div>
          </section>

          <!-- 器材 -->
          <section class="form-section gear-section">
            <div class="section-head">
              <h3 class="section-title">常用器材</h3>
              <span class="section-hint">选填</span>
            </div>

            <div class="field-row two">
              <div class="form-field">
                <label class="field-label">机身</label>
                <input
                  v-model="formData.photography.camera"
                  type="text"
                  class="field-input"
                  placeholder="例如：Sony A7R4"
                />
              </div>
              <div class="form-field">
                <label class="field-label">镜头</label>
                <input
                  v-model="formData.photography.lens"
                  type="text"
                  class="field-input"
                  placeholder="例如：24-70mm f/2.8"
                />
              </div>
            </div>
          </section>

          <!-- 主要社交 -->
          <section class="form-section social-section">
            <div class="section-head">
              <h3 class="section-title">主要社交</h3>
              <span class="section-hint">仅填写最常用的三个</span>
            </div>

            <div class="social-edit-grid">
              <div class="social-item">
                <div class="social-badge">
                  <WeiboIcon />
                </div>
                <input
                  v-model="formData.social.weibo"
                  type="text"
                  class="field-input"
                  placeholder="微博用户名"
                />
              </div>
              <div class="social-item">
                <div class="social-badge">
                  <XiaohongshuIcon />
                </div>
                <input
                  v-model="formData.social.xiaohongshu"
                  type="text"
                  class="field-input"
                  placeholder="小红书 ID"
                />
              </div>
              <div class="social-item">
                <div class="social-badge">
                  <InstagramFilledIcon />
                </div>
                <input
                  v-model="formData.social.instagram"
                  type="text"
                  class="field-input"
                  placeholder="Instagram 账号"
                />
              </div>
            </div>
          </section>

          <!-- 公开范围 -->
          <section class="form-section privacy-section">
            <div class="section-head">
              <h3 class="section-title">公开范围</h3>
            </div>

            <div class="privacy-row">
              <label class="privacy-chip">
                <input
                  v-model="formData.privacy.showLocation"
                  type="checkbox"
                />
                <span class="chip-track"><span class="chip-dot"></span></span>
                <span>公开位置</span>
              </label>
              <label class="privacy-chip">
                <input
                  v-model="formData.privacy.showSocialLinks"
                  type="checkbox"
                />
                <span class="chip-track"><span class="chip-dot"></span></span>
                <span>公开社交</span>
              </label>
              <label class="privacy-chip">
                <input
                  v-model="formData.privacy.allowMessages"
                  type="checkbox"
                />
                <span class="chip-track"><span class="chip-dot"></span></span>
                <span>允许私信</span>
              </label>
            </div>
          </section>
        </div>
      </div>

      <footer class="modal-footer">
        <button class="cancel-btn" @click="handleClose">取消</button>
        <button
          class="save-btn"
          :class="{ disabled: !hasChanges }"
          :disabled="!hasChanges"
          @click="handleSave"
        >
          <CheckIcon />
          <span>保存修改</span>
        </button>
      </footer>
    </div>

    <ConfirmDialog
      v-model:visible="confirmVisible"
      title="保存修改"
      message="确定要保存修改吗？"
      confirm-text="确定"
      cancel-text="取消"
      @confirm="handleConfirmSave"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, watch } from 'vue';
  import RegionCascader from '@/pages/Landscape/components/common/RegionCascader/index.vue';
  import ConfirmDialog from '@/pages/Landscape/components/common/ConfirmDialog/index.vue';
  import { chinaRegions } from '@/constants/landscape/chinaRegions';
  import CloseIcon from '@/pages/Landscape/icons/common/CloseIcon.vue';
  import UserIcon from '@/pages/Landscape/icons/common/UserIcon.vue';
  import UploadIcon from '@/pages/Landscape/icons/common/UploadIcon.vue';
  import CheckIcon from '@/pages/Landscape/icons/common/CheckIcon.vue';
  import GlobeIcon from '@/pages/Landscape/icons/common/GlobeIcon.vue';
  import WeiboIcon from '@/pages/Landscape/icons/common/WeiboIcon.vue';
  import InstagramFilledIcon from '@/pages/Landscape/icons/common/InstagramFilledIcon.vue';
  import XiaohongshuIcon from '@/pages/Landscape/icons/components/profile/EditProfileModal/XiaohongshuIcon.vue';

  interface EditableUser {
    name?: string;
    title?: string;
    bio?: string;
    location?: string;
    avatar?: string;
    tags?: string[];
    verified?: boolean;
  }

  interface Props {
    visible: boolean;
    user: EditableUser;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<{
    'update:visible': [value: boolean];
    save: [data: EditableUser];
  }>();

  const tagInput = ref('');
  const locationValue = ref<string[]>([]);

  const getInitialFormData = () => ({
    avatar: props.user.avatar || '',
    name: props.user.name || '',
    title: props.user.title || '',
    bio: props.user.bio || '',
    location: props.user.location || '',
    website: '',
    tags: [...(props.user.tags || [])],
    photography: {
      camera: '',
      lens: '',
    },
    social: {
      weibo: '',
      xiaohongshu: '',
      instagram: '',
    },
    privacy: {
      showLocation: true,
      showSocialLinks: true,
      allowMessages: true,
    },
  });

  const formData = reactive(getInitialFormData());
  const initialData = ref(JSON.stringify(getInitialFormData()));

  const handleLocationChange = (value: any) => {
    if (Array.isArray(value) && value.length > 0) {
      formData.location = value.join('·');
    } else {
      formData.location = '';
    }
  };

  watch(
    () => props.visible,
    (newVal) => {
      if (newVal) {
        const fresh = getInitialFormData();
        Object.assign(formData, fresh);
        initialData.value = JSON.stringify(fresh);
      }
    },
  );

  const suggestedTags = [
    '风光',
    '星空',
    '城市',
    '夜景',
    '自然',
    '人文',
    '建筑',
    '纪实',
  ];

  const availableSuggestedTags = computed(() => {
    return suggestedTags.filter((tag) => !formData.tags.includes(tag));
  });

  const hasChanges = computed(() => {
    return JSON.stringify(formData) !== initialData.value;
  });

  const addTag = () => {
    const tag = tagInput.value.trim();
    if (tag && !formData.tags.includes(tag) && formData.tags.length < 5) {
      formData.tags.push(tag);
      tagInput.value = '';
    }
  };

  const removeTag = (index: number) => {
    formData.tags.splice(index, 1);
  };

  const addSuggestedTag = (tag: string) => {
    if (!formData.tags.includes(tag) && formData.tags.length < 5) {
      formData.tags.push(tag);
    }
  };

  const handleClose = () => {
    emit('update:visible', false);
  };

  const confirmVisible = ref(false);

  const handleSave = () => {
    if (!hasChanges.value) return;
    confirmVisible.value = true;
  };

  const handleConfirmSave = () => {
    emit('save', formData);
    handleClose();
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
