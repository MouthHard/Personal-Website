/**
 * 上传媒体相关的纯工具：
 * - 校验常量（格式 / 大小 / 数量）
 * - 图片尺寸读取、视频时长 / 分辨率读取与封面截帧
 * - IndexedDB 小封装（存原始文件 Blob 与视频封面 Blob）
 */

export const MAX_FILE_SIZE = 50 * 1024 * 1024;
export const MAX_IMAGE_COUNT = 9;
export const MAX_TOTAL_SIZE = 200 * 1024 * 1024;

export const IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const VIDEO_MIME_TYPES = ['video/mp4', 'video/webm'] as const;

/** 精简表单分类：对齐分类系统里的末级题材，并保留用户文档中列出的常用项 */
export const UPLOAD_CATEGORIES = [
  '风光',
  '山岳',
  '山峦',
  '雪山',
  '峡谷',
  '沙漠',
  '冰川',
  '雪景',
  '海岛',
  '海岸',
  '湖泊',
  '瀑布',
  '河流',
  '森林',
  '草原',
  '花卉',
  '星空',
  '极光',
  '日出日落',
  '云海',
  '城市',
  '城市夜景',
  '街拍',
  '人文',
  '古迹古镇',
  '人像',
  '微距',
  '旅行',
  '自然',
  '航拍',
];

/** 标签输入框下方的推荐标签 */
export const SUGGESTED_TAGS = [
  '风光',
  '星空',
  '极光',
  '日落',
  '雪山',
  '湖泊',
  '大海',
  '城市夜景',
  '人文',
  '人像',
  '航拍',
  '旅行',
  '治愈系',
  '延时摄影',
];

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  );
  const value = bytes / 1024 ** exponent;
  return `${value >= 100 ? Math.round(value) : value.toFixed(1)} ${units[exponent]}`;
}

/** 秒 → mm:ss（超过 1 小时为 h:mm:ss） */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00';
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** 按视频高度推断常见分辨率标签 */
export function resolveResolution(height: number): string {
  if (!height) return '';
  if (height >= 2000) return '4K';
  if (height >= 1400) return '2K';
  if (height >= 1000) return '1080P';
  if (height >= 700) return '720P';
  if (height >= 400) return '480P';
  return `${height}P`;
}

export function createLocalId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

/** 日期输入框 max：今天（本地时区 YYYY-MM-DD） */
export function todayInputValue(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** 用文件名兜底生成标题：去扩展名、分隔符转空格、截断 40 字 */
export function titleFromFileName(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

export interface ImageMediaMeta {
  width: number;
  height: number;
}

/** 读取图片自然尺寸；失败时返回 0×0，不阻塞发布 */
export function readImageMeta(file: File): Promise<ImageMediaMeta> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const meta = {
        width: img.naturalWidth || 0,
        height: img.naturalHeight || 0,
      };
      URL.revokeObjectURL(url);
      resolve(meta);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ width: 0, height: 0 });
    };
    img.src = url;
  });
}

export interface VideoMediaMeta {
  duration: string;
  width: number;
  height: number;
  resolution: string;
  posterBlob: Blob | null;
}

/**
 * 读取视频时长 / 分辨率，并 seek 到片头附近截一帧作为封面。
 * 任何一步失败都降级为无封面，不阻塞发布。
 */
export function readVideoMeta(file: File): Promise<VideoMediaMeta> {
  const fallback: VideoMediaMeta = {
    duration: '',
    width: 0,
    height: 0,
    resolution: '',
    posterBlob: null,
  };

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = url;

    let settled = false;
    const finish = (meta: VideoMediaMeta) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      URL.revokeObjectURL(url);
      video.removeAttribute('src');
      try {
        video.load();
      } catch {
        /* 释放解码器失败可忽略 */
      }
      resolve(meta);
    };
    const timer = window.setTimeout(() => finish({ ...fallback }), 4000);

    video.onerror = () => finish({ ...fallback });

    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const width = video.videoWidth || 0;
      const height = video.videoHeight || 0;
      const base = {
        duration: formatDuration(duration),
        width,
        height,
        resolution: resolveResolution(height),
      };

      const captureFrame = () => {
        try {
          const maxWidth = 1280;
          const scale = width > maxWidth ? maxWidth / width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(width * scale));
          canvas.height = Math.max(1, Math.round(height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            finish({ ...base, posterBlob: null });
            return;
          }
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(
            (blob) => finish({ ...base, posterBlob: blob }),
            'image/jpeg',
            0.82,
          );
        } catch {
          finish({ ...base, posterBlob: null });
        }
      };

      video.onseeked = captureFrame;
      try {
        // 避开纯黑首帧；极短视频直接取 0
        video.currentTime = duration > 0.2 ? Math.min(0.1, duration / 10) : 0;
      } catch {
        captureFrame();
      }
    };
  });
}

/* ------------------------------------------------------------------ */
/* IndexedDB：库存原始文件 Blob 与视频封面 Blob                          */
/* ------------------------------------------------------------------ */

const DB_NAME = 'landscape-upload-media';
const DB_VERSION = 1;
const STORE_MEDIA = 'media';

let dbPromise: Promise<IDBDatabase> | null = null;

export function isIndexedDBAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && !!indexedDB;
  } catch {
    return false;
  }
}

function openMediaDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (!isIndexedDBAvailable()) {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_MEDIA)) {
        db.createObjectStore(STORE_MEDIA);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('IndexedDB open failed'));
    request.onblocked = () => reject(new Error('IndexedDB open blocked'));
  });

  // 打开失败时清掉缓存，允许后续重试
  dbPromise.catch(() => {
    dbPromise = null;
  });

  return dbPromise;
}

function runMediaTransaction<T>(
  mode: IDBTransactionMode,
  execute: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openMediaDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE_MEDIA, mode);
        const request = execute(transaction.objectStore(STORE_MEDIA));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () =>
          reject(request.error || new Error('IndexedDB request failed'));
      }),
  );
}

export function idbPut(key: string, blob: Blob): Promise<IDBValidKey> {
  return runMediaTransaction('readwrite', (store) => store.put(blob, key));
}

export function idbGet(key: string): Promise<Blob | undefined> {
  return runMediaTransaction<Blob | undefined>('readonly', (store) =>
    store.get(key),
  );
}

export function idbDelete(key: string): Promise<undefined> {
  return runMediaTransaction<undefined>('readwrite', (store) =>
    store.delete(key),
  );
}

/** 探测 IndexedDB 是否真正可用（隐私模式等场景 open 也可能失败） */
export async function idbHealthCheck(): Promise<boolean> {
  try {
    await openMediaDB();
    return true;
  } catch {
    return false;
  }
}
