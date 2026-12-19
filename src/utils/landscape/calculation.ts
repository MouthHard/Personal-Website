import { parseCount } from './format';

export function getDifficultyLabel(difficulty?: string): string {
  const labels: Record<string, string> = {
    beginner: '入门',
    intermediate: '进阶',
    advanced: '专家',
  };
  return labels[difficulty || 'intermediate'] || '进阶';
}

/**
 * 摄影师浏览量 = 其全部作品（worksPreview）浏览量之和。
 * 与主流平台口径一致：浏览是作品级指标，个人主页浏览为作品聚合。
 */
export function sumWorkViews(
  works?: Array<{ views?: number | string }>,
): number {
  if (!Array.isArray(works)) return 0;
  return works.reduce((sum, work) => {
    if (work.views == null) return sum;
    return (
      sum +
      (typeof work.views === 'string'
        ? parseCount(work.views)
        : Number(work.views) || 0)
    );
  }, 0);
}
