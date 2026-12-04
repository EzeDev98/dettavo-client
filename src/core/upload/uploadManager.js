// Queues file uploads, reports their progress and lets a stopped upload be retried.
import { useSyncExternalStore } from 'react';
import { apiUrl } from '@core/http/apiUrl.js';
import { endpoints } from '@core/http/endpoints.js';

const NOTIFY_INTERVAL = 100;
const STOPPED_MESSAGE = 'Upload stopped';

let uploads = [];
let running = null;
const listeners = new Set();
let notifyTimer = null;

const keyOf = (projectId, clipId) => `${projectId}/${clipId}`;

function emitNow() {
  clearTimeout(notifyTimer);
  notifyTimer = null;
  uploads = [...uploads];
  listeners.forEach((listener) => listener());
}

function emitSoon() {
  if (!notifyTimer) notifyTimer = setTimeout(emitNow, NOTIFY_INTERVAL);
}

function update(key, changes, now = true) {
  const upload = uploads.find((entry) => entry.key === key);
  if (!upload) return;
  Object.assign(upload, changes);
  if (now) emitNow();
  else emitSoon();
}

function errorMessage(xhr) {
  try {
    const body = JSON.parse(xhr.responseText);
    if (body?.detail) return body.detail;
  } catch {
  }
  return `The upload was refused (${xhr.status})`;
}

function startNext() {
  if (running) return;
  const next = uploads.find((entry) => entry.status === 'waiting');
  if (!next) return;

  const xhr = new XMLHttpRequest();
  running = { key: next.key, xhr };
  xhr.open('PUT', apiUrl(endpoints.clipSource(next.projectId, next.clipId)));
  xhr.setRequestHeader('X-File-Name', encodeURIComponent(next.file.name));

  xhr.upload.onprogress = (event) => update(next.key, { loaded: event.loaded }, false);
  const finish = (changes) => {
    running = null;
    update(next.key, changes);
    startNext();
  };
  xhr.onload = () => {
    if (xhr.status >= 200 && xhr.status < 300) finish({ status: 'done', loaded: next.total });
    else finish({ status: 'failed', error: errorMessage(xhr) });
  };
  xhr.onerror = () => finish({ status: 'stopped', error: STOPPED_MESSAGE });
  xhr.onabort = () => finish({ status: 'stopped', error: STOPPED_MESSAGE });

  update(next.key, { status: 'uploading', loaded: 0, error: null });
  xhr.send(next.file);
}

export function enqueueUploads(projectId, items) {
  items.forEach(({ clipId, file }) => {
    const key = keyOf(projectId, clipId);
    uploads = uploads.filter((entry) => entry.key !== key);
    uploads.push({ key, projectId, clipId, file, status: 'waiting', loaded: 0, total: file.size, error: null });
  });
  emitNow();
  startNext();
}

export function retryUpload(projectId, clipId) {
  const key = keyOf(projectId, clipId);
  const upload = uploads.find((entry) => entry.key === key);
  if (!upload || (upload.status !== 'stopped' && upload.status !== 'failed')) return false;
  update(key, { status: 'waiting', loaded: 0, error: null });
  startNext();
  return true;
}

export function forgetUpload(projectId, clipId) {
  const key = keyOf(projectId, clipId);
  if (running?.key === key) running.xhr.abort();
  uploads = uploads.filter((entry) => entry.key !== key);
  emitNow();
}

export function forgetProjectUploads(projectId) {
  if (running && uploads.some((entry) => entry.key === running.key && entry.projectId === projectId)) running.xhr.abort();
  uploads = uploads.filter((entry) => entry.projectId !== projectId);
  emitNow();
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const snapshot = () => uploads;

export function useUploads(projectId) {
  const all = useSyncExternalStore(subscribe, snapshot);
  return Object.fromEntries(all.filter((entry) => entry.projectId === projectId).map((entry) => [entry.clipId, entry]));
}

window.addEventListener('beforeunload', (event) => {
  if (uploads.some((entry) => entry.status === 'waiting' || entry.status === 'uploading')) {
    event.preventDefault();
  }
});
