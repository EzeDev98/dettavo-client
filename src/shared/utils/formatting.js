// Display formats shared by every screen.
export function formatDuration(milliseconds) {
  const totalSeconds = Math.max(0, Math.round((milliseconds ?? 0) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const two = (value) => String(value).padStart(2, '0');
  return hours > 0 ? `${hours}:${two(minutes)}:${two(seconds)}` : `${two(minutes)}:${two(seconds)}`;
}

export function formatClipCount(count) {
  return `${count} clip${count === 1 ? '' : 's'}`;
}

export function formatClock(milliseconds) {
  const seconds = Math.max(0, Math.floor((milliseconds ?? 0) / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function formatTimecode(milliseconds) {
  const tenths = Math.max(0, Math.floor((milliseconds ?? 0) / 100));
  const minutes = Math.floor(tenths / 600);
  const secondTenths = tenths % 600;
  return `${String(minutes).padStart(2, '0')}:${String(Math.floor(secondTenths / 10)).padStart(2, '0')}.${secondTenths % 10}`;
}

export function formatTimeLeft(seconds) {
  if (seconds < 60) return 'Less than a minute left';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `About ${minutes} min left`;
  return `About ${Math.floor(minutes / 60)} h ${minutes % 60} min left`;
}

export function formatUpdated(isoTime, now = new Date()) {
  const date = new Date(isoTime);
  const startOfDay = (value) => new Date(value.getFullYear(), value.getMonth(), value.getDate());
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return date.toLocaleDateString('en-GB', { weekday: 'long' });
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) });
}

export function formatGigabytes(bytes) {
  return (bytes / 1024 ** 3).toFixed(1);
}

export function withoutExtension(fileName) {
  const dot = fileName.lastIndexOf('.');
  return dot > 0 ? fileName.slice(0, dot) : fileName;
}
