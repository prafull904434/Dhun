import { FaPlay } from 'react-icons/fa';
import { FiFeather, FiTrash2 } from 'react-icons/fi';
import { errorMessage } from '../api/client';
import { memoryApi } from '../api/dhunApi';
import Cover from '../components/Cover';
import { EmptyState, ErrorState, Spinner } from '../components/Status';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import { useApi } from '../hooks/useApi';
import { formatDate } from '../utils/format';

/** The user's music diary: every memory they wrote, newest first. */
export default function Memories() {
  const { playSong } = usePlayer();
  const toast = useToast();
  const memories = useApi(() => memoryApi.list(), []);

  // Optimistic delete: the card disappears at once and comes back if the server says no.
  const remove = async (memory) => {
    const before = memories.data;
    memories.setData((list) => list.filter((m) => m.id !== memory.id));
    try {
      await memoryApi.remove(memory.id);
    } catch (err) {
      memories.setData(before);
      toast.error(errorMessage(err, "Couldn't delete the memory."));
    }
  };

  return (
    <div className="flex flex-col gap-6 pt-2">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Memories</h1>
        <p className="mt-1 text-sm text-muted">The moments your songs remind you of. Only you can see them.</p>
      </header>

      {memories.loading && !memories.data && <Spinner />}
      {memories.error && <ErrorState message={memories.error} onRetry={memories.reload} />}

      {memories.data?.length === 0 && (
        <EmptyState icon={FiFeather} title="No memories yet">
          Play a song and tap the feather in the player to write what it reminds you of.
        </EmptyState>
      )}

      {memories.data?.length > 0 && (
        <ol className="relative flex max-w-3xl flex-col gap-4 border-l border-line pl-6">
          {memories.data.map((m) => (
            <li key={m.id} className="relative">
              <span className="absolute -left-[29px] top-5 h-2.5 w-2.5 rounded-full bg-amber-300" aria-hidden="true" />
              <article className="flex gap-4 rounded-xl bg-raised p-4">
                <button type="button" onClick={() => playSong(m.song)} className="group relative shrink-0"
                  aria-label={`Play ${m.song.title}`}>
                  <Cover src={m.song.coverImageUrl} alt="" className="h-16 w-16" />
                  <span className="absolute inset-0 flex items-center justify-center rounded-md bg-black/50 opacity-0 transition group-hover:opacity-100">
                    <FaPlay />
                  </span>
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted">
                    {formatDate(m.createdAt)} · <span className="font-semibold text-white">{m.song.title}</span> · {m.song.artist}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap break-words">{m.text}</p>
                </div>
                <button type="button" className="icon-btn shrink-0 hover:text-red-400" onClick={() => remove(m)}
                  aria-label="Delete memory" title="Delete"><FiTrash2 /></button>
              </article>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
