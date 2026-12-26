<template>
  <Teleport to="body">
    <transition name="modal">
      <div v-if="visible" class="modal-overlay" @click.self="requestClose">
        <div
          ref="modalRef"
          class="upload-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-modal-title"
          tabindex="-1"
          @click.stop
          @paste="handlePaste"
        >
          <!-- 活页手账装订环 -->
          <div class="book-rings" aria-hidden="true">
            <i v-for="n in 10" :key="n" class="book-ring"></i>
          </div>

          <div class="page">
            <!-- 成功态：装订完成扉页 -->
            <div v-if="stage === 'success'" class="success-pane">
              <button
                type="button"
                class="modal-close"
                aria-label="关闭上传弹窗"
                @click="requestClose"
              >
                <CloseIcon :stroke-width="2.6" />
              </button>
              <div class="success-badge">
                <CheckCircleIcon :stroke-width="2.4" />
              </div>
              <h2 class="success-title">✦ 装订完成 ✦</h2>
              <p class="success-desc">
                已装订
                <strong>{{ publishedCount }}</strong>
                件作品，到「我的上传」里看看吧
              </p>
              <div class="success-stamp" aria-hidden="true">
                <span class="success-stamp__main">已入册</span>
                <span class="success-stamp__sub">SCRAPBOOK · APPROVED</span>
              </div>
              <div class="success-actions">
                <button
                  type="button"
                  class="upload-btn upload-btn--ghost"
                  @click="continueUpload"
                >
                  继续上传
                </button>
                <button
                  type="button"
                  class="upload-btn upload-btn--primary"
                  @click="goToUploads"
                >
                  查看我的上传
                </button>
              </div>
            </div>

            <template v-else>
              <!-- 页眉：手账标题 + 胶带贴纸 + 照片/视频切换 -->
              <div class="modal-header">
                <div class="header-badge">
                  <span>我的旅行手账</span>
                  <span class="header-badge__scissors" aria-hidden="true">
                    ✂
                  </span>
                </div>
                <div class="title-wrap">
                  <h2 id="upload-modal-title" class="upload-title">
                    <span class="upload-title__cut">上传</span>
                    风景作品
                  </h2>
                  <p class="upload-subtitle">
                    贴上一张照片，记录它背后的光与风 · 一次只装订一件作品
                  </p>
                </div>

                <div
                  class="mode-switch"
                  role="tablist"
                  aria-label="选择作品类型"
                >
                  <button
                    type="button"
                    role="tab"
                    :aria-selected="mode === 'image'"
                    :class="['mode-tab', { active: mode === 'image' }]"
                    :disabled="!!draft"
                    title="照片模式：一次上传 1 张"
                    @click="switchMode('image')"
                  >
                    <ImageIcon :stroke-width="2.4" />
                    <span>照片</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    :aria-selected="mode === 'video'"
                    :class="['mode-tab', { active: mode === 'video' }]"
                    :disabled="!!draft"
                    title="视频模式：一次上传 1 个"
                    @click="switchMode('video')"
                  >
                    <VideoIcon :stroke-width="2.4" />
                    <span>视频</span>
                  </button>
                </div>

                <button
                  type="button"
                  class="modal-close"
                  aria-label="关闭上传弹窗"
                  @click="requestClose"
                >
                  <CloseIcon :stroke-width="2.6" />
                </button>
              </div>

              <!-- 主体：左拍立得 / 右彩色便签 -->
              <div class="modal-body">
                <section
                  class="media-pane"
                  :class="{ 'is-dragging': dragOver }"
                  aria-label="文件选择与预览"
                  @dragover.prevent="dragOver = true"
                  @dragenter.prevent="dragOver = true"
                  @dragleave.prevent="dragOver = false"
                  @drop.prevent="handleDrop"
                >
                  <!-- 拍立得相纸：空态 / 图片 / 视频共用同一张纸 -->
                  <div class="polaroid" :class="{ 'polaroid--empty': !draft }">
                    <div class="washi washi--top" aria-hidden="true"></div>
                    <span class="paper-clip" aria-hidden="true"></span>

                    <!-- 空态：把照片贴进手账 -->
                    <div
                      v-if="!draft"
                      class="dropzone"
                      role="button"
                      tabindex="0"
                      aria-label="选择或拖拽文件到此处"
                      @click="openPicker"
                      @keydown.enter.prevent="openPicker"
                      @keydown.space.prevent="openPicker"
                    >
                      <div class="dropzone-icon">
                        <UploadIcon :stroke-width="2.4" />
                      </div>
                      <p class="dropzone-title">
                        {{
                          mode === 'image' ? '把照片贴进手账' : '把影片贴进手账'
                        }}
                      </p>
                      <p class="dropzone-hint">
                        拖拽到此处，或点击选择 · 一次仅 1 件
                      </p>
                      <div class="format-badges">
                        <template v-if="mode === 'image'">
                          <span class="format-badge">JPG</span>
                          <span class="format-badge format-badge--mint">
                            PNG
                          </span>
                          <span class="format-badge format-badge--butter">
                            WEBP
                          </span>
                        </template>
                        <template v-else>
                          <span class="format-badge">MP4</span>
                          <span class="format-badge format-badge--mint">
                            WEBM
                          </span>
                        </template>
                      </div>
                      <p class="paste-hint">也支持 Ctrl / Cmd + V 直接粘贴</p>
                    </div>

                    <!-- 图片已选 -->
                    <template v-else-if="mode === 'image'">
                      <img
                        :src="draft.previewUrl"
                        :alt="draft.file.name"
                        class="polaroid-img"
                      />
                      <div class="polaroid-caption">
                        <span class="caption-main" :title="draft.file.name">
                          {{ form.location.trim() || draft.file.name }}
                        </span>
                        <span v-if="form.capturedAt" class="caption-date">
                          {{ form.capturedAt }}
                        </span>
                      </div>
                    </template>

                    <!-- 视频已选 -->
                    <template v-else>
                      <video
                        class="polaroid-video"
                        :src="draft.previewUrl"
                        :poster="draft.posterUrl"
                        controls
                        muted
                        playsinline
                        preload="metadata"
                      ></video>
                      <div class="polaroid-caption">
                        <span class="caption-main" :title="draft.file.name">
                          {{ form.location.trim() || draft.file.name }}
                        </span>
                        <span v-if="draft.duration" class="caption-date">
                          {{ draft.duration }}
                        </span>
                      </div>
                    </template>

                    <span class="photo-corner" aria-hidden="true"></span>
                  </div>

                  <!-- 黄色便签：文件信息与更换/揭下 -->
                  <div v-if="draft" class="left-note">
                    <span class="red-pushpin" aria-hidden="true"></span>
                    <p class="left-note__title">
                      ★
                      {{
                        mode === 'image' ? '唯一原稿已贴好' : '唯一影片已贴好'
                      }}
                    </p>
                    <p class="left-note__meta">
                      <template v-if="draft.width">
                        {{ draft.width }}×{{ draft.height }} ·
                      </template>
                      {{ formatBytes(draft.file.size) }}
                      <template v-if="draft.duration">
                        · {{ draft.duration }}
                      </template>
                      <template v-if="draft.resolution">
                        · {{ draft.resolution }}
                      </template>
                    </p>
                    <div class="left-note__actions">
                      <button
                        type="button"
                        class="paper-link"
                        @click="openPicker"
                      >
                        换一张
                      </button>
                      <button
                        type="button"
                        class="paper-link"
                        @click="removeDraft"
                      >
                        揭下重贴
                      </button>
                    </div>
                  </div>
                  <div v-else class="left-note left-note--empty">
                    <p class="left-note__title">★ 手账只收一件作品</p>
                    <p class="left-note__meta">
                      单文件 ≤ 50MB · 换页可重新挑选
                    </p>
                  </div>

                  <div v-if="dragOver" class="drop-mask">
                    <UploadIcon :stroke-width="2.6" />
                    <span>松开鼠标，贴进手账</span>
                  </div>
                </section>

                <!-- 右栏：不同颜色的便签 -->
                <section ref="formPaneRef" class="form-pane">
                  <div
                    class="note note--sky field"
                    :class="{ 'is-invalid': errors.title }"
                  >
                    <span
                      class="note-clip note-clip--staple"
                      aria-hidden="true"
                    ></span>
                    <label for="upload-field-title">
                      作品标题
                      <i class="required-star">*</i>
                    </label>
                    <div class="input-wrap">
                      <input
                        id="upload-field-title"
                        v-model="form.title"
                        type="text"
                        maxlength="40"
                        placeholder="给作品起个标题，2-40 字"
                        @input="onFieldInput('title')"
                        @blur="onFieldBlur('title')"
                      />
                      <span class="char-count">{{ form.title.length }}/40</span>
                    </div>
                    <p v-if="errors.title" class="error-text">
                      {{ errors.title }}
                    </p>
                  </div>

                  <div class="note-grid">
                    <div
                      class="note note--mint field"
                      :class="{ 'is-invalid': errors.category }"
                    >
                      <span
                        class="note-clip note-clip--binder"
                        aria-hidden="true"
                      >
                        <i></i>
                      </span>
                      <label for="upload-field-category">
                        作品分类
                        <i class="required-star">*</i>
                      </label>
                      <PaperSelect
                        v-model="form.category"
                        mode="select"
                        input-id="upload-field-category"
                        aria-label="作品分类"
                        :options="categoryOptions"
                        :invalid="!!errors.category"
                        searchable
                        @update:model-value="onFieldInput('category')"
                        @blur="onFieldBlur('category')"
                      />
                      <p v-if="errors.category" class="error-text">
                        {{ errors.category }}
                      </p>
                    </div>

                    <div
                      class="note note--lav field"
                      :class="{ 'is-invalid': errors.location }"
                    >
                      <span
                        class="note-clip note-clip--resin"
                        aria-hidden="true"
                      ></span>
                      <label for="upload-field-location">
                        拍摄地点
                        <i class="required-star">*</i>
                      </label>
                      <PaperSelect
                        v-model="form.location"
                        mode="combobox"
                        input-id="upload-field-location"
                        aria-label="拍摄地点"
                        placeholder="如：冰岛·维克黑沙滩"
                        :options="locationOptions"
                        :invalid="!!errors.location"
                        @update:model-value="onFieldInput('location')"
                        @blur="onFieldBlur('location')"
                      />
                      <p v-if="errors.location" class="error-text">
                        {{ errors.location }}
                      </p>
                      <p v-else-if="warnings.location" class="warning-text">
                        {{ warnings.location }}
                      </p>
                    </div>
                  </div>

                  <div
                    class="note note--peach field"
                    :class="{ 'is-invalid': errors.tags }"
                  >
                    <span
                      class="note-clip note-clip--dot"
                      aria-hidden="true"
                    ></span>
                    <label for="upload-field-tag">
                      作品标签
                      <i class="required-star">*</i>
                      <span class="label-hint">贴纸 1-5 枚，回车添加</span>
                    </label>
                    <div class="tag-editor">
                      <span
                        v-for="(tag, index) in form.tags"
                        :key="tag"
                        :class="['tag-chip', `tag-chip--${index % 4}`]"
                      >
                        {{ index === 0 ? '★ ' : '' }}{{ tag }}
                        <button
                          type="button"
                          class="tag-chip-remove"
                          :aria-label="`移除标签 ${tag}`"
                          @click="removeTag(index)"
                        >
                          <CloseIcon :stroke-width="2.8" />
                        </button>
                      </span>
                      <input
                        id="upload-field-tag"
                        v-model="tagInput"
                        type="text"
                        maxlength="12"
                        :placeholder="
                          form.tags.length === 0 ? '如：极光、冰岛' : ''
                        "
                        @keydown="onTagKeydown"
                        @blur="commitTag()"
                      />
                    </div>
                    <div class="tag-suggestions">
                      <button
                        v-for="tag in suggestedTags"
                        :key="tag"
                        type="button"
                        class="tag-suggest"
                        @click="addSuggestedTag(tag)"
                      >
                        + {{ tag }}
                      </button>
                    </div>
                    <p v-if="errors.tags" class="error-text">
                      {{ errors.tags }}
                    </p>
                  </div>

                  <div
                    class="note note--cream field"
                    :class="{ 'is-invalid': errors.description }"
                  >
                    <span class="note-clip note-clip--pin" aria-hidden="true">
                      <i></i>
                      <i></i>
                    </span>
                    <label for="upload-field-desc">
                      作品描述
                      <span class="optional-tag">选填</span>
                    </label>
                    <div class="textarea-wrap">
                      <textarea
                        id="upload-field-desc"
                        v-model="form.description"
                        rows="3"
                        maxlength="200"
                        placeholder="记录拍摄故事、参数或此刻心情…"
                        @input="onFieldInput('description')"
                        @blur="onFieldBlur('description')"
                      ></textarea>
                      <span class="char-count char-count--area">
                        {{ form.description.length }}/200
                      </span>
                    </div>
                    <p v-if="errors.description" class="error-text">
                      {{ errors.description }}
                    </p>
                  </div>

                  <div class="note-grid">
                    <div
                      class="note note--mint field"
                      :class="{ 'is-invalid': errors.capturedAt }"
                    >
                      <span class="note-clip note-clip--peg" aria-hidden="true">
                        <i></i>
                      </span>
                      <label for="upload-field-date">
                        拍摄日期
                        <span class="optional-tag">选填</span>
                      </label>
                      <PaperDatePicker
                        v-model="form.capturedAt"
                        input-id="upload-field-date"
                        :max="today"
                        :invalid="!!errors.capturedAt"
                        @update:model-value="onFieldInput('capturedAt')"
                        @blur="onFieldBlur('capturedAt')"
                      />
                      <p v-if="errors.capturedAt" class="error-text">
                        {{ errors.capturedAt }}
                      </p>
                    </div>

                    <div
                      class="note note--lav field"
                      :class="{ 'is-invalid': errors.camera }"
                    >
                      <span class="note-clip note-clip--wax" aria-hidden="true">
                        <i></i>
                      </span>
                      <label for="upload-field-camera">
                        器材
                        <span class="optional-tag">选填</span>
                      </label>
                      <input
                        id="upload-field-camera"
                        v-model="form.camera"
                        type="text"
                        maxlength="40"
                        placeholder="Sony A7R4 · 24-70mm"
                        @input="onFieldInput('camera')"
                        @blur="onFieldBlur('camera')"
                      />
                      <p v-if="errors.camera" class="error-text">
                        {{ errors.camera }}
                      </p>
                    </div>
                  </div>

                  <div
                    class="agree-row field"
                    :class="{ 'is-invalid': errors.original }"
                  >
                    <label class="agree-label">
                      <input
                        v-model="form.originalConfirmed"
                        type="checkbox"
                        @change="clearError('original')"
                      />
                      <span class="agree-box" aria-hidden="true">
                        <CheckIcon :stroke-width="3.2" />
                      </span>
                      <span class="agree-text">
                        我确认本作品为本人原创（或已获得完整授权），并同意社区规范
                        <i class="required-star">*</i>
                      </span>
                    </label>
                    <p v-if="errors.original" class="error-text">
                      {{ errors.original }}
                    </p>
                  </div>
                </section>
              </div>

              <!-- 页脚：纸质贴纸 + 装订按钮 -->
              <div class="modal-footer">
                <div class="footer-hints">
                  <span class="footer-item footer-item--mint">
                    <ClockIcon :stroke-width="2.4" />
                    单文件 ≤ 50MB
                  </span>
                  <span class="footer-item footer-item--butter">
                    <ShieldIcon :stroke-width="2.4" />
                    原创内容受保护
                  </span>
                  <span class="page-num">手账第 01 页 / 共 01 页</span>
                </div>
                <div class="footer-actions">
                  <button
                    type="button"
                    class="upload-btn upload-btn--ghost"
                    :disabled="uploadStore.publishing"
                    @click="requestClose"
                  >
                    先收起来
                  </button>
                  <button
                    ref="publishBtnRef"
                    type="button"
                    class="upload-btn upload-btn--primary publish-btn"
                    :disabled="uploadStore.publishing"
                    @click="handlePublish"
                  >
                    <span
                      v-if="uploadStore.publishing"
                      class="publish-progress"
                    >
                      装订中…
                    </span>
                    <span v-else>装订入册 →</span>
                  </button>
                </div>
              </div>
            </template>
          </div>

          <!-- 唯一的文件选择 input：始终单选 -->
          <input
            ref="fileInputRef"
            class="native-file-input"
            type="file"
            :accept="acceptAttr"
            :multiple="false"
            tabindex="-1"
            aria-hidden="true"
            @change="onFileChange"
          />
        </div>
      </div>
    </transition>

    <!-- 提交前最后一道闸口：最后一页 · 确认装订 -->
    <transition name="confirm">
      <div
        v-if="showConfirm && visible"
        class="confirm-overlay"
        @click.self="closeConfirm"
      >
        <div
          ref="confirmRef"
          class="confirm-letter"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          tabindex="-1"
          @click.stop
        >
          <div class="confirm-sticker" aria-hidden="true">
            AIR MAIL
            <br />
            贴纸封缄
          </div>

          <div class="confirm-header">
            <h2 id="confirm-modal-title" class="confirm-title">
              ✦ 最后一页：确认装订 ✦
            </h2>
            <p class="confirm-subtitle">
              把这一页贴进作品册之前，再核对一次细节吧
            </p>
          </div>

          <div class="confirm-content">
            <div class="confirm-polaroid">
              <div class="fabric-tape" aria-hidden="true"></div>
              <img
                v-if="mode === 'image' && draft"
                :src="draft.previewUrl"
                :alt="form.title.trim() || '待发布作品'"
              />
              <video
                v-else-if="draft"
                :src="draft.previewUrl"
                :poster="draft.posterUrl"
                muted
                playsinline
                preload="metadata"
              ></video>
            </div>

            <div class="confirm-list">
              <div class="confirm-row">
                <b>标题</b>
                <span>{{ form.title.trim() }}</span>
              </div>
              <div class="confirm-row">
                <b>分类</b>
                <span>{{ form.category }}</span>
              </div>
              <div class="confirm-row">
                <b>地点</b>
                <span>
                  {{ form.location.trim() }}
                  <em v-if="warnings.location" class="confirm-caution">
                    （请再核对地名）
                  </em>
                </span>
              </div>
              <div class="confirm-row">
                <b>标签</b>
                <span>{{ form.tags.join(' / ') }}</span>
              </div>
              <div
                v-if="form.capturedAt || form.camera.trim()"
                class="confirm-row"
              >
                <b>记录</b>
                <span>
                  {{
                    [form.capturedAt, form.camera.trim()]
                      .filter(Boolean)
                      .join(' · ')
                  }}
                </span>
              </div>
              <div class="confirm-row">
                <b>原创</b>
                <span class="confirm-ok">
                  <CheckIcon :stroke-width="3" />
                  已确认本人原创并同意社区规范
                </span>
              </div>
              <div v-if="form.description.trim()" class="confirm-row">
                <b>寄语</b>
                <span>“{{ form.description.trim() }}”</span>
              </div>
            </div>
          </div>

          <div class="confirm-footer">
            <button
              type="button"
              class="confirm-btn confirm-btn--back"
              @click="closeConfirm"
            >
              <CloseIcon :stroke-width="2.6" />
              再改改
            </button>
            <button
              type="button"
              class="confirm-btn confirm-btn--seal"
              @click="confirmPublish"
            >
              <CheckIcon :stroke-width="3" />
              盖章 · 确认发布
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    reactive,
    ref,
    watch,
  } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import CloseIcon from '@/pages/Landscape/icons/common/CloseIcon.vue';
  import UploadIcon from '@/pages/Landscape/icons/common/UploadIcon.vue';
  import ClockIcon from '@/pages/Landscape/icons/common/ClockIcon.vue';
  import ShieldIcon from '@/pages/Landscape/icons/common/ShieldIcon.vue';
  import ImageIcon from '@/pages/Landscape/icons/common/ImageIcon.vue';
  import VideoIcon from '@/pages/Landscape/icons/common/VideoIcon.vue';
  import CheckIcon from '@/pages/Landscape/icons/common/CheckIcon.vue';
  import CheckCircleIcon from '@/pages/Landscape/icons/components/common/UploadModal/CheckCircleIcon.vue';
  import PaperDatePicker from './components/PaperDatePicker/index.vue';
  import PaperSelect from './components/PaperSelect/index.vue';
  import { useModalA11y } from '@/composables/landscape/useModalA11y';
  import { useLandscapeDataStore, useUploadStore } from '@/stores/landscape';
  import { showMessage } from '@/utils/landscape';
  import type {
    UploadDraft,
    UploadFormState,
    UploadMediaType,
  } from '@/typesOfPages/landscape';
  import {
    IMAGE_MIME_TYPES,
    SUGGESTED_TAGS,
    UPLOAD_CATEGORIES,
    VIDEO_MIME_TYPES,
    createLocalId,
    formatBytes,
    readImageMeta,
    readVideoMeta,
    todayInputValue,
    titleFromFileName,
  } from '@/utils/landscape/uploadMedia';
  import {
    UPLOAD_LIMITS,
    validateUploadField,
    validateUploadFile,
    validateUploadForm,
    type UploadFieldKey,
  } from '@/utils/landscape/uploadValidation';

  defineOptions({ name: 'UploadModal' });

  const props = defineProps<{
    visible: boolean;
  }>();

  const emit = defineEmits<{
    close: [];
  }>();

  const route = useRoute();
  const router = useRouter();
  const uploadStore = useUploadStore();
  const dataStore = useLandscapeDataStore();

  const modalRef = ref<HTMLElement | null>(null);
  const formPaneRef = ref<HTMLElement | null>(null);
  const fileInputRef = ref<HTMLInputElement | null>(null);
  const publishBtnRef = ref<HTMLElement | null>(null);
  const confirmRef = ref<HTMLElement | null>(null);

  const stage = ref<'form' | 'success'>('form');
  const mode = ref<UploadMediaType>('image');
  const draft = ref<UploadDraft | null>(null);
  const tagInput = ref('');
  const dragOver = ref(false);
  const showConfirm = ref(false);
  const publishedCount = ref(0);
  const progress = reactive({ done: 0, total: 0 });

  const createInitialForm = (): UploadFormState => ({
    title: '',
    category: '风光',
    location: '',
    tags: [],
    description: '',
    capturedAt: '',
    camera: '',
    originalConfirmed: false,
  });

  const form = reactive<UploadFormState>(createInitialForm());
  const errors = reactive<Partial<Record<UploadFieldKey, string>>>({});
  const warnings = reactive<Partial<Record<UploadFieldKey, string>>>({});

  const today = todayInputValue();

  const acceptAttr = computed(() =>
    mode.value === 'image'
      ? IMAGE_MIME_TYPES.join(',')
      : VIDEO_MIME_TYPES.join(','),
  );

  const categoryOptions = UPLOAD_CATEGORIES.map((category) => ({
    label: category,
    value: category,
  }));

  /** 常用地点库：聚合站点作品 / 攻略 / 热门目的地，供组合框建议与地名软校验使用 */
  const knownLocations = computed(() => {
    const locations = new Set<string>();
    dataStore.getAllImages().forEach((image) => {
      if (image.location) locations.add(image.location.trim());
    });
    dataStore.getAllVideos().forEach((video) => {
      if (video.location) locations.add(video.location.trim());
    });
    dataStore.getAllGuides().forEach((guide) => {
      if (guide.location) locations.add(guide.location.trim());
    });
    (
      dataStore.getAllPopularDestinations() as Array<Record<string, unknown>>
    ).forEach((destination) => {
      if (typeof destination.name === 'string') {
        locations.add(destination.name.trim());
      }
      if (typeof destination.country === 'string') {
        locations.add(destination.country.trim());
      }
    });
    return Array.from(locations).filter(Boolean);
  });

  const locationOptions = computed(() =>
    knownLocations.value.slice(0, 80).map((location) => ({
      label: location,
      value: location,
    })),
  );

  const suggestedTags = computed(() =>
    SUGGESTED_TAGS.filter((tag) => !form.tags.includes(tag)).slice(0, 10),
  );

  /* ---------------- 可访问性：ESC / 焦点陷阱 / 滚动锁 ---------------- */

  const closeConfirm = () => {
    if (!showConfirm.value) return;
    showConfirm.value = false;
    void nextTick(() => publishBtnRef.value?.focus());
  };

  const requestClose = () => {
    // 确认闸口打开时，ESC / 遮罩 / 关闭按钮先退回表单，不直接关掉整个弹窗
    if (showConfirm.value) {
      closeConfirm();
      return;
    }
    if (uploadStore.publishing) {
      showMessage.warning('正在发布，请稍候');
      return;
    }
    emit('close');
  };

  // 焦点陷阱与 ESC 跟随当前最上层对话框切换
  const activeDialogRef = computed<HTMLElement | null>(() =>
    showConfirm.value ? confirmRef.value : modalRef.value,
  );

  useModalA11y(() => props.visible, {
    container: activeDialogRef,
    onClose: requestClose,
  });

  watch(showConfirm, (open) => {
    if (!open) return;
    void nextTick(() => {
      if (confirmRef.value) confirmRef.value.scrollTop = 0;
      confirmRef.value
        ?.querySelector<HTMLElement>('.confirm-btn--back')
        ?.focus({ preventScroll: true });
    });
  });

  /* ---------------- 开关与重置 ---------------- */

  const revokeDraft = (item: UploadDraft) => {
    URL.revokeObjectURL(item.previewUrl);
    if (item.posterUrl) URL.revokeObjectURL(item.posterUrl);
  };

  const resetFormState = () => {
    if (draft.value) revokeDraft(draft.value);
    draft.value = null;
    Object.assign(form, createInitialForm());
    (Object.keys(errors) as UploadFieldKey[]).forEach(
      (key) => delete errors[key],
    );
    (Object.keys(warnings) as UploadFieldKey[]).forEach(
      (key) => delete warnings[key],
    );
    tagInput.value = '';
    dragOver.value = false;
    showConfirm.value = false;
    stage.value = 'form';
    publishedCount.value = 0;
    progress.done = 0;
    progress.total = 0;
  };

  let closeResetTimer: number | undefined;

  watch(
    () => props.visible,
    (open) => {
      if (open) {
        if (closeResetTimer !== undefined) {
          window.clearTimeout(closeResetTimer);
          closeResetTimer = undefined;
        }
        resetFormState();
        void uploadStore.hydrate();
      } else {
        // 等关闭过渡结束再回收预览 URL，避免淡出过程中图片裂图
        closeResetTimer = window.setTimeout(() => resetFormState(), 420);
      }
    },
  );

  onBeforeUnmount(() => {
    if (closeResetTimer !== undefined) window.clearTimeout(closeResetTimer);
    if (draft.value) revokeDraft(draft.value);
  });

  /* ---------------- 文件选择与校验（一次仅 1 件） ---------------- */

  const openPicker = () => {
    fileInputRef.value?.click();
  };

  const onFileChange = (event: Event) => {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      void addFiles(input.files);
    }
    input.value = '';
  };

  const handleDrop = (event: DragEvent) => {
    dragOver.value = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) void addFiles(files);
  };

  const handlePaste = (event: ClipboardEvent) => {
    if (!props.visible || stage.value !== 'form' || showConfirm.value) return;
    const files = event.clipboardData?.files;
    if (files && files.length > 0) {
      event.preventDefault();
      void addFiles(files);
    }
  };

  const switchMode = (next: UploadMediaType) => {
    // 已选文件时锁定模式，避免图片 / 视频草稿混在同一批发布
    if (mode.value === next || draft.value) return;
    mode.value = next;
  };

  const addFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const allowedMime: readonly string[] =
      mode.value === 'image' ? IMAGE_MIME_TYPES : VIDEO_MIME_TYPES;
    const typeMatched = incoming.filter((file) =>
      allowedMime.includes(file.type),
    );
    if (typeMatched.length < incoming.length) {
      showMessage.warning(
        mode.value === 'image'
          ? '仅支持 JPG / PNG / WEBP 图片；视频请切换到「视频作品」分开发布'
          : '仅支持 MP4 / WEBM 视频；图片请切换到「图片作品」分开发布',
      );
    }
    const file = typeMatched[0];
    if (!file) return;
    if (incoming.length > 1) {
      showMessage.info('一次只上传 1 件作品，已取第一个文件');
    }
    const fileError = validateUploadFile(file, mode.value);
    if (fileError) {
      showMessage.error(fileError);
      return;
    }

    // 再次选择直接替换当前作品，回收旧预览 URL
    if (draft.value) revokeDraft(draft.value);

    const next: UploadDraft = {
      localId: createLocalId('draft'),
      type: mode.value,
      file,
      previewUrl: URL.createObjectURL(file),
    };
    draft.value = next;

    if (mode.value === 'image') {
      const meta = await readImageMeta(file);
      if (draft.value?.localId !== next.localId) return;
      draft.value.width = meta.width;
      draft.value.height = meta.height;
    } else {
      const meta = await readVideoMeta(file);
      if (draft.value?.localId !== next.localId) return;
      draft.value.duration = meta.duration;
      draft.value.width = meta.width;
      draft.value.height = meta.height;
      draft.value.resolution = meta.resolution;
      draft.value.posterBlob = meta.posterBlob;
      if (meta.posterBlob) {
        draft.value.posterUrl = URL.createObjectURL(meta.posterBlob);
      }
    }

    // 标题留空时用文件名兜底，减少输入成本
    if (!form.title.trim()) {
      form.title = titleFromFileName(file.name);
    }
  };

  const removeDraft = () => {
    if (draft.value) revokeDraft(draft.value);
    draft.value = null;
  };

  /* ---------------- 标签输入 ---------------- */

  const commitTag = (raw?: string) => {
    const value = (raw ?? tagInput.value).trim().replace(/,+$/g, '').trim();
    if (!value) {
      tagInput.value = '';
      return;
    }
    if (value.length > UPLOAD_LIMITS.tagMax) {
      showMessage.warning(`单个标签不能超过 ${UPLOAD_LIMITS.tagMax} 个字`);
      return;
    }
    if (form.tags.includes(value)) {
      tagInput.value = '';
      return;
    }
    if (form.tags.length >= UPLOAD_LIMITS.tagCountMax) {
      showMessage.warning(`最多添加 ${UPLOAD_LIMITS.tagCountMax} 个标签`);
      return;
    }
    const tagError = validateUploadField('tags', {
      ...form,
      tags: [...form.tags, value],
    }).error;
    if (tagError) {
      showMessage.warning(tagError);
      return;
    }
    form.tags.push(value);
    tagInput.value = '';
    clearError('tags');
  };

  const addSuggestedTag = (tag: string) => {
    if (form.tags.length >= UPLOAD_LIMITS.tagCountMax) {
      showMessage.warning(`最多添加 ${UPLOAD_LIMITS.tagCountMax} 个标签`);
      return;
    }
    if (!form.tags.includes(tag)) form.tags.push(tag);
    clearError('tags');
  };

  const removeTag = (index: number) => {
    form.tags.splice(index, 1);
  };

  const onTagKeydown = (event: KeyboardEvent) => {
    // 中文输入法候选词确认时的 Enter 不能被当成提交标签
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      commitTag();
    } else if (
      event.key === 'Backspace' &&
      !tagInput.value &&
      form.tags.length > 0
    ) {
      form.tags.pop();
    }
  };

  /* ---------------- 校验与发布 ---------------- */

  const clearError = (key: UploadFieldKey) => {
    if (errors[key]) delete errors[key];
  };

  /** 输入过程中即时消错，地点同步刷新常用地名库提醒 */
  const onFieldInput = (key: UploadFieldKey) => {
    clearError(key);
    if (key === 'location') {
      const { warning } = validateUploadField(
        'location',
        form,
        knownLocations.value,
      );
      if (warning) warnings.location = warning;
      else delete warnings.location;
    }
  };

  /** 失焦时只校验当前字段，避免未填写的选填项一打开就报红 */
  const onFieldBlur = (key: UploadFieldKey) => {
    const { error, warning } = validateUploadField(
      key,
      form,
      knownLocations.value,
    );
    if (error) errors[key] = error;
    else delete errors[key];
    if (warning) warnings[key] = warning;
    else delete warnings[key];
  };

  const validateForm = (): boolean => {
    (Object.keys(errors) as UploadFieldKey[]).forEach(
      (key) => delete errors[key],
    );
    (Object.keys(warnings) as UploadFieldKey[]).forEach(
      (key) => delete warnings[key],
    );

    if (!draft.value) {
      showMessage.warning('请先选择要上传的图片或视频');
      return false;
    }

    const result = validateUploadForm(form, knownLocations.value);
    Object.assign(errors, result.errors);
    Object.assign(warnings, result.warnings);

    if (result.firstErrorKey) {
      showMessage.warning(
        result.errors[result.firstErrorKey] || '请先完善表单中的必填信息',
      );
      void nextTick(() => {
        formPaneRef.value
          ?.querySelector('.field.is-invalid')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return false;
    }
    return true;
  };

  /** 点击发布：先过表单校验，再打开自定义确认闸口 */
  const handlePublish = () => {
    if (uploadStore.publishing || showConfirm.value) return;
    if (!validateForm()) return;
    showConfirm.value = true;
  };

  /** 确认闸口放行后才真正投递 */
  const confirmPublish = () => {
    if (showConfirm.value) closeConfirm();
    void submitPublish();
  };

  const submitPublish = async () => {
    if (uploadStore.publishing || !draft.value) return;

    progress.done = 0;
    progress.total = 1;

    try {
      const formSnapshot: UploadFormState = {
        ...form,
        tags: [...form.tags],
      };
      const created = await uploadStore.publish(
        [draft.value],
        formSnapshot,
        (p) => {
          progress.done = p.done;
          progress.total = p.total;
        },
      );

      if (created.length === 0) return;

      publishedCount.value = created.length;
      // store 已用同一批 File/Blob 生成自己的 objectURL，这里释放弹窗预览 URL
      revokeDraft(draft.value);
      draft.value = null;
      tagInput.value = '';
      stage.value = 'success';
    } catch {
      // store 已给出具体错误提示，保留表单与文件，便于重试
    }
  };

  const continueUpload = () => {
    resetFormState();
  };

  const goToUploads = () => {
    const category = mode.value;
    emit('close');
    if (route.query.tab !== 'uploads' || route.query.category !== category) {
      void router
        .push({
          path: '/landscape/profile',
          query: { tab: 'uploads', category },
        })
        .catch(() => undefined);
    }
  };
</script>

<style scoped lang="scss">
  @use './index.scss';
</style>
