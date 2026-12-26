import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { userProfile } from '@/constants/landscape';
import { showMessage } from '@/utils/landscape';
import type {
  UploadDraft,
  UploadFormState,
  UploadPublishProgress,
  UploadedWorkMeta,
} from '@/typesOfPages/landscape';
import {
  createLocalId,
  idbDelete,
  idbGet,
  idbHealthCheck,
  idbPut,
  isIndexedDBAvailable,
} from '@/utils/landscape/uploadMedia';

/** 元数据 localStorage key（带版本号，后续结构变更可迁移） */
const STORAGE_KEY = 'landscape-uploads-v1';

function loadStoredWorks(): UploadedWorkMeta[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is UploadedWorkMeta =>
        !!item &&
        typeof item === 'object' &&
        typeof (item as UploadedWorkMeta).id === 'string' &&
        ((item as UploadedWorkMeta).type === 'image' ||
          (item as UploadedWorkMeta).type === 'video'),
    );
  } catch {
    return [];
  }
}

/**
 * 本地上传作品 store。
 *
 * 数据分层：
 * - works：元数据，持久化在 localStorage，首屏同步可读
 * - Blob：原始文件 / 视频封面，持久化在 IndexedDB
 * - urls：mediaKey/posterKey → 运行时 objectURL，刷新后由 hydrate() 重建
 *
 * 未来接入真实后端时，只需把 publish 内部换成上传 OSS/COS 并回填 URL，
 * 弹窗与作品页的读取链路无需改动。
 */
