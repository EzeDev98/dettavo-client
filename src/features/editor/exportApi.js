// Requests for starting, cancelling, listing, revealing and downloading exports.
import { apiUrl } from '@core/http/apiUrl.js';
import { endpoints } from '@core/http/endpoints.js';
import { httpClient } from '@core/http/httpClient.js';

const STORAGE_KEY = 'dettavo.export';

export const startExport = (projectId, format) =>
  httpClient.post(endpoints.projectExport(projectId), { format, quality: 'STANDARD' });

export const cancelJob = (jobId) => httpClient.post(endpoints.jobCancel(jobId));

export const listExports = (projectId) => httpClient.get(endpoints.projectExports(projectId));

export const revealExport = (projectId, file) => httpClient.post(endpoints.exportReveal(projectId, file));

export function downloadExport(projectId, file) {
  const link = document.createElement('a');
  link.href = apiUrl(endpoints.exportFile(projectId, file));
  link.download = file;
  document.body.append(link);
  link.click();
  link.remove();
}

export function loadExportFormat() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}').format ?? 'MP4';
  } catch {
    return 'MP4';
  }
}

export function saveExportFormat(format) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ format }));
  } catch {
  }
}
