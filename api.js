export async function api(method, url, body, headers = {}) {
  const form = body instanceof FormData;
  const r = await fetch('/api' + url, { method, credentials: 'same-origin', headers: { ...(body && !form ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: form ? body : body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Request failed');
  return d;
}
export const newKey = () => crypto.randomUUID();                       // Idempotency-Key for money operations
export const money = n => 'Rs ' + Number(n || 0).toLocaleString();
export const when = d => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
