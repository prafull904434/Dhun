import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { errorMessage } from '../api/client';
import { playlistApi } from '../api/dhunApi';
import { useToast } from '../context/ToastContext';

/** "+" button with a small menu of the user's playlists. */
export default function AddToPlaylist({ song }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [playlists, setPlaylists] = useState(null);
  const [error, setError] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    setError(null);
    playlistApi.list().then(setPlaylists).catch((e) => setError(errorMessage(e)));

    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const add = async (playlist) => {
    setOpen(false);
    try {
      await playlistApi.addSong(playlist.id, song.id);
      toast.success(`Added to ${playlist.name}`);
    } catch (e) {
      toast.error(errorMessage(e, "Couldn't add the song."));
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button type="button" className="icon-btn" onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
        aria-haspopup="menu" aria-expanded={open} aria-label={`Add ${song.title} to playlist`} title="Add to playlist">
        <FiPlus />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-10 z-30 w-56 overflow-hidden rounded-lg border border-line bg-raised py-1 shadow-2xl">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">Add to playlist</p>
          {error && <p className="px-3 py-2 text-sm text-red-400">{error}</p>}
          {!error && playlists === null && <p className="px-3 py-2 text-sm text-muted">Loading…</p>}
          {playlists?.length === 0 && (
            <Link to="/library" className="block px-3 py-2 text-sm text-brand-hover hover:bg-surface">
              Create a playlist in Library
            </Link>
          )}
          {playlists?.map((p) => (
            <button key={p.id} type="button" role="menuitem" onClick={() => add(p)}
              className="block w-full truncate px-3 py-2 text-left text-sm hover:bg-surface">
              {p.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
