import { FaPause, FaPlay } from 'react-icons/fa';
import { usePlayer } from '../context/PlayerContext';
import Cover from './Cover';
import LikeButton from './LikeButton';

/** Song tile used in the dashboard sliders. `list` becomes the play queue. */
export default function MusicCard({ song, list }) {
  const { currentSong, isPlaying, playSong } = usePlayer();
  const isCurrent = currentSong?.id === song.id;
  const showPause = isCurrent && isPlaying;

  return (
    <div className="group w-40 rounded-xl bg-surface p-3 transition hover:bg-raised md:w-44">
      <div className="relative">
        <Cover src={song.coverImageUrl} alt="" className="aspect-square w-full shadow-lg" />
        <button type="button" onClick={() => playSong(song, list)}
          aria-label={showPause ? `Pause ${song.title}` : `Play ${song.title}`}
          className={`absolute bottom-2 right-2 flex h-11 w-11 items-center justify-center rounded-full bg-brand text-white shadow-xl transition
            hover:scale-105 hover:bg-brand-hover focus-visible:opacity-100 ${isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
          {showPause ? <FaPause /> : <FaPlay className="ml-0.5" />}
        </button>
      </div>
      <div className="mt-3 flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-semibold ${isCurrent ? 'text-brand-hover' : ''}`}>{song.title}</p>
          <p className="truncate text-xs text-muted">{song.artist}</p>
        </div>
        <LikeButton song={song} className="-mr-2 -mt-1 h-8 w-8" />
      </div>
    </div>
  );
}
