// Loads a project and saves its edits.
import { apiUrl } from '@core/http/apiUrl.js';
import { endpoints } from '@core/http/endpoints.js';
import { httpClient } from '@core/http/httpClient.js';

const ifMatch = (revision) => `"${revision}"`;

export const saveEdits = (projectId, revision, edits) =>
  httpClient.put(endpoints.projectEdits(projectId), edits, { headers: { 'If-Match': ifMatch(revision) } });

export function saveEditsOnExit(projectId, revision, edits) {
  try {
    fetch(apiUrl(endpoints.projectEdits(projectId)), {
      method: 'PUT',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', 'If-Match': ifMatch(revision) },
      body: JSON.stringify(edits),
    }).catch(() => {});
  } catch {
  }
}

export const loadProject = (projectId) => httpClient.get(endpoints.project(projectId));
