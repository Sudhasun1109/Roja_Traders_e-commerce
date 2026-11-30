/**
 * Automatically converts Google Drive share links into direct embeddable image URLs
 * Supported formats:
 * - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 * - https://drive.google.com/file/d/FILE_ID/view
 * - https://drive.google.com/file/d/FILE_ID
 * - https://drive.google.com/open?id=FILE_ID
 * - https://drive.google.com/uc?id=FILE_ID
 */
export function convertGoogleDriveUrl(url) {
  if (!url || typeof url !== 'string') return url;
  const trimmed = url.trim();

  // Pattern 1: drive.google.com/file/d/{FILE_ID}/...
  const fileDMatch = trimmed.match(/(?:drive|docs)\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (fileDMatch && fileDMatch[1]) {
    const fileId = fileDMatch[1];
    return `https://lh3.googleusercontent.com/d/${fileId}`;
  }

  // Pattern 2: drive.google.com/...[?&]id={FILE_ID}
  const idMatch = trimmed.match(/(?:drive|docs)\.google\.com\/.*[?&]id=([a-zA-Z0-9_-]+)/i);
  if (idMatch && idMatch[1]) {
    const fileId = idMatch[1];
    return `https://lh3.googleusercontent.com/d/${fileId}`;
  }

  return trimmed;
}

// High-res SVG Data URL that works 100% offline and never fails
export const DEFAULT_PRODUCT_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="%23f1f5f9"/><g fill="%23059669" opacity="0.85"><path d="M200 110c-25 0-45 20-45 45v15h90v-15c0-25-20-45-45-45zm-65 60h130l15 130H120l15-130z"/></g><text x="200" y="340" font-family="system-ui,-apple-system,sans-serif" font-size="16" font-weight="bold" fill="%23065f46" text-anchor="middle">Roja Traders</text></svg>';

/**
 * Resolves any image URL (remote HTTPS, Google Drive, Data URLs, or backend relative /uploads/ path)
 */
export function getImageUrl(url, fallback = DEFAULT_PRODUCT_IMAGE) {
  if (!url) return fallback;
  
  // Support passing object e.g. { image_url: '...' }
  let target = typeof url === 'object' && url.image_url ? url.image_url : url;
  if (typeof target !== 'string' || !target.trim()) return fallback;
  const trimmed = target.trim();

  // Instant Data URLs & Blob URLs (100% persistent client-side canvas uploads)
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  // Remote Web URLs & Google Drive Share links
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return convertGoogleDriveUrl(trimmed);
  }

  // Relative uploaded images (e.g. /uploads/image.webp or uploads/image.webp)
  if (trimmed.startsWith('/uploads') || trimmed.startsWith('uploads/')) {
    const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    
    // Resolve dynamic host in local network/development or Render production
    const isProd = import.meta.env.PROD;
    const defaultDevHost = typeof window !== 'undefined' && window.location?.hostname && window.location.hostname !== 'localhost'
      ? `http://${window.location.hostname}:5000`
      : 'http://localhost:5000';
    
    const backendBase =
      import.meta.env.VITE_API_URL ||
      (isProd ? 'https://whatsapp-ecommerce-backend-y08o.onrender.com' : defaultDevHost);
    const cleanBase = backendBase ? backendBase.replace(/\/+$/, '') : '';
    return cleanBase ? `${cleanBase}${normalized}` : normalized;
  }

  return trimmed;
}
