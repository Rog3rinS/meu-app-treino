export const WEBSITE_BASE_URL = (
  process.env.EXPO_PUBLIC_WEBSITE_URL || 'https://neverdrop.vercel.app'
).replace(/\/$/, '');

export function websiteUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${WEBSITE_BASE_URL}${normalized}`;
}
