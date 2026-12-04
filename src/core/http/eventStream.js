// Opens a server-sent event stream.
import { apiUrl } from '@core/http/apiUrl.js';

export function openEventStream(path) {
  return new EventSource(apiUrl(path));
}