export const useUploadStore = defineStore('landscape-uploads', () => {
  const works = ref<UploadedWorkMeta[]>(loadStoredWorks());
  /** key 为 mediaKey / posterKey，value 为当前会话的 objectURL */
  const urls = ref<Record<string, string>>({});
  const hydrated = ref(false);
  const publishing = ref(false);
  /** IndexedDB 不可用（隐私模式等）时退化为内存态 */
  const memoryOnly = ref(false);

  const publishedCount = computed(() => works.value.length);

  const getMediaUrl = (key?: string): string => {
    if (!key) return '';
    return urls.value[key] || '';
  };

  const setObjectUrl = (key: string, blob: Blob) => {
    const existing = urls.value[key];
    if (existing) URL.revokeObjectURL(existing);
    urls.value[key] = URL.createObjectURL(blob);
  };

  /**
   * 从 IndexedDB 恢复 Blob 并重建 objectURL。幂等，重复调用直接返回。
   * 在 Profile 挂载与上传弹窗打开时各调用一次即可。
   */
  const hydrate = async (): Promise<void> => {
    if (hydrated.value) return;

    if (!isIndexedDBAvailable()) {
      memoryOnly.value = true;
      hydrated.value = true;
      return;
    }

    const available = await idbHealthCheck();
    if (!available) {
      memoryOnly.value = true;
      hydrated.value = true;
      showMessage.warning('当前浏览器无法持久保存文件，刷新后上传的作品会消失');
      return;
    }

    try {
      for (const meta of works.value) {
        const mediaBlob = await idbGet(meta.mediaKey);
        if (mediaBlob) setObjectUrl(meta.mediaKey, mediaBlob);
        if (meta.posterKey) {
          const posterBlob = await idbGet(meta.posterKey);
          if (posterBlob) setObjectUrl(meta.posterKey, posterBlob);
        }
      }
    } catch {
      // 单条恢复失败不阻塞其余作品；元数据仍在，卡片走兜底图
      showMessage.warning('部分上传作品的本地文件读取失败');
    } finally {
      hydrated.value = true;
    }
  };

  const persistWorks = (nextWorks: UploadedWorkMeta[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextWorks));
  };

  /**
   * 发布草稿：
   * 1. 先把所有 Blob 写入 IndexedDB（失败则清理已写内容，不产生元数据）
   * 2. 再把元数据写入 localStorage（配额失败回滚 Blob）
   * 3. 最后更新内存 state 与 objectURL
   */
  const publish = async (
    drafts: UploadDraft[],
    form: UploadFormState,
    onProgress?: (progress: UploadPublishProgress) => void,
  ): Promise<UploadedWorkMeta[]> => {
    if (publishing.value || drafts.length === 0) return [];

    publishing.value = true;
    await hydrate();

    const persistBlob = !memoryOnly.value;
    const writtenKeys: string[] = [];
    const created: UploadedWorkMeta[] = [];

    try {
      const total = drafts.length;

      for (let index = 0; index < total; index += 1) {
        const draft = drafts[index];
        const mediaKey = `media-${draft.localId}`;
        const posterKey =
          draft.type === 'video' && draft.posterBlob
            ? `poster-${draft.localId}`
            : undefined;

        if (persistBlob) {
          await idbPut(mediaKey, draft.file);
          writtenKeys.push(mediaKey);
          if (posterKey && draft.posterBlob) {
            await idbPut(posterKey, draft.posterBlob);
            writtenKeys.push(posterKey);
          }
        }

        // 多图共享同一组表单，标题追加 01/03 序号；单图不加序号
        const sequence =
          total > 1 ? ` · ${String(index + 1).padStart(2, '0')}` : '';
        const title = `${form.title.trim()}${sequence}`;

        const meta: UploadedWorkMeta = {
          id: createLocalId('upload'),
          type: draft.type,
          title,
          category: form.category,
          location: form.location.trim(),
          tags: [...form.tags],
          description: form.description.trim() || undefined,
          capturedAt: form.capturedAt || undefined,
          camera: form.camera.trim() || undefined,
          mediaKey,
          posterKey,
          fileName: draft.file.name,
          mimeType: draft.file.type,
          size: draft.file.size,
          width: draft.width || undefined,
          height: draft.height || undefined,
          duration: draft.duration || undefined,
          resolution: draft.resolution || undefined,
          createdAt: Date.now() + index,
          authorId: userProfile.id,
          author: userProfile.name,
          order: index,
        };
        created.push(meta);
        onProgress?.({ done: index + 1, total });
      }

      const nextWorks = [...created, ...works.value];

      if (persistBlob) {
        try {
          persistWorks(nextWorks);
        } catch (error) {
          // localStorage 配额 / 隐私模式写入失败：回滚已写入的 Blob
          await Promise.all(
            writtenKeys.map((key) => idbDelete(key).catch(() => undefined)),
          );
          const isQuota =
            error instanceof DOMException &&
            (error.name === 'QuotaExceededError' || error.code === 22);
          showMessage.error(
            isQuota
              ? '本地存储空间不足，请删除部分旧作品后重试'
              : '作品信息保存失败，请重试',
          );
          throw error;
        }
      }

      works.value = nextWorks;

      // 发布成功后用本次 File / posterBlob 直接生成展示 URL，无需再读一次 IDB
      created.forEach((meta, index) => {
        const draft = drafts[index];
        if (!draft) return;
        setObjectUrl(meta.mediaKey, draft.file);
        if (meta.posterKey && draft.posterBlob) {
          setObjectUrl(meta.posterKey, draft.posterBlob);
        }
      });

      showMessage.success(`已发布 ${created.length} 件作品`);
      return created;
    } catch (error) {
      // Blob 写入阶段失败：清理本轮已写 Blob，保证不留孤儿数据
      if (writtenKeys.length > 0) {
        await Promise.all(
          writtenKeys.map((key) => idbDelete(key).catch(() => undefined)),
        );
      }
      if (!(error instanceof DOMException)) {
        showMessage.error('文件写入本地存储失败，请重试');
      }
      throw error;
    } finally {
      publishing.value = false;
    }
  };

  /** 删除一件已发布作品：释放 objectURL 并清理 IDB Blob / 元数据 */
  const removeUploaded = async (id: string): Promise<void> => {
    const meta = works.value.find((item) => item.id === id);
    if (!meta) return;

    const mediaUrl = urls.value[meta.mediaKey];
    if (mediaUrl) {
      URL.revokeObjectURL(mediaUrl);
      delete urls.value[meta.mediaKey];
    }
    if (meta.posterKey && urls.value[meta.posterKey]) {
      URL.revokeObjectURL(urls.value[meta.posterKey]);
      delete urls.value[meta.posterKey];
    }

    if (!memoryOnly.value) {
      await idbDelete(meta.mediaKey).catch(() => undefined);
      if (meta.posterKey) {
        await idbDelete(meta.posterKey).catch(() => undefined);
      }
    }

    const nextWorks = works.value.filter((item) => item.id !== id);
    works.value = nextWorks;
    try {
      persistWorks(nextWorks);
    } catch {
      // 删除场景下元数据写回失败不阻塞界面，下次 hydrate 后以 IDB 为准的清理可后续补
    }
  };

  /** 释放全部 objectURL（测试 / 极端重置场景使用） */
  const revokeAll = (): void => {
    Object.values(urls.value).forEach((url) => URL.revokeObjectURL(url));
    urls.value = {};
  };

  return {
    works,
    urls,
    hydrated,
    publishing,
    memoryOnly,
    publishedCount,
    getMediaUrl,
    hydrate,
    publish,
    removeUploaded,
    revokeAll,
  };
});
