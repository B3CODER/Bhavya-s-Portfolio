// The custom trailing cursor dot was removed on request: the normal mouse arrow is used everywhere.
// initCursor() still returns an element so callers that toggle classes on it keep working.
export function initCursor() {
  return document.createElement('div');
}
