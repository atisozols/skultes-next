// Small fetch wrapper for the Komandas release endpoints: adds the Clerk token,
// parses JSON and throws an Error carrying the server's Latvian message.
const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export async function apiFetch(getToken, path, { method = 'GET', body } = {}) {
  const token = getToken ? await getToken() : null;
  const res = await fetch(`${SERVER_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const err = new Error(data?.message || 'Kaut kas nogāja greizi. Mēģini vēlreiz.');
    err.status = res.status;
    throw err;
  }
  return data;
}
