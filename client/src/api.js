const BASE = '/api/tasks';

async function request(url, options = {}) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.errors ? data.errors.join(', ') : data.message;
    throw new Error(detail || 'Something went wrong');
  }
  return data;
}

export const getTasks = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return request(`${BASE}${qs ? `?${qs}` : ''}`);
};
export const getStats = () => request(`${BASE}/stats`);
export const createTask = (body) => request(BASE, { method: 'POST', body: JSON.stringify(body) });
export const updateTask = (id, body) => request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteTask = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
