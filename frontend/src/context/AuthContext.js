import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { errorMessage, setUnauthorizedHandler, tokenStore } from '../api/client';
import { artistApi, authApi, likeApi, userApi } from '../api/dhunApi';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);
const USER_KEY = 'dhun.user';

function readSavedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveUser(user) {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch { /* ignore */ }
}

/** Adds or removes an ID in one of the user's lists (likedSongIds, favoriteArtistIds). */
function withId(user, field, id, present) {
  if (!user) return user;
  const rest = user[field].filter((x) => x !== id);
  return { ...user, [field]: present ? [...rest, id] : rest };
}

export function AuthProvider({ children }) {
  const toast = useToast();
  const navigate = useNavigate();

  // Read from localStorage during the first render, so a page refresh does not log the user out.
  const [token, setToken] = useState(() => tokenStore.get());
  const [user, setUserState] = useState(() => (tokenStore.get() ? readSavedUser() : null));

  const setUser = useCallback((update) => {
    setUserState((prev) => {
      const next = typeof update === 'function' ? update(prev) : update;
      saveUser(next);
      return next;
    });
  }, []);

  const saveSession = useCallback((session) => {
    tokenStore.set(session.token);
    setToken(session.token);
    setUser(session.user);
  }, [setUser]);

  const login = useCallback(async (email, password) => {
    saveSession(await authApi.login(email, password));
  }, [saveSession]);

  const signup = useCallback(async (name, email, password) => {
    saveSession(await authApi.signup(name, email, password));
  }, [saveSession]);

  const logout = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    setUser(null);
  }, [setUser]);

  // Any 401 from the API (token expired or invalid) -> log out and go to the login page.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!tokenStore.get()) return; // already handled by an earlier request
      logout();
      toast.error('Your session has expired. Please log in again.');
      navigate('/login', { replace: true });
    });
    return () => setUnauthorizedHandler(null);
  }, [logout, navigate, toast]);

  // Get a fresh profile on load (likes may have changed on another device).
  useEffect(() => {
    if (!token) return;
    userApi.me().then(setUser).catch(() => { /* keep the cached profile */ });
  }, [token, setUser]);

  const likedIds = useMemo(() => new Set(user?.likedSongIds ?? []), [user]);
  const favoriteArtistIds = useMemo(() => new Set(user?.favoriteArtistIds ?? []), [user]);

  // Optimistic UI: the heart changes at once; if the API call fails we undo it and show a toast.
  const toggleLike = useCallback(async (song) => {
    const wasLiked = likedIds.has(song.id);
    setUser((u) => withId(u, 'likedSongIds', song.id, !wasLiked));
    try {
      if (wasLiked) await likeApi.unlike(song.id);
      else await likeApi.like(song.id);
    } catch (error) {
      setUser((u) => withId(u, 'likedSongIds', song.id, wasLiked));
      toast.error(errorMessage(error, "Couldn't update your liked songs."));
    }
  }, [likedIds, setUser, toast]);

  const toggleFavoriteArtist = useCallback(async (artist) => {
    const wasFavorite = favoriteArtistIds.has(artist.id);
    setUser((u) => withId(u, 'favoriteArtistIds', artist.id, !wasFavorite));
    try {
      if (wasFavorite) await artistApi.unfavorite(artist.id);
      else await artistApi.favorite(artist.id);
    } catch (error) {
      setUser((u) => withId(u, 'favoriteArtistIds', artist.id, wasFavorite));
      toast.error(errorMessage(error, "Couldn't update your favorite artists."));
    }
  }, [favoriteArtistIds, setUser, toast]);

  // Only hides admin pages in the UI. The backend checks the role on every admin request.
  const isAdmin = user?.role === 'ADMIN';

  const value = useMemo(() => ({
    token, user, isAdmin, login, signup, logout, likedIds, toggleLike, favoriteArtistIds, toggleFavoriteArtist,
  }), [token, user, isAdmin, login, signup, logout, likedIds, toggleLike, favoriteArtistIds, toggleFavoriteArtist]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
