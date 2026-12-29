const projectId = '38c3ccb5-f038-41b6-b81f-021ebe70c585';
const publicHosts = new Set(['polidoro.lovable.app', 'bigcityplumbing.com', 'www.bigcityplumbing.com']);
const previewLabel = new RegExp(`^(?:id-preview|preview)(?:-[a-z0-9]+)?--${projectId}$`);
const liveLabel = new RegExp(`^live--${projectId}(?:-thr[_-][a-z0-9]+)?$`);

// Origin validation controls return links, not access: private tokens/admin auth still apply.
export function allowedOrigin(origin: string) {
  let url: URL;
  try { url = new URL(origin); } catch { throw new Error('Invalid return address'); }
  if (url.origin !== origin) throw new Error('Invalid return address');
  if (origin === 'http://localhost:8080') return origin;
  if (url.protocol !== 'https:' || url.port) throw new Error('Invalid return address');
  const host = url.hostname;
  if (publicHosts.has(host)) return origin;
  const labels = host.split('.');
  const suffix = labels.slice(-2).join('.');
  const first = labels[0];
  if (['lovable.app', 'gpt-eng.com', 'gptengineer.run'].includes(suffix)) {
    if ((labels.length === 3 || labels.length === 4) && previewLabel.test(first)) return origin;
    if (labels.length === 3 && first === `project--${projectId}-dev`) return origin;
    if (labels.length === 4 && liveLabel.test(first)) return origin;
  }
  if (['lovableproject.com', 'lovableproject-dev.com'].includes(suffix) && labels.length === 3 &&
      (first === projectId || previewLabel.test(first) || first === `project--${projectId}-dev`)) return origin;
  throw new Error('Invalid return address');
}