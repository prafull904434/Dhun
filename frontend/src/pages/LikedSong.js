import { FaHeart, FaPlay } from 'react-icons/fa';
import { likeApi } from '../api/dhunApi';
import { SongList } from '../components/SongRow';
import { EmptyState, ErrorState, Spinner } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useApi } from '../hooks/useApi';
import { songCount } from '../utils/format';

export default function LikedSong() {
  const { likedIds } = useAuth();
  const { playSong } = usePlayer();
  const liked = useApi(() => likeApi.list(), []);

  // Unliking a song on this page hides it immediately (the heart state lives in AuthContext).
  const songs = (liked.data ?? []).filter((s) => likedIds.has(s.id));

  return (
    <div className="flex flex-col gap-6 pt-2">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end">
        <div className="flex h-40 w-40 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-brand to-indigo-900 text-5xl shadow-2xl md:h-48 md:w-48">
          <FaHeart />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Playlist</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-5xl">Liked Songs</h1>
          <p className="mt-2 text-sm text-muted">{songCount(songs.length)}</p>
        </div>
      </header>

      {liked.loading && !liked.data && <Spinner />}
      {liked.error && <ErrorState message={liked.error} onRetry={liked.reload} />}

      {liked.data && songs.length === 0 && (
        <EmptyState icon={FaHeart} title="Songs you like will appear here">Tap the heart on any song to save it.</EmptyState>
      )}
      {songs.length > 0 && (
        <>
          <button type="button" className="btn-primary h-12 w-12 !p-0" onClick={() => playSong(songs[0], songs)}
            aria-label="Play liked songs">
            <FaPlay className="ml-0.5" />
          </button>
          <SongList songs={songs} />
        </>
      )}
    </div>
  );
}
