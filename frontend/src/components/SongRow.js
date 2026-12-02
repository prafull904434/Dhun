import { FaPause, FaPlay } from 'react-icons/fa';
import { FiMinusCircle } from 'react-icons/fi';
import { usePlayer } from '../context/PlayerContext';
import AddToPlaylist from './AddToPlaylist';
import Cover from './Cover';
import LikeButton from './LikeButton';

/** One song in a list (search, liked songs, playlist, artist page). */
export default function SongRow({ song, number, list, onRemove }) {
  const { currentSong, isPlaying, playSong } = usePlayer();
  const isCurrent = currentSong?.id === song.id;
  const showPause = isCurrent && isPlaying;

  return (
    <li className={`group flex items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-raised md:px-3 ${isCurrent ? 'bg-brand-soft' : ''}`}>
      <button type="button" onClick={() => playSong(song, list)}
        className="flex w-7 shrink-0 justify-center text-sm text-muted"
        aria-label={showPause ? `Pause ${song.title}` : `Play ${song.title}`}>
        <span className={`group-hover:hidden ${isCurrent ? 'hidden' : ''}`}>{number}</span>
        <span className={`text-white group-hover:inline ${isCurrent ? 'inline text-brand-hover' : 'hidden'}`}>
          {showPause ? <FaPause /> : <FaPlay />}
        </span>
      </button>
      <Cover src={song.coverImageUrl} alt="" className="h-11 w-11 shrink-0" />
      <button type="button" onClick={() => playSong(song, list)} className="min-w-0 flex-1 text-left">
        <p className={`truncate text-sm font-semibold ${isCurrent ? 'text-brand-hover' : ''}`}>{song.title}</p>
        <p className="truncate text-xs text-muted">{song.artist}</p>
      </button>
      <span className="hidden w-32 truncate text-xs text-muted lg:block">{song.album}</span>
      <div className="flex shrink-0 items-center">
        {song.external ? (
          <span className="rounded-full bg-sky-400/15 px-2.5 py-1 text-[11px] font-semibold text-sky-300" title="30-second preview from iTunes">
            30s preview
          </span>
        ) : (
          <>
            <LikeButton song={song} />
            <AddToPlaylist song={song} />
          </>
        )}
        {onRemove && (
          <button type="button" className="icon-btn hover:text-red-400" onClick={() => onRemove(song)}
            aria-label={`Remove ${song.title} from playlist`} title="Remove from playlist">
            <FiMinusCircle />
          </button>
        )}
      </div>
    </li>
  );
}

export function SongList({ songs, onRemove }) {
  return (
    <ul className="flex flex-col">
      {songs.map((song, i) => (
        <SongRow key={song.id} song={song} number={i + 1} list={songs} onRemove={onRemove} />
      ))}
    </ul>
  );
}
