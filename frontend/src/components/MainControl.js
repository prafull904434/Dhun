import { FaPause, FaPlay, FaStepBackward, FaStepForward } from 'react-icons/fa';
import { FiRefreshCw } from 'react-icons/fi';
import { usePlaybackTime, usePlayer } from '../context/PlayerContext';
import { formatTime } from '../utils/format';
import RiyazPanel from './RiyazPanel';

/** Play/pause, previous, next and the progress bar. */
export default function MainControl() {
  const { currentSong, status, isPlaying, togglePlay, next, previous, retry } = usePlayer();
  const disabled = !currentSong;

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-1">
      <div className="flex items-center gap-3">
        <button type="button" className="icon-btn" onClick={previous} disabled={disabled} aria-label="Previous song">
          <FaStepBackward />
        </button>

        {status === 'error' ? (
          <button type="button" onClick={retry}
            className="flex h-10 items-center gap-2 rounded-full bg-red-500/90 px-4 text-sm font-semibold text-white hover:bg-red-500">
            <FiRefreshCw /> Retry
          </button>
        ) : (
          <button type="button" onClick={togglePlay} disabled={disabled}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-base transition hover:scale-105 disabled:opacity-40"
            aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? <FaPause /> : <FaPlay className="ml-0.5" />}
            {status === 'loading' && (
              <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-brand" aria-hidden="true" />
            )}
          </button>
        )}

        <button type="button" className="icon-btn" onClick={() => next()} disabled={disabled} aria-label="Next song">
          <FaStepForward />
        </button>
        <RiyazPanel />
      </div>
      <ProgressBar disabled={disabled} />
    </div>
  );
}

/** Separate component: it is the only part that re-renders on every time update. */
function ProgressBar({ disabled }) {
  const { currentTime, duration } = usePlaybackTime();
  const { seek, loop } = usePlayer();
  const pct = (t) => `${(t / duration) * 100}%`;

  return (
    <div className="flex w-full items-center gap-2 text-[11px] tabular-nums text-muted">
      <span className="w-10 text-right">{formatTime(currentTime)}</span>
      <div className="relative flex flex-1 items-center">
        <input type="range" min={0} max={duration || 0} step={0.1} value={Math.min(currentTime, duration || 0)}
          onChange={(e) => seek(Number(e.target.value))} disabled={disabled || !duration}
          className="h-1 w-full" aria-label="Seek" />
        {/* Riyaz loop: the A-B part is marked on the bar. */}
        {duration > 0 && loop.a !== null && (
          <span className="pointer-events-none absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-amber-300/70"
            style={{ left: pct(loop.a), width: loop.b !== null ? `calc(${pct(loop.b)} - ${pct(loop.a)})` : '3px' }}
            aria-hidden="true" />
        )}
      </div>
      <span className="w-10">{formatTime(duration)}</span>
    </div>
  );
}
