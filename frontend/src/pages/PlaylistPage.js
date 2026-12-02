import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaPlay } from 'react-icons/fa';
import { FiCheck, FiEdit2, FiMusic, FiTrash2, FiX } from 'react-icons/fi';
import { MdLibraryMusic } from 'react-icons/md';
import { errorMessage } from '../api/client';
import { playlistApi } from '../api/dhunApi';
import Cover from '../components/Cover';
import { SongList } from '../components/SongRow';
import { EmptyState, ErrorState, Spinner } from '../components/Status';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import { useApi } from '../hooks/useApi';
import { songCount } from '../utils/format';

export default function PlaylistPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { playSong } = usePlayer();
  const playlist = useApi(() => playlistApi.get(id), [id]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [deleting, setDeleting] = useState(false);

  if (playlist.loading && !playlist.data) return <Spinner />;
  if (playlist.error && !playlist.data) return <ErrorState message={playlist.error} onRetry={playlist.reload} />;

  const { data } = playlist;

  // Optimistic rename: new name shows at once, old name comes back if saving fails.
  const rename = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    setEditing(false);
    if (!trimmed || trimmed === data.name) return;
    const oldName = data.name;
    playlist.setData((p) => ({ ...p, name: trimmed }));
    try {
      await playlistApi.rename(id, trimmed);
    } catch (err) {
      playlist.setData((p) => ({ ...p, name: oldName }));
      toast.error(errorMessage(err, "Couldn't rename the playlist."));
    }
  };

  // Optimistic remove: the row disappears at once, comes back if the server says no.
  const removeSong = async (song) => {
    const before = data;
    playlist.setData((p) => ({
      ...p, songs: p.songs.filter((s) => s.id !== song.id), songIds: p.songIds.filter((s) => s !== song.id),
    }));
    try {
      await playlistApi.removeSong(id, song.id);
    } catch (err) {
      playlist.setData(before);
      toast.error(errorMessage(err, "Couldn't remove the song."));
    }
  };

  const deletePlaylist = async () => {
    if (!window.confirm(`Delete "${data.name}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await playlistApi.remove(id);
      toast.success('Playlist deleted');
      navigate('/library', { replace: true });
    } catch (err) {
      setDeleting(false);
      toast.error(errorMessage(err, "Couldn't delete the playlist."));
    }
  };

  return (
    <div className="flex flex-col gap-6 pt-2">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end">
        {data.songs[0]
          ? <Cover src={data.songs[0].coverImageUrl} alt="" className="h-40 w-40 shrink-0 shadow-2xl md:h-48 md:w-48" />
          : (
            <div className="flex h-40 w-40 shrink-0 items-center justify-center rounded-md bg-raised text-6xl text-muted md:h-48 md:w-48">
              <MdLibraryMusic />
            </div>
          )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Playlist</p>
          {editing ? (
            <form onSubmit={rename} className="mt-2 flex max-w-lg items-center gap-2">
              <input autoFocus className="input text-lg font-bold" maxLength={60} value={name}
                onChange={(e) => setName(e.target.value)} aria-label="Playlist name" />
              <button type="submit" className="icon-btn" aria-label="Save name"><FiCheck /></button>
              <button type="button" className="icon-btn" onClick={() => setEditing(false)} aria-label="Cancel"><FiX /></button>
            </form>
          ) : (
            <h1 className="mt-1 break-words text-3xl font-extrabold tracking-tight md:text-5xl">{data.name}</h1>
          )}
          <p className="mt-2 text-sm text-muted">{songCount(data.songs.length)}</p>
        </div>
      </header>

      <div className="flex items-center gap-2">
        <button type="button" className="btn-primary h-12 w-12 !p-0" disabled={data.songs.length === 0}
          onClick={() => playSong(data.songs[0], data.songs)} aria-label="Play playlist">
          <FaPlay className="ml-0.5" />
        </button>
        <button type="button" className="icon-btn" onClick={() => { setName(data.name); setEditing(true); }}
          aria-label="Rename playlist" title="Rename"><FiEdit2 /></button>
        <button type="button" className="icon-btn hover:text-red-400" onClick={deletePlaylist} disabled={deleting}
          aria-label="Delete playlist" title="Delete"><FiTrash2 /></button>
      </div>

      {data.songs.length === 0 ? (
        <EmptyState icon={FiMusic} title="This playlist is empty">
          Use the + button next to any song to add it here.
        </EmptyState>
      ) : (
        <SongList songs={data.songs} onRemove={removeSong} />
      )}
    </div>
  );
}
