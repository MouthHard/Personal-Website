/**
 * 上传表单校验规则（纯函数，不依赖 DOM / Pinia）
 *
 * 约定：
 * - 硬错误（errors）阻断发布：必填、长度、非法字符、格式错误、越界日期、枚举白名单。
 * - 软提醒（warnings）不阻断发布：地点不在站点常用地名库中时，提示用户复核真实性。
 *   纯前端项目没有地理编码服务，不能凭空断言一个地名「不存在」，
 *   因此只做「格式合法性 + 疑似占位文本 + 地名库匹配提醒」三层检查。
 */

import type {
  UploadFormState,
  UploadMediaType,
} from '@/typesOfPages/landscape';
import {
  IMAGE_MIME_TYPES,
  MAX_FILE_SIZE,
  UPLOAD_CATEGORIES,
  VIDEO_MIME_TYPES,
  todayInputValue,
} from './uploadMedia';

export type UploadFieldKey =
  | 'title'
  | 'category'
  | 'location'
  | 'tags'
  | 'description'
  | 'capturedAt'
  | 'camera'
  | 'original';

export interface UploadValidationResult {
  errors: Partial<Record<UploadFieldKey, string>>;
  warnings: Partial<Record<UploadFieldKey, string>>;
  firstErrorKey: UploadFieldKey | '';
}

export const UPLOAD_LIMITS = {
  titleMin: 2,
  titleMax: 40,
  locationMin: 2,
  locationMax: 40,
  tagMax: 12,
  tagCountMax: 5,
  descriptionMax: 200,
  cameraMax: 40,
  minYear: 1900,
  maxFileSize: MAX_FILE_SIZE,
} as const;

/** 检测不可见控制字符（description 允许换行与制表符） */
const hasControlChar = (value: string, allowWhitespace = false): boolean => {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (
      code < 32 &&
      !(allowWhitespace && (code === 9 || code === 10 || code === 13))
    ) {
      return true;
    }
  }
  return false;
};

