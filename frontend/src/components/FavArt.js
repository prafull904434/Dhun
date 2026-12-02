import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import Cover from './Cover';

/** Round artist card. With `showFavorite`, a heart lets the user add it to favorite artists. */
export default function FavArt({ artist, showFavorite = false }) {
  const { favoriteArtistIds, toggleFavoriteArtist } = useAuth();
  const favorite = favoriteArtistIds.has(artist.id);

  return (
    <div className="relative w-36 rounded-xl p-3 text-center transition hover:bg-surface md:w-40">
      <Link to={`/artist/${artist.id}`} className="block">
        <Cover src={artist.imageUrl} alt="" round className="mx-auto aspect-square w-full shadow-lg" />
        <p className="mt-3 truncate text-sm font-semibold">{artist.name}</p>
        <p className="text-xs text-muted">Artist</p>
      </Link>
      {showFavorite && (
        <button type="button" onClick={() => toggleFavoriteArtist(artist)}
          className={`icon-btn absolute right-2 top-2 bg-base/80 ${favorite ? 'text-red-500 hover:text-red-400' : ''}`}
          aria-pressed={favorite} aria-label={favorite ? `Remove ${artist.name} from favorites` : `Add ${artist.name} to favorites`}>
          {favorite ? <FaHeart /> : <FaRegHeart />}
        </button>
      )}
    </div>
  );
}
