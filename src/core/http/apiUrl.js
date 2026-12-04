// Builds a full server URL for event streams, uploads, images and video.
import { env } from '@core/config/env.js';

export function apiUrl(path) {
  return env.apiBaseUrl + (path.startsWith('/') ? path : `/${path}`);
}
