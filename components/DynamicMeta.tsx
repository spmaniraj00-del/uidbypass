'use client';

import { useEffect, useCallback } from 'react';

export default function DynamicMeta() {
  const applySettings = useCallback(() => {
    // Apply cached values instantly
    const cachedTitle = localStorage.getItem('site_title');
    const cachedFavicon = localStorage.getItem('site_favicon');
    if (cachedTitle) document.title = cachedTitle;
    if (cachedFavicon) setFavicon(cachedFavicon);

    // Then refresh from API in background
    fetch('/api/admin/site-settings')
      .then(r => r.json())
      .then(data => {
        if (!data.success || !data.data) return;
        const { site_title, site_favicon } = data.data;

        if (site_title) {
          document.title = site_title;
          localStorage.setItem('site_title', site_title);
        }
        if (site_favicon) {
          setFavicon(site_favicon);
          localStorage.setItem('site_favicon', site_favicon);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    applySettings();
    window.addEventListener('siteSettingsUpdated', applySettings);
    return () => window.removeEventListener('siteSettingsUpdated', applySettings);
  }, [applySettings]);

  return null;
}

function setFavicon(href: string) {
  let link = document.querySelector("link[rel='icon']") as HTMLLinkElement;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = href;
}
