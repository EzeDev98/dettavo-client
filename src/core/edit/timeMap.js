// Converts between clip time, timeline time and edited time.
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function timelineToClip(spans, timelineMs) {
  if (!spans.length) return null;
  const time = clamp(timelineMs, 0, spans[spans.length - 1].timelineEndMs);
  const span = spans.find((candidate) => time < candidate.timelineEndMs) ?? spans[spans.length - 1];
  return { clipId: span.clipId, clipMs: time - span.timelineStartMs };
}

export function clipToTimeline(spans, clipId, clipMs) {
  const span = spans.find((candidate) => candidate.clipId === clipId);
  return span ? span.timelineStartMs + clamp(clipMs, 0, span.durationMs) : null;
}

export function timelineToEdited(plan, timelineMs) {
  const time = clamp(timelineMs, 0, plan.timelineMs);
  let cutBefore = 0;
  for (const cut of plan.cuts) {
    if (cut.timelineStartMs >= time) break;
    cutBefore += Math.min(time, cut.timelineEndMs) - cut.timelineStartMs;
  }
  return time - cutBefore;
}

export function clipToEdited(plan, spans, clipId, clipMs) {
  const timelineMs = clipToTimeline(spans, clipId, clipMs);
  return timelineMs === null ? null : timelineToEdited(plan, timelineMs);
}

export function tokenIndexAt(tokens, timelineMs) {
  let low = 0;
  let high = tokens.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const token = tokens[middle];
    if (timelineMs < token.timelineStartMs) high = middle - 1;
    else if (timelineMs >= token.timelineEndMs) low = middle + 1;
    else return middle;
  }
  return -1;
}

export function timelineAxis(plan, skipCuts) {
  if (!skipCuts) {
    return { edited: false, totalMs: plan.timelineMs, toAxis: (timelineMs) => timelineMs, fromAxis: (axisMs) => axisMs };
  }
  return {
    edited: true,
    totalMs: plan.editedMs,
    toAxis: (timelineMs) => timelineToEdited(plan, timelineMs),
    fromAxis: (axisMs) => editedToTimeline(plan, axisMs)?.timelineMs ?? 0,
  };
}

export function editedToTimeline(plan, editedMs) {
  const segments = plan.keepSegments;
  if (!segments.length) return null;
  const time = clamp(editedMs, 0, plan.editedMs);
  const segment = segments.find((candidate) => time < candidate.editedStartMs + (candidate.endMs - candidate.startMs))
    ?? segments[segments.length - 1];
  const clipMs = segment.startMs + (time - segment.editedStartMs);
  return { clipId: segment.clipId, clipMs, timelineMs: segment.timelineStartMs + (clipMs - segment.startMs) };
}
