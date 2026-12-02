import { useCallback, useEffect, useRef, useState } from 'react';
import { FiFeather, FiX } from 'react-icons/fi';
import { errorMessage } from '../api/client';
import { memoryApi } from '../api/dhunApi';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/format';

const MAX_LENGTH = 500;

/**
 * Song Memories: write what the current song reminds you of.
 * A dot on the button tells you that you already have memories with this song.
 */
export default function MemoryButton({ song }) {
  const toast = useToast();
  const [memories, setMemories] = useState([]);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    let active = true;
    setMemories([]);
    memoryApi.forSong(song.id).then((list) => { if (active) setMemories(list); }).catch(() => { /* just no dot */ });
    return () => { active = false; };
  }, [song.id]);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  const save = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      const memory = await memoryApi.create(song.id, trimmed);
      setMemories((list) => [memory, ...list]);
      setText('');
      toast.success('Memory saved');
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't save your memory."));
    } finally {
      setSaving(false);
    }
  };

  const count = memories.length;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="icon-btn relative shrink-0"
        aria-label={count ? `Memories with ${song.title} (${count})` : `Add a memory to ${song.title}`}
        title={count ? `You have ${count} ${count === 1 ? 'memory' : 'memories'} with this song` : 'Add a memory'}>
        <FiFeather />
        {count > 0 && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-300" aria-hidden="true" />}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
          onMouseDown={(e) => { if (!dialogRef.current?.contains(e.target)) close(); }}>
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="memory-title"
            className="flex max-h-[85vh] w-full max-w-md flex-col rounded-2xl border border-line bg-raised shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-line p-5">
              <div className="min-w-0">
                <h2 id="memory-title" className="text-lg font-bold">What does this song remind you of?</h2>
                <p className="truncate text-sm text-muted">{song.title} · {song.artist}</p>
              </div>
              <button type="button" className="icon-btn -mr-2 -mt-1" onClick={close} aria-label="Close"><FiX /></button>
            </div>

            <form onSubmit={save} className="p-5">
              <textarea autoFocus rows={3} maxLength={MAX_LENGTH} value={text} onChange={(e) => setText(e.target.value)}
                placeholder="A person, a place, a moment…" aria-label="Your memory"
                className="input resize-none" />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs tabular-nums text-muted">{text.length}/{MAX_LENGTH}</span>
                <button type="submit" className="btn-primary" disabled={saving || !text.trim()}>
                  {saving ? 'Saving…' : 'Save memory'}
                </button>
              </div>
            </form>

            {count > 0 && (
              <ul className="flex flex-col gap-3 overflow-y-auto border-t border-line p-5">
                {memories.map((m) => (
                  <li key={m.id} className="rounded-lg bg-surface p-3">
                    <p className="whitespace-pre-wrap break-words text-sm">{m.text}</p>
                    <p className="mt-1 text-xs text-muted">{formatDate(m.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}
