/**
 * 风景作品本地上传相关类型
 *
 * 纯静态项目（无后端）下，上传作品的元数据存 localStorage，
 * 文件 Blob 存 IndexedDB，运行时通过 URL.createObjectURL 展示。
 */

export type UploadMediaType = 'image' | 'video';

/** 一件已发布的上传作品（元数据，对应 localStorage 中的一条记录） */
export interface UploadedWorkMeta {
  /** 作品唯一 ID，如 upload-<createdAt>-<rand> */
  id: string;
  type: UploadMediaType;
  title: string;
  /** 复用现有分类字符串，如 风光 / 山岳 / 夜景 / 星空 */
  category: string;
  /** 自由文本拍摄地，如「冰岛·雷克雅未克」 */
  location: string;
  /** 1-5 个标签 */
  tags: string[];
  description?: string;
  /** YYYY-MM-DD，选填 */
  capturedAt?: string;
  /** 相机/器材，选填 */
  camera?: string;
  /** IndexedDB 中原始文件 Blob 的主键 */
  mediaKey: string;
  /** 仅视频：封面截帧 Blob 的主键 */
  posterKey?: string;
  fileName: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  /** 视频时长，格式 mm:ss */
  duration?: string;
  /** 视频分辨率标签，如 4K / 1080P */
  resolution?: string;
  createdAt: number;
  /** 复用 userProfile.id */
  authorId: string;
  author?: string;
  /** 同批次内序号，用于标题 01/03 与排序 */
  order: number;
}

/** 弹窗内待发布的文件草稿（含本地预览地址与解析出的媒体信息） */
export interface UploadDraft {
  localId: string;
  type: UploadMediaType;
  file: File;
  /** 原始文件的本地 objectURL，用于弹窗预览 */
  previewUrl: string;
  /** 视频封面截帧 Blob（发布时写入 IndexedDB） */
  posterBlob?: Blob | null;
  /** 视频封面的本地预览 objectURL（仅弹窗使用） */
  posterUrl?: string;
  width?: number;
  height?: number;
  /** 视频时长 mm:ss */
  duration?: string;
  /** 视频分辨率标签 */
  resolution?: string;
}

/** 精简发布表单 */
export interface UploadFormState {
  title: string;
  category: string;
  location: string;
  tags: string[];
  description: string;
  /** YYYY-MM-DD */
  capturedAt: string;
  camera: string;
  originalConfirmed: boolean;
}

/** 发布进度回调参数 */
export interface UploadPublishProgress {
  done: number;
  total: number;
}
