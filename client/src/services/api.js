
import axios from 'axios';

// Resolve API base URL with fallback to the live Render backend in production
const rawApiUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? 'https://whatsapp-ecommerce-backend-y08o.onrender.com' : '');
const cleanBaseUrl = rawApiUrl ? rawApiUrl.replace(/\/+$/, '') : '';
const apiBaseURL = cleanBaseUrl ? `${cleanBaseUrl}/api` : '/api';

const api = axios.create({
  baseURL: apiBaseURL,
  timeout: 30000, // 30s to comfortably tolerate Render free-tier wake-up cold starts
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    if (
      config.url?.startsWith('/admin') ||
      config.url?.startsWith('/upload')
    ) {
      const adminToken = localStorage.getItem('admin_token');

      if (adminToken && adminToken !== 'null' && adminToken !== 'undefined') {
        config.headers.Authorization = `Bearer ${adminToken}`;
      }
    } else {
      const customerToken = localStorage.getItem('customer_token');

      if (customerToken) {
        config.headers.Authorization = `Bearer ${customerToken}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error) || error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
      return Promise.reject(error);
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    return Promise.reject(new Error(message));
  }
);

// ============================================================================
// Lightweight Request Deduplication & Safe TTL Response Cache
// ============================================================================
const responseCache = new Map(); // key -> { data, expiresAt }
const inFlightGets = new Map();  // key -> Promise

function getCacheTtlMs(url) {
  if (!url || typeof url !== 'string') return 0;
  // Never cache sensitive, auth, admin, order, or live endpoints
  if (
    url.startsWith('/admin') ||
    url.startsWith('/auth') ||
    url.startsWith('/enquiries') ||
    url.startsWith('/invoices') ||
    url.startsWith('/stock-notifications') ||
    url.startsWith('/feedbacks') ||
    url.includes('include_inactive=true')
  ) {
    return 0;
  }

  if (url === '/categories' || url.startsWith('/categories?')) return 60000;
  if (url === '/banners' || url.startsWith('/banners?')) return 60000;
  if (url === '/settings' || url.startsWith('/settings?')) return 60000;
  if (url.startsWith('/products') && !url.startsWith('/products/suggestions')) return 15000;

  return 0;
}

export function invalidateApiCache(prefix = '') {
  if (!prefix) {
    responseCache.clear();
    return;
  }
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) {
      responseCache.delete(key);
    }
  }
}

const originalGet = api.get.bind(api);
const originalPost = api.post.bind(api);
const originalPut = api.put.bind(api);
const originalDelete = api.delete.bind(api);

api.get = (url, config = {}) => {
  const { skipCache = false, params, signal } = config || {};
  const querySuffix = params ? `?${new URLSearchParams(params).toString()}` : '';
  const cacheKey = `${url}${querySuffix}`;
  const ttl = skipCache ? 0 : getCacheTtlMs(cacheKey);

  if (ttl > 0) {
    const cached = responseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return Promise.resolve(cached.data);
    }
    if (cached) {
      responseCache.delete(cacheKey);
    }
  }

  // Deduplicate identical concurrent GETs (when no per-caller AbortSignal is attached)
  if (!signal && inFlightGets.has(cacheKey)) {
    return inFlightGets.get(cacheKey);
  }

  const reqPromise = originalGet(url, config)
    .then((res) => {
      if (ttl > 0) {
        responseCache.set(cacheKey, { data: res, expiresAt: Date.now() + ttl });
      }
      return res;
    })
    .finally(() => {
      if (!signal) {
        inFlightGets.delete(cacheKey);
      }
    });

  if (!signal) {
    inFlightGets.set(cacheKey, reqPromise);
  }

  return reqPromise;
};

function invalidateOnMutation(url = '') {
  if (url.includes('/products') || url.includes('/stock') || url.includes('/enquiries')) {
    invalidateApiCache('/products');
  }
  if (url.includes('/categories')) {
    invalidateApiCache('/categories');
    invalidateApiCache('/products');
  }
  if (url.includes('/banners')) {
    invalidateApiCache('/banners');
  }
  if (url.includes('/settings')) {
    invalidateApiCache('/settings');
  }
}

api.post = (url, data, config) =>
  originalPost(url, data, config).then((res) => {
    invalidateOnMutation(url);
    return res;
  });

api.put = (url, data, config) =>
  originalPut(url, data, config).then((res) => {
    invalidateOnMutation(url);
    return res;
  });

api.delete = (url, config) =>
  originalDelete(url, config).then((res) => {
    invalidateOnMutation(url);
    return res;
  });

export default api;
