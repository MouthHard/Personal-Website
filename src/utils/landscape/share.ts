/**
 * 生成作品深链。
 *
 * 站点用的是 hash 路由，查询串在 hash 内部（#/landscape/category?dimension=…），
 * 不能直接用 URL.searchParams 改，只能拆开 hash 重拼。
 * 保留当前分类上下文，只追加 item，分享出去能直接定位到同一件作品。
 */
export function buildItemShareUrl(itemId: number | string): string {
  if (typeof window === 'undefined') return '';

  const url = new URL(window.location.href);
  const [path, search = ''] = url.hash.split('?');
  const params = new URLSearchParams(search);
  params.set('item', String(itemId));
  url.hash = `${path}?${params.toString()}`;
  return url.href;
}
