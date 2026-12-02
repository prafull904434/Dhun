import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { mediaUrl } from '../api/client';
import { userApi } from '../api/dhunApi';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

/*
 * The whole app shares ONE HTMLAudioElement, owned by this provider.
 * The provider sits above the router, so changing pages never stops the music.
 *
 * Two contexts:
 *  - PlayerContext: current song, queue, play/pause state and the controls.
 *  - PlaybackTimeContext: currentTime and duration, which change ~4 times a second.
 *    Only the progress bar reads it, so song cards don't re-render while music plays.
 */
const PlayerContext = createContext(null);
const PlaybackTimeContext = createContext({ currentTime: 0, duration: 0 });

const STATE_KEY = 'dhun.player';
const RECENT_LIMIT = 20;

function readSavedState() {
  try {
    return JSON.parse(localStorage.getItem(STATE_KEY)) ?? null;
  } catch {
    return null;
  }
}

function writeSavedState(state) {
  try {
    if (state) localStorage.setItem(STATE_KEY, JSON.stringify(state));
    else localStorage.removeItem(STATE_KEY);
  } catch { /* ignore */ }
}

export function PlayerProvider({ children }) {
  const { token } = useAuth();
  const toast = useToast();

  const audioRef = useRef(null);
  if (audioRef.current === null) {
    audioRef.current = new Audio();
    audioRef.current.preload = 'metadata';
  }

  const [saved] = useState(readSavedState);
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  // idle | loading | playing | paused | error
  const [status, setStatus] = useState('idle');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(() => saved?.volume ?? 0.8);
  const [muted, setMuted] = useState(false);
  const [recent, setRecent] = useState([]);

  // Riyaz Mode (practice): playback speed and an A-B loop. loopRef is read by the audio event handlers.
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [loop, setLoop] = useState({ a: null, b: null });
  const loopRef = useRef(loop);

  const currentSong = queue[index] ?? null;

  // Audio event handlers live for the whole app, so they read the latest queue from a ref.
  const latest = useRef({ queue, index });
  useEffect(() => {
    latest.current = { queue, index };
  }, [queue, index]);

  const loadAndPlay = useCallback((song, { autoplay = true, startAt = 0 } = {}) => {
    const audio = audioRef.current;
    audio.src = mediaUrl(song.audioUrl);
    loopRef.current = { a: null, b: null }; // a loop belongs to one song
    setLoop(loopRef.current);
    setCurrentTime(startAt);
    setDuration(song.duration || 0);
    if (startAt > 0) {
      audio.addEventListener('loadedmetadata', () => { audio.currentTime = startAt; }, { once: true });
    }
    if (!autoplay) {
      setStatus('paused');
      return;
    }
    setStatus('loading');
    audio.play().catch((error) => {
      // AbortError: a newer song was picked before this one started - nothing to do.
      // NotAllowedError: the browser blocked autoplay - wait for the user to press play.
      // Load errors are handled by the 'error' event below.
      if (error.name === 'NotAllowedError') setStatus('paused');
    });
  }, []);

  const recordPlay = useCallback((song) => {
    if (song.external) return; // iTunes previews are not stored in Dhun
    setRecent((list) => [song, ...list.filter((s) => s.id !== song.id)].slice(0, RECENT_LIMIT));
    userApi.addRecent(song.id).catch(() => { /* not critical - the music keeps playing */ });
  }, []);

  const playIndex = useCallback((i) => {
    const song = latest.current.queue[i];
    if (!song) return;
    setIndex(i);
    loadAndPlay(song);
    recordPlay(song);
  }, [loadAndPlay, recordPlay]);

  const next = useCallback(({ auto = false } = {}) => {
    const { queue: q, index: i } = latest.current;
    if (i < q.length - 1) playIndex(i + 1);
    else if (!auto && q.length > 0) playIndex(0); // pressing "next" on the last song wraps around
  }, [playIndex]);

  const previous = useCallback(() => {
    const audio = audioRef.current;
    const { index: i } = latest.current;
    if (audio.currentTime > 3 || i <= 0) {
      audio.currentTime = 0; // like most players: first press restarts the song
      setCurrentTime(0);
    } else {
      playIndex(i - 1);
    }
  }, [playIndex]);

  const retry = useCallback(() => {
    const { queue: q, index: i } = latest.current;
    if (q[i]) loadAndPlay(q[i]);
  }, [loadAndPlay]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio.getAttribute('src')) return;
    if (audio.error) {
      retry();
    } else if (audio.paused) {
      audio.play().catch(() => { /* handled by the 'error' event */ });
    } else {
      audio.pause();
    }
  }, [retry]);

  /** Play a song. `list` becomes the queue, so next/previous move through it. */
  const playSong = useCallback((song, list) => {
    const { queue: q, index: i } = latest.current;
    if (q[i]?.id === song.id && !audioRef.current.error) {
      togglePlay(); // pressing play on the current song pauses/resumes it
      return;
    }
    const newQueue = list?.length ? list : [song];
    const start = Math.max(0, newQueue.findIndex((s) => s.id === song.id));
    latest.current = { queue: newQueue, index: start };
    setQueue(newQueue);
    playIndex(start);
  }, [playIndex, togglePlay]);

  const seek = useCallback((seconds) => {
    audioRef.current.currentTime = seconds;
    setCurrentTime(seconds);
  }, []);

  const setVolume = useCallback((value) => {
    setVolumeState(value);
    setMuted(value === 0);
  }, []);

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  useEffect(() => {
    audioRef.current.volume = volume;
    audioRef.current.muted = muted;
  }, [volume, muted]);

  const setPlaybackRate = useCallback((rate) => setPlaybackRateState(rate), []);

  useEffect(() => {
    const audio = audioRef.current;
    audio.preservesPitch = true; // slower, but the singer's voice keeps the same pitch
    audio.defaultPlaybackRate = playbackRate; // survives loading the next song
    audio.playbackRate = playbackRate;
  }, [playbackRate]);

  /** Marks the current position as the loop start (A) or end (B). */
  const setLoopPoint = useCallback((point) => {
    const audio = audioRef.current;
    const lastMoment = Number.isFinite(audio.duration) ? audio.duration - 0.25 : audio.currentTime;
    const t = Math.min(audio.currentTime, lastMoment);
    let next = { ...loopRef.current, [point]: t };
    if (next.a !== null && next.b !== null) {
      const start = Math.min(next.a, next.b);
      const end = Math.max(next.a, next.b);
      // A loop shorter than 1 second is almost always a mis-click: start again from this point.
      next = end - start < 1 ? { a: t, b: null } : { a: start, b: end };
    }
    loopRef.current = next;
    setLoop(next);
  }, []);

  const clearLoop = useCallback(() => {
    loopRef.current = { a: null, b: null };
    setLoop(loopRef.current);
  }, []);

  // 'timeupdate' fires only ~4 times a second. While a loop is set, also check every animation
  // frame so playback jumps back to A right on time.
  useEffect(() => {
    if (loop.a === null || loop.b === null) return undefined;
    let frame;
    const tick = () => {
      const audio = audioRef.current;
      if (!audio.paused && audio.currentTime >= loop.b) audio.currentTime = loop.a;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [loop]);

  // Keep UI state in sync with the audio element - all audio events are handled here, in one place.
  useEffect(() => {
    const audio = audioRef.current;
    const onTimeUpdate = () => {
      // Also checked here, because animation frames pause when the tab is in the background.
      const { a, b } = loopRef.current;
      if (a !== null && b !== null && audio.currentTime >= b) audio.currentTime = a;
      setCurrentTime(audio.currentTime);
    };
    const onDuration = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onPlaying = () => setStatus('playing');
    const onPause = () => {
      // Switching songs fires a late 'pause' for the old one; ignore it if we are already playing again.
      if (!audio.paused) return;
      setStatus((s) => (s === 'error' ? s : 'paused'));
    };
    const onWaiting = () => setStatus('loading');
    const onEnded = () => next({ auto: true });
    const onError = () => {
      if (audio.getAttribute('src')) setStatus('error');
    };

    const handlers = {
      timeupdate: onTimeUpdate,
      loadedmetadata: onDuration,
      durationchange: onDuration,
      playing: onPlaying,
      pause: onPause,
      waiting: onWaiting,
      ended: onEnded,
      error: onError,
    };
    Object.entries(handlers).forEach(([event, fn]) => audio.addEventListener(event, fn));
    return () => Object.entries(handlers).forEach(([event, fn]) => audio.removeEventListener(event, fn));
  }, [next]);

  useEffect(() => {
    if (status === 'error') toast.error("Couldn't play this song. Press retry to try again.");
  }, [status, toast]);

  // Remember the queue, song and position, so a page refresh can continue where the user left off.
  useEffect(() => {
    if (!token || index < 0) return undefined;
    const save = () => writeSavedState({
      queue: latest.current.queue.slice(0, 100),
      index: latest.current.index,
      currentTime: audioRef.current.currentTime,
      volume: audioRef.current.volume,
    });
    save();
    const timer = setInterval(save, 5000);
    window.addEventListener('pagehide', save);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pagehide', save);
    };
  }, [token, queue, index, volume]);

  // On load: restore the last song (paused - browsers block autoplay) and fetch recently played.
  useEffect(() => {
    if (!token) return;
    if (saved?.queue?.[saved.index]) {
      setQueue(saved.queue);
      setIndex(saved.index);
      loadAndPlay(saved.queue[saved.index], { autoplay: false, startAt: saved.currentTime || 0 });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- run once on start

  useEffect(() => {
    if (!token) return;
    userApi.recent().then(setRecent).catch(() => { /* sidebar just stays empty */ });
  }, [token]);

  // Logout: stop the music and forget this user's player state.
  useEffect(() => {
    if (token) return;
    const audio = audioRef.current;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    setQueue([]);
    setIndex(-1);
    setStatus('idle');
    setCurrentTime(0);
    setDuration(0);
    setRecent([]);
    setPlaybackRateState(1);
    clearLoop();
    writeSavedState(null);
  }, [token, clearLoop]);

  const value = useMemo(() => ({
    currentSong,
    status,
    isPlaying: status === 'playing' || status === 'loading',
    volume,
    muted,
    recent,
    playSong,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
    retry,
    playbackRate,
    setPlaybackRate,
    loop,
    setLoopPoint,
    clearLoop,
  }), [currentSong, status, volume, muted, recent, playSong, togglePlay, next, previous, seek,
    setVolume, toggleMute, retry, playbackRate, setPlaybackRate, loop, setLoopPoint, clearLoop]);

  const time = useMemo(() => ({ currentTime, duration }), [currentTime, duration]);

  return (
    <PlayerContext.Provider value={value}>
      <PlaybackTimeContext.Provider value={time}>{children}</PlaybackTimeContext.Provider>
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
export const usePlaybackTime = () => useContext(PlaybackTimeContext);
