import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

declare global {
  interface Window { dataLayer?: Record<string, unknown>[] }
}

const publicPaths = new Set([
  '/', '/map', '/auth', '/cart', '/orders', '/favorites', '/profile',
  '/business', '/business/orders', '/business/analytics', '/business/profile',
]);

function analyticsPath(pathname: string) {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (publicPaths.has(path)) return path;
  if (/^\/offers\/[^/]+$/.test(path)) return '/offers/:id';
  if (/^\/orders\/[^/]+$/.test(path)) return '/orders/:id';
  return '/404';
}

export function useTrackPage() {
  const { pathname } = useLocation();
  const previous = useRef<{ pathname: string; location: string } | null>(null);

  useEffect(() => {
    if (previous.current?.pathname === pathname) return;

    const path = analyticsPath(pathname);
    const location = window.location.origin + path;
    const referrer = previous.current?.location
      ?? (document.referrer ? new URL(document.referrer).origin : '');
    (window.dataLayer ??= []).push({
      event: 'foodshare_page_view',
      page_path: path,
      page_location: location,
      page_referrer: referrer,
    });
    previous.current = { pathname, location };
  }, [pathname]);
}