/** 标题/标签禁止的典型文件名与注入字符（控制字符另由 hasControlChar 检查） */
const FORBIDDEN_TEXT = /[\\/:*?"<>|]/;
/** 仅由空白与标点/符号组成 */
const ONLY_PUNCTUATION = /^[\s\p{P}\p{S}]+$/u;
/** 连续重复 5 次以上的同一字符（如「啊啊啊啊啊」「aaaaaa」） */
const SPAM_REPEAT = /(.)\1{4,}/u;
/** 地点允许的字符：中日韩汉字、拉丁字母、数字、空格及常见地名分隔符 */
const LOCATION_ALLOWED = /^[\u3400-\u9fffA-Za-z0-9\s·•・\-—–/、,，()（）.°]+$/;
/** 器材常见字符：品牌型号、焦段、光圈、单位 */
const CAMERA_ALLOWED = /^[\u3400-\u9fffA-Za-z0-9\s·•\-_/()（）+.°®™#]+$/;
/** 描述中的 HTML / 脚本片段 */
const HTML_SCRIPT = /<\s*\/?\s*(script|iframe|svg|img|a|style)\b|javascript:/i;

/** 明显不是真实地名的占位/乱敲文本（整串匹配，避免误伤「无锡」「无为」等） */
const PLACEHOLDER_LOCATIONS = new Set([
  '测试',
  '测试地点',
  '随便',
  '随便填',
  '不存在',
  '不知道',
  '待定',
  '暂无',
  '无',
  'xxx',
  'xxxx',
  'asdf',
  'asdfgh',
  'qwer',
  'qwerty',
  'zxcv',
  'abc',
  'abcd',
  '1234',
  '12345',
  '哈哈',
  '哈哈哈',
]);

const CATEGORY_SET = new Set<string>(UPLOAD_CATEGORIES);

/** 文件本身校验：类型与大小 */
export function validateUploadFile(file: File, mode: UploadMediaType): string {
  const allowed: readonly string[] =
    mode === 'image' ? IMAGE_MIME_TYPES : VIDEO_MIME_TYPES;
  if (!allowed.includes(file.type)) {
    return mode === 'image'
      ? '仅支持 JPG / PNG / WEBP 图片'
      : '仅支持 MP4 / WEBM 视频';
  }
  if (file.size > MAX_FILE_SIZE) {
    return `「${file.name}」超过 50MB，请选择更小的文件`;
  }
  return '';
}

/** 单字段校验（供失焦即时反馈与提交整体校验复用） */
export function validateUploadField(
  key: UploadFieldKey,
  form: UploadFormState,
  knownLocations: readonly string[] = [],
): { error: string; warning: string } {
  switch (key) {
    case 'title': {
      const title = form.title.trim();
      if (!title) return { error: '请填写作品标题', warning: '' };
      if (title.length < UPLOAD_LIMITS.titleMin) {
        return { error: '标题至少 2 个字', warning: '' };
      }
      if (title.length > UPLOAD_LIMITS.titleMax) {
        return { error: '标题不能超过 40 个字', warning: '' };
      }
      if (FORBIDDEN_TEXT.test(title) || hasControlChar(title)) {
        return {
          error: '标题不能包含 \\ / : * ? " < > | 等特殊字符',
          warning: '',
        };
      }
      if (ONLY_PUNCTUATION.test(title)) {
        return { error: '标题不能只由标点或符号组成', warning: '' };
      }
      if (SPAM_REPEAT.test(title)) {
        return { error: '标题含过多重复字符，请填写有意义的名称', warning: '' };
      }
      return { error: '', warning: '' };
    }

    case 'category': {
      if (!form.category) {
        return { error: '请选择作品分类', warning: '' };
      }
      if (!CATEGORY_SET.has(form.category)) {
        return { error: '分类不在可选范围内，请重新选择', warning: '' };
      }
      return { error: '', warning: '' };
    }

    case 'location': {
      const location = form.location.trim();
      if (!location) return { error: '请填写拍摄地点', warning: '' };
      if (location.length < UPLOAD_LIMITS.locationMin) {
        return { error: '拍摄地点至少 2 个字', warning: '' };
      }
      if (location.length > UPLOAD_LIMITS.locationMax) {
        return { error: '拍摄地点不能超过 40 个字', warning: '' };
      }
      if (!LOCATION_ALLOWED.test(location)) {
        return {
          error: '地点含不合法字符，仅支持中英文、数字、空格与 · - / 、 , ( )',
          warning: '',
        };
      }
      if (/^\d+$/.test(location)) {
        return { error: '请填写真实地名，不能只填数字', warning: '' };
      }
      if (ONLY_PUNCTUATION.test(location) || SPAM_REPEAT.test(location)) {
        return { error: '请填写真实有效的地名', warning: '' };
      }
      if (
        PLACEHOLDER_LOCATIONS.has(location.toLowerCase()) ||
        /^test\s*\d*$/i.test(location)
      ) {
        return {
          error: '该地点看起来不是真实地名，请填写实际拍摄位置',
          warning: '',
        };
      }

      // 地名库软提醒：不阻断发布，但提醒用户复核小众/自造地名
      const known = knownLocations.map((item) => item.trim()).filter(Boolean);
      if (known.length > 0) {
        const lower = location.toLowerCase();
        const matched = known.some((item) => {
          const candidate = item.toLowerCase();
          // 精确匹配，或地名库条目与输入互相包含（如「冰岛」与「冰岛·维克黑沙滩」）
          return (
            candidate === lower ||
            candidate.includes(lower) ||
            lower.includes(candidate)
          );
        });
        if (!matched) {
          return {
            error: '',
            warning:
              '未在常用地名库中匹配到该地点，请确认真实存在；小众地点可直接发布',
          };
        }
      }
      return { error: '', warning: '' };
    }

    case 'tags': {
      if (form.tags.length === 0) {
        return { error: '请至少添加 1 个标签', warning: '' };
      }
      if (form.tags.length > UPLOAD_LIMITS.tagCountMax) {
        return { error: '最多添加 5 个标签', warning: '' };
      }
      const seen = new Set<string>();
      for (const tag of form.tags) {
        const clean = tag.trim();
        if (!clean || clean.length > UPLOAD_LIMITS.tagMax) {
          return { error: '每个标签需为 1-12 个字', warning: '' };
        }
        if (
          FORBIDDEN_TEXT.test(clean) ||
          hasControlChar(clean) ||
          ONLY_PUNCTUATION.test(clean)
        ) {
          return { error: `标签「${clean}」含不合法字符`, warning: '' };
        }
        const lower = clean.toLowerCase();
        if (seen.has(lower)) {
          return { error: `标签「${clean}」重复了`, warning: '' };
        }
        seen.add(lower);
      }
      return { error: '', warning: '' };
    }

    case 'description': {
      const description = form.description.trim();
      if (description.length > UPLOAD_LIMITS.descriptionMax) {
        return { error: '作品描述不能超过 200 个字', warning: '' };
      }
      if (HTML_SCRIPT.test(description)) {
        return { error: '描述中不支持 HTML 标签或脚本内容', warning: '' };
      }
      if (hasControlChar(description, true)) {
        return { error: '描述中包含不可见的控制字符', warning: '' };
      }
      return { error: '', warning: '' };
    }

    case 'capturedAt': {
      const value = form.capturedAt.trim();
      if (!value) return { error: '', warning: '' };
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      if (!match) {
        return { error: '日期格式应为 YYYY-MM-DD', warning: '' };
      }
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const maxDay = new Date(year, month, 0).getDate();
      if (month < 1 || month > 12 || day < 1 || day > maxDay) {
        return { error: '日期不存在，请检查月份与天数', warning: '' };
      }
      if (year < UPLOAD_LIMITS.minYear) {
        return {
          error: `拍摄日期不能早于 ${UPLOAD_LIMITS.minYear} 年`,
          warning: '',
        };
      }
      if (value > todayInputValue()) {
        return { error: '拍摄日期不能晚于今天', warning: '' };
      }
      return { error: '', warning: '' };
    }

    case 'camera': {
      const camera = form.camera.trim();
      if (!camera) return { error: '', warning: '' };
      if (camera.length > UPLOAD_LIMITS.cameraMax) {
        return { error: '器材信息不能超过 40 个字', warning: '' };
      }
      if (!CAMERA_ALLOWED.test(camera)) {
        return {
          error: '器材含不合法字符，仅支持中英文、数字与常见型号符号',
          warning: '',
        };
      }
      if (ONLY_PUNCTUATION.test(camera)) {
        return { error: '请填写有效的器材名称或型号', warning: '' };
      }
      return { error: '', warning: '' };
    }

    case 'original': {
      if (!form.originalConfirmed) {
        return { error: '发布前请勾选原创声明', warning: '' };
      }
      return { error: '', warning: '' };
    }
  }
}

/** 整体校验：返回全部字段的错误、提醒与第一个出错字段 */
export function validateUploadForm(
  form: UploadFormState,
  knownLocations: readonly string[] = [],
): UploadValidationResult {
  const keys: UploadFieldKey[] = [
    'title',
    'category',
    'location',
    'tags',
    'description',
    'capturedAt',
    'camera',
    'original',
  ];
  const errors: Partial<Record<UploadFieldKey, string>> = {};
  const warnings: Partial<Record<UploadFieldKey, string>> = {};
  let firstErrorKey: UploadFieldKey | '' = '';

  for (const key of keys) {
    const { error, warning } = validateUploadField(key, form, knownLocations);
    if (error) {
      errors[key] = error;
      if (!firstErrorKey) firstErrorKey = key;
    }
    if (warning) warnings[key] = warning;
  }

  return { errors, warnings, firstErrorKey };
}
