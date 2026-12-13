async function request(path, options) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
}

export const getNotes = () => request('/api/notes');
export const createNote = (note) =>
  request('/api/notes', { method: 'POST', body: JSON.stringify(note) });
export const updateNote = (id, changes) =>
  request(`/api/notes/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
export const deleteNote = (id) => request(`/api/notes/${id}`, { method: 'DELETE' });
