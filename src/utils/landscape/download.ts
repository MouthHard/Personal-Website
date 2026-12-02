import { showMessage } from './message';

/** 文件名里去掉系统不允许的字符，避免下载被浏览器静默拒绝 */
function sanitizeFilename(filename: string): string {
  return filename.replace(/[\\/:*?"<>|]/g, '-').trim() || 'landscape';
}

/**
 * 触发浏览器下载。
 *
 * 先 fetch 成 blob 再落盘，这样文件名可控、也不会跳走页面。
 * OSS 若没开 CORS，fetch 会直接失败——此时退化成新窗口打开原图，
 * 至少用户还能右键另存，不会出现「点了没反应」的死按钮。
 */
export async function downloadMedia(
  url: string,
  filename: string,
): Promise<void> {
  if (!url) {
    showMessage.download.error();
    return;
  }

  const safeName = sanitizeFilename(filename);

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
    showMessage.download.success(safeName);
  } catch (error) {
    // 图片在 OSS 上，没配 CORS 时 fetch 一定失败；
    // 退化成新窗口打开原图，并明确告诉用户怎么保存，不留死按钮。
    console.warn('[download] 直接下载失败，改为新窗口打开：', error);
    window.open(url, '_blank', 'noopener');
    showMessage.info('已在新窗口打开原图，右键另存即可');
  }
}
