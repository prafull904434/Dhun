import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

export default function LikeButton({ song, className = '' }) {
  const { likedIds, toggleLike } = useAuth();
  const liked = likedIds.has(song.id);
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); toggleLike(song); }}
      className={`icon-btn ${liked ? 'text-red-500 hover:text-red-400' : ''} ${className}`}
      aria-pressed={liked} aria-label={liked ? `Unlike ${song.title}` : `Like ${song.title}`}
      title={liked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}>
      {liked ? <FaHeart /> : <FaRegHeart />}
    </button>
  );
}
