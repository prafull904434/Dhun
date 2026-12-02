import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart } from 'react-icons/fa';
import { FiPlus } from 'react-icons/fi';
import { MdLibraryMusic } from 'react-icons/md';
import { errorMessage } from '../api/client';
import { playlistApi } from '../api/dhunApi';
import Cover from '../components/Cover';
import { ErrorState, SectionTitle, Spinner } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useApi } from '../hooks/useApi';
import { songCount } from '../utils/format';

export default function Library() {
  const { likedIds } = useAuth();
  const toast = useToast();
  const playlists = useApi(() => playlistApi.list(), []);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');

  // Optimistic create: show the playlist at once, swap in the real one when the server answers.
  const createPlaylist = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const tempId = `temp-${Date.now()}`;
    playlists.setData((list) => [{ id: tempId, name: trimmed, songIds: [], songs: [], pending: true }, ...(list ?? [])]);
    setName('');
    setCreating(false);
    try {
      const saved = await playlistApi.create(trimmed);
      playlists.setData((list) => list.map((p) => (p.id === tempId ? saved : p)));
    } catch (err) {
      playlists.setData((list) => list.filter((p) => p.id !== tempId));
      toast.error(errorMessage(err, "Couldn't create the playlist."));
    }
  };

  return (
    <div className="flex flex-col gap-6 pt-2">
      <SectionTitle action={!creating && (
        <button type="button" className="btn-primary" onClick={() => setCreating(true)}><FiPlus /> New playlist</button>
      )}>
        Your Library
      </SectionTitle>

      {creating && (
        <form onSubmit={createPlaylist} className="flex max-w-xl flex-col gap-2 rounded-xl border border-line bg-raised p-4 sm:flex-row">
          <input autoFocus className="input" maxLength={60} value={name} onChange={(e) => setName(e.target.value)}
            placeholder="Playlist name" aria-label="Playlist name" />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary" disabled={!name.trim()}>Create</button>
            <button type="button" className="btn-ghost" onClick={() => { setCreating(false); setName(''); }}>Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <Link to="/liked"
          className="col-span-2 flex min-h-[11rem] flex-col justify-end rounded-xl bg-gradient-to-br from-brand to-indigo-900 p-5 transition hover:brightness-110">
          <FaHeart className="mb-auto text-3xl" />
          <p className="text-2xl font-bold">Liked Songs</p>
          <p className="text-sm text-white/80">{songCount(likedIds.size)}</p>
        </Link>

        {playlists.data?.map((p) => (
          <Link key={p.id} to={p.pending ? '#' : `/library/playlist/${p.id}`}
            className={`rounded-xl bg-raised p-3 transition hover:bg-line ${p.pending ? 'pointer-events-none opacity-60' : ''}`}>
            {p.songs[0]
              ? <Cover src={p.songs[0].coverImageUrl} alt="" className="aspect-square w-full" />
              : (
                <div className="flex aspect-square w-full items-center justify-center rounded-md bg-surface text-4xl text-muted">
                  <MdLibraryMusic />
                </div>
              )}
            <p className="mt-3 truncate text-sm font-semibold">{p.name}</p>
            <p className="text-xs text-muted">{p.pending ? 'Saving…' : `Playlist · ${songCount(p.songIds.length)}`}</p>
          </Link>
        ))}
      </div>

      {playlists.loading && !playlists.data && <Spinner />}
      {playlists.error && <ErrorState message={playlists.error} onRetry={playlists.reload} />}
      {playlists.data?.length === 0 && !creating && (
        <p className="text-sm text-muted">You have no playlists yet. Create one, then add songs with the + button.</p>
      )}
    </div>
  );
}
