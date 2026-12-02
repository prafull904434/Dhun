import { useParams } from 'react-router-dom';
import { FaHeart, FaPlay, FaRegHeart } from 'react-icons/fa';
import { FiMusic } from 'react-icons/fi';
import { artistApi } from '../api/dhunApi';
import Cover from '../components/Cover';
import { SongList } from '../components/SongRow';
import { EmptyState, ErrorState, Spinner } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useApi } from '../hooks/useApi';
import { songCount } from '../utils/format';

export default function ArtistPage() {
  const { id } = useParams();
  const { favoriteArtistIds, toggleFavoriteArtist } = useAuth();
  const { playSong } = usePlayer();
  const artist = useApi(() => artistApi.get(id), [id]);

  if (artist.loading && !artist.data) return <Spinner />;
  if (artist.error && !artist.data) return <ErrorState message={artist.error} onRetry={artist.reload} />;

  const { data } = artist;
  const favorite = favoriteArtistIds.has(data.id);

  return (
    <div className="flex flex-col gap-6 pt-2">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end">
        <Cover src={data.imageUrl} alt="" round className="h-40 w-40 shrink-0 shadow-2xl md:h-48 md:w-48" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Artist</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-5xl">{data.name}</h1>
          <p className="mt-2 text-sm text-muted">{songCount(data.songs.length)}</p>
        </div>
      </header>

      <div className="flex items-center gap-3">
        <button type="button" className="btn-primary h-12 w-12 !p-0" disabled={data.songs.length === 0}
          onClick={() => playSong(data.songs[0], data.songs)} aria-label={`Play ${data.name}`}>
          <FaPlay className="ml-0.5" />
        </button>
        <button type="button" className="btn-ghost" onClick={() => toggleFavoriteArtist(data)} aria-pressed={favorite}>
          {favorite ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
          {favorite ? 'Favorite' : 'Add to favorites'}
        </button>
      </div>

      {data.songs.length === 0 ? (
        <EmptyState icon={FiMusic} title="No songs yet">Songs by {data.name} will appear here when they are added.</EmptyState>
      ) : (
        <SongList songs={data.songs} />
      )}
    </div>
  );
}
