async function request(path, options) {
  const token = sessionStorage.getItem('quicknotes-token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(path, {
    ...options,
    headers: { ...headers, ...options?.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
}

export const signUp = (details) =>
  request('/api/auth/signup', { method: 'POST', body: JSON.stringify(details) });
export const signIn = (credentials) =>
  request('/api/auth/signin', { method: 'POST', body: JSON.stringify(credentials) });
export const getNotes = () => request('/api/notes');
export const createNote = (note) =>
  request('/api/notes', { method: 'POST', body: JSON.stringify(note) });
export const updateNote = (id, changes) =>
  request(`/api/notes/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
export const deleteNote = (id) => request(`/api/notes/${id}`, { method: 'DELETE' });
