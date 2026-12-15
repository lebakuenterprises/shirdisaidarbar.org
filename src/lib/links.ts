// Links not supplied yet are written "TODO:<what is missing>" in src/data. They render as "#" with a dev-only
// badge, and a production build refuses to run while any remain.
export const PLACEHOLDER = 'TODO:';

export const isPlaceholder = (v: unknown): v is string => typeof v === 'string' && v.startsWith(PLACEHOLDER);

export const href = (v: string): string => (isPlaceholder(v) ? '#' : v);

/** Other websites and files (a PDF, an image) open in a new tab. The site's own pages, places on a page (#..., /#...),
 * and sms:, mailto: or tel: stay in the same tab (Venkat, 12 Dec 2026, when the site grew past one page). */
export const opensNewTab = (v: string): boolean => {
  if (/^(#|sms:|mailto:|tel:)/.test(v)) return false;
  const own = v.match(/^\/(?!\/)([^?#]*)/);
  return own ? /\.[a-z0-9]+$/i.test(own[1]!) : true;
};

export function collectPlaceholders(data: unknown, path = ''): { path: string; label: string }[] {
  if (isPlaceholder(data)) return [{ path, label: data.slice(PLACEHOLDER.length).trim() }];
  if (Array.isArray(data)) return data.flatMap((v, i) => collectPlaceholders(v, `${path}[${i}]`));
  if (data && typeof data === 'object') {
    return Object.entries(data).flatMap(([k, v]) => collectPlaceholders(v, path ? `${path}.${k}` : k));
  }
  return [];
}
