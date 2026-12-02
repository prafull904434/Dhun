import { useCallback, useRef, useState } from 'react';
import { FiSliders } from 'react-icons/fi';
import { usePlayer } from '../context/PlayerContext';
import { useDismiss } from '../hooks/useDismiss';
import { formatTime } from '../utils/format';

const SPEEDS = [0.5, 0.75, 1, 1.25];

/**
 * Riyaz Mode - for people learning a song (singing, guitar, keyboard).
 * Slow the song down without changing its pitch, and repeat one part (A -> B) again and again.
 */
export default function RiyazPanel() {
  const { currentSong, playbackRate, setPlaybackRate, loop, setLoopPoint, clearLoop } = usePlayer();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const loopOn = loop.a !== null && loop.b !== null;
  const active = playbackRate !== 1 || loop.a !== null;

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)} disabled={!currentSong}
        className={`relative inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition
          disabled:cursor-not-allowed disabled:opacity-40
          ${active || open ? 'border-amber-300 text-amber-300' : 'border-line text-muted hover:border-muted hover:text-white'}`}
        aria-haspopup="dialog" aria-expanded={open} aria-label="Riyaz mode"
        title={currentSong ? 'Riyaz mode: practise this song' : 'Play a song to use Riyaz mode'}>
        <FiSliders />
        Riyaz
        {active && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-300" aria-hidden="true" />}
      </button>

      {open && (
        <div role="dialog" aria-label="Riyaz mode"
          className="absolute bottom-12 left-1/2 z-40 w-72 -translate-x-1/2 rounded-xl border border-line bg-raised p-4 shadow-2xl">
          <p className="font-bold">Riyaz mode</p>
          <p className="mt-0.5 text-xs text-muted">Practise a song: slow it down or repeat one part.</p>

          <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Speed</p>
          <div className="grid grid-cols-4 gap-1.5">
            {SPEEDS.map((speed) => (
              <button key={speed} type="button" onClick={() => setPlaybackRate(speed)} aria-pressed={playbackRate === speed}
                className={`rounded-lg py-1.5 text-sm font-semibold transition
                  ${playbackRate === speed ? 'bg-amber-300 text-base' : 'bg-surface hover:bg-line'}`}>
                {speed}x
              </button>
            ))}
          </div>

          <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Loop a part</p>
          <div className="grid grid-cols-2 gap-1.5">
            <button type="button" onClick={() => setLoopPoint('a')} className="rounded-lg bg-surface py-2 text-sm hover:bg-line">
              Start (A) <span className="block text-xs tabular-nums text-amber-300">{loop.a === null ? '—' : formatTime(loop.a)}</span>
            </button>
            <button type="button" onClick={() => setLoopPoint('b')} disabled={loop.a === null}
              className="rounded-lg bg-surface py-2 text-sm hover:bg-line disabled:opacity-40">
              End (B) <span className="block text-xs tabular-nums text-amber-300">{loop.b === null ? '—' : formatTime(loop.b)}</span>
            </button>
          </div>
          <p className="mt-2 text-xs text-muted">
            {loopOn
              ? `Repeating ${formatTime(loop.a)} – ${formatTime(loop.b)}.`
              : 'While the song plays, press A where the line starts and B where it ends.'}
          </p>
          {(loop.a !== null || playbackRate !== 1) && (
            <button type="button" onClick={() => { clearLoop(); setPlaybackRate(1); }}
              className="mt-3 w-full rounded-lg border border-line py-1.5 text-sm hover:border-muted">
              Reset
            </button>
          )}
        </div>
      )}
    </div>
  );
}
