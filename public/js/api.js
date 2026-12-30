/**
 * Thin API client communicating with the Express backend.
 */

async function requestJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { Accept: 'application/json', ...(options.headers || {}) },
    ...options
  });

  const payload = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(payload.error || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }

  return payload;
}

export async function fetchHealth() {
  return requestJson('/api/health');
}

export async function fetchDossier() {
  const payload = await requestJson('/api/dossier');
  return payload.data;
}

export async function submitContact(data) {
  return requestJson('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}
