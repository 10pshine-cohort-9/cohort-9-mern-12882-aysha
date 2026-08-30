import axiosInstance from './axiosInstance';

export const getNotes = (params = {}) => axiosInstance.get('/notes', { params });

export const getNoteById = (id) => axiosInstance.get(`/notes/${id}`);

export const createNote = (data) => axiosInstance.post('/notes', data);

export const updateNote = (id, data) => axiosInstance.put(`/notes/${id}`, data);

export const saveDraft = (id, content) => axiosInstance.patch(`/notes/${id}/draft`, { content });

export const deleteNote = (id) => axiosInstance.delete(`/notes/${id}`);

// Share
export const createShareLink = (id, payload) =>
  axiosInstance.post(`/notes/${id}/share`, payload);

export const revokeShareLink = (id) => axiosInstance.delete(`/notes/${id}/share`);

// Trash
export const getTrash = () => axiosInstance.get('/trash');

export const restoreNote = (id) => axiosInstance.patch(`/trash/${id}/restore`);

export const permanentlyDeleteNote = (id) => axiosInstance.delete(`/trash/${id}`);

// Public share view (no auth) - separate base call since token isn't required
export const getSharedNote = (token) => axiosInstance.get(`/share/${token}`);

// Export / Import
export const exportNotes = () => axiosInstance.get('/notes/export');

export const importNotes = (notes) => axiosInstance.post('/notes/import', { notes });
