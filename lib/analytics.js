export function trackEvent(name, params = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;

  window.gtag('event', name, {
    ...params,
    page_path: window.location.pathname,
    page_title: document.title,
  });
}

export function trackPageView(url = window.location.href) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;

  window.gtag('event', 'page_view', {
    page_location: url,
    page_path: window.location.pathname,
    page_title: document.title,
  });
}
