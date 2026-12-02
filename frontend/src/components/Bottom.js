import { FiVolume2, FiVolumeX } from 'react-icons/fi';
import { usePlayer } from '../context/PlayerContext';
import Cover from './Cover';
import LikeButton from './LikeButton';
import MainControl from './MainControl';
import MemoryButton from './MemoryButton';

/** The music bar. It is part of the app layout, so it never unmounts when pages change. */
export default function Bottom() {
  const { currentSong, status, volume, muted, setVolume, toggleMute } = usePlayer();

  return (
    <footer className="shrink-0 border-t border-line bg-base px-3 py-2 md:px-4" aria-label="Music player">
      <div className="flex flex-col items-center gap-2 md:grid md:grid-cols-[1fr_minmax(0,36rem)_1fr] md:gap-4">
        <div className="flex w-full min-w-0 items-center gap-3">
          {currentSong ? (
            <>
              <Cover src={currentSong.coverImageUrl} alt="" className="h-12 w-12 shrink-0 md:h-14 md:w-14" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{currentSong.title}</p>
                <p className="truncate text-xs text-muted">
                  {status === 'error' ? <span className="text-red-400">Failed to play</span> : currentSong.artist}
                  {currentSong.external && status !== 'error' && <span className="text-sky-300"> · iTunes preview</span>}
                </p>
              </div>
              {!currentSong.external && (
                <>
                  <LikeButton song={currentSong} className="shrink-0" />
                  <MemoryButton key={currentSong.id} song={currentSong} />
                </>
              )}
            </>
          ) : (
            <p className="text-sm text-muted">Pick a song to start listening</p>
          )}
        </div>

        <MainControl />

        <div className="hidden items-center justify-end gap-2 md:flex">
          <button type="button" className="icon-btn" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
            {muted || volume === 0 ? <FiVolumeX /> : <FiVolume2 />}
          </button>
          <input type="range" min={0} max={1} step={0.01} value={muted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))} className="h-1 w-28" aria-label="Volume" />
        </div>
      </div>
    </footer>
  );
}
