import client from './client';

const data = (request) => request.then((response) => response.data);

export const authApi = {
  login: (email, password) => data(client.post('/api/auth/login', { email, password })),
  signup: (name, email, password) => data(client.post('/api/auth/signup', { name, email, password })),
};

export const songApi = {
  all: () => data(client.get('/api/songs')),
  trending: () => data(client.get('/api/songs/trending')),
};

export const searchApi = {
  search: (q, signal) => data(client.get('/api/search', { params: { q }, signal })),
};

export const likeApi = {
  list: () => data(client.get('/api/likes')),
  like: (songId) => client.post(`/api/likes/${songId}`),
  unlike: (songId) => client.delete(`/api/likes/${songId}`),
};

export const playlistApi = {
  list: () => data(client.get('/api/playlists')),
  get: (id) => data(client.get(`/api/playlists/${id}`)),
  create: (name) => data(client.post('/api/playlists', { name })),
  rename: (id, name) => data(client.put(`/api/playlists/${id}`, { name })),
  remove: (id) => client.delete(`/api/playlists/${id}`),
  addSong: (id, songId) => data(client.post(`/api/playlists/${id}/songs/${songId}`)),
  removeSong: (id, songId) => data(client.delete(`/api/playlists/${id}/songs/${songId}`)),
};

export const userApi = {
  me: () => data(client.get('/api/users/me')),
  recent: () => data(client.get('/api/users/recent')),
  addRecent: (songId) => client.post(`/api/users/recent/${songId}`),
};

export const artistApi = {
  all: () => data(client.get('/api/artists')),
  get: (id) => data(client.get(`/api/artists/${id}`)),
  favorites: () => data(client.get('/api/artists/favorites')),
  favorite: (id) => client.post(`/api/artists/${id}/favorite`),
  unfavorite: (id) => client.delete(`/api/artists/${id}/favorite`),
};

export const memoryApi = {
  list: () => data(client.get('/api/memories')),
  forSong: (songId) => data(client.get(`/api/memories/song/${songId}`)),
  create: (songId, text) => data(client.post(`/api/memories/song/${songId}`, { text })),
  remove: (id) => client.delete(`/api/memories/${id}`),
};

export const adminApi = {
  uploadedSongs: () => data(client.get('/api/admin/songs')),
  // 5 minutes: big files on a slow connection take a while.
  upload: (formData, onProgress) => data(client.post('/api/admin/songs', formData, {
    timeout: 5 * 60 * 1000,
    onUploadProgress: (e) => onProgress?.(e.total ? e.loaded / e.total : 0),
  })),
  remove: (id) => client.delete(`/api/admin/songs/${id}`),
};
