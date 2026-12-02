import { useEffect, useRef, useState } from 'react';
import { FiImage, FiMusic, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { errorMessage } from '../api/client';
import { adminApi, artistApi } from '../api/dhunApi';
import Cover from '../components/Cover';
import { EmptyState, ErrorState, SectionTitle, Spinner } from '../components/Status';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import { useApi } from '../hooks/useApi';
import { formatTime } from '../utils/format';

const MAX_AUDIO_MB = 20;
const MAX_IMAGE_MB = 5;
const AUDIO_ACCEPT = '.mp3,.m4a,.ogg,.wav,audio/mpeg,audio/mp4,audio/ogg,audio/wav';
const IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';
const EMPTY_FORM = { title: '', artist: '', album: '' };

/** "05 - Kesariya (Official).mp3" -> "Kesariya (Official)" as a starting title. */
function titleFromFileName(name) {
  return name.replace(/\.[^.]+$/, '').replace(/^\d+\s*[-_.]\s*/, '').replace(/[_]+/g, ' ').trim();
}

/** Reads the song length in the browser, so the admin does not have to type it. */
function readDuration(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    audio.preload = 'metadata';
    const done = (value) => { URL.revokeObjectURL(url); resolve(value); };
    audio.onloadedmetadata = () => done(Number.isFinite(audio.duration) ? Math.round(audio.duration) : null);
    audio.onerror = () => done(null);
    audio.src = url;
  });
}

/** Admin only: upload a song (audio + cover + details). Everyone can then find and play it. */
export default function AddSong() {
  const toast = useToast();
  const { playSong } = usePlayer();
  const uploaded = useApi(() => adminApi.uploadedSongs(), []);
  const artists = useApi(() => artistApi.all(), []);

  const [form, setForm] = useState(EMPTY_FORM);
  const [audio, setAudio] = useState(null);
  const [duration, setDuration] = useState(null);
  const [cover, setCover] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [progress, setProgress] = useState(null); // null = not uploading, 0..1 while uploading
  const [error, setError] = useState('');
  const audioInput = useRef(null);
  const coverInput = useRef(null);

  // Free the preview image URL when it changes or the page closes.
  useEffect(() => () => { if (coverPreview) URL.revokeObjectURL(coverPreview); }, [coverPreview]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const pickAudio = async (file) => {
    setError('');
    if (!file) return;
    if (file.size > MAX_AUDIO_MB * 1024 * 1024) {
      setError(`Audio file is too large (max ${MAX_AUDIO_MB} MB).`);
      return;
    }
    setAudio(file);
    setForm((f) => ({ ...f, title: f.title || titleFromFileName(file.name) }));
    setDuration(await readDuration(file));
  };

  const pickCover = (file) => {
    setError('');
    if (!file) return;
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setError(`Cover image is too large (max ${MAX_IMAGE_MB} MB).`);
      return;
    }
    setCover(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setAudio(null);
    setDuration(null);
    setCover(null);
    setCoverPreview(null);
    if (audioInput.current) audioInput.current.value = '';
    if (coverInput.current) coverInput.current.value = '';
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!audio) {
      setError('Choose an audio file first.');
      return;
    }
    setError('');
    setProgress(0);
    const data = new FormData();
    data.append('title', form.title.trim());
    data.append('artist', form.artist.trim());
    if (form.album.trim()) data.append('album', form.album.trim());
    if (duration) data.append('duration', String(duration));
    data.append('audio', audio);
    if (cover) data.append('cover', cover);

    try {
      const song = await adminApi.upload(data, setProgress);
      uploaded.setData((list) => [song, ...(list ?? [])]);
      toast.success(`"${song.title}" was added to Dhun`);
      reset();
      artists.reload(); // a new artist may have been created
    } catch (err) {
      setError(errorMessage(err, 'Upload failed. Please try again.'));
    } finally {
      setProgress(null);
    }
  };

  const remove = async (song) => {
    if (!window.confirm(`Delete "${song.title}" from Dhun for everyone?`)) return;
    const before = uploaded.data;
    uploaded.setData((list) => list.filter((s) => s.id !== song.id));
    try {
      await adminApi.remove(song.id);
      toast.success('Song deleted');
    } catch (err) {
      uploaded.setData(before);
      toast.error(errorMessage(err, "Couldn't delete the song."));
    }
  };

  const uploading = progress !== null;
  const canSubmit = audio && form.title.trim() && form.artist.trim() && !uploading;

  return (
    <div className="flex flex-col gap-8 pt-2">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Add songs</h1>
        <p className="mt-1 text-sm text-muted">Only admins can see this page. Songs you add are available to every listener.</p>
      </header>

      <form onSubmit={submit} className="grid max-w-4xl gap-6 rounded-2xl border border-line bg-raised p-5 md:grid-cols-[14rem_1fr] md:p-6">
        {/* Cover picker */}
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Cover image <span className="text-muted">(optional)</span></span>
          <button type="button" onClick={() => coverInput.current?.click()} disabled={uploading}
            className="group relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-surface text-muted transition hover:border-muted">
            {coverPreview
              ? <img src={coverPreview} alt="Cover preview" className="h-full w-full object-cover" />
              : <span className="flex flex-col items-center gap-2 text-sm"><FiImage className="text-3xl" />Choose image</span>}
          </button>
          <input ref={coverInput} type="file" accept={IMAGE_ACCEPT} className="hidden"
            onChange={(e) => pickCover(e.target.files?.[0])} />
          <span className="text-xs text-muted">JPG, PNG or WEBP, up to {MAX_IMAGE_MB} MB</span>
        </div>

        <div className="flex flex-col gap-4">
          {/* Audio picker */}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">Audio file</span>
            <button type="button" onClick={() => audioInput.current?.click()} disabled={uploading}
              className="flex items-center gap-3 rounded-lg border border-dashed border-line bg-surface px-4 py-4 text-left transition hover:border-muted">
              <FiMusic className="shrink-0 text-2xl text-brand-hover" />
              {audio ? (
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{audio.name}</span>
                  <span className="text-xs text-muted">
                    {(audio.size / (1024 * 1024)).toFixed(1)} MB{duration ? ` · ${formatTime(duration)}` : ''} · click to change
                  </span>
                </span>
              ) : (
                <span className="text-sm text-muted">Choose an MP3, M4A, OGG or WAV file (up to {MAX_AUDIO_MB} MB)</span>
              )}
            </button>
            <input ref={audioInput} type="file" accept={AUDIO_ACCEPT} className="hidden"
              onChange={(e) => pickAudio(e.target.files?.[0])} />
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Title
            <input className="input" maxLength={100} required value={form.title} onChange={update('title')}
              placeholder="Song title" disabled={uploading} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Artist
            <input className="input" maxLength={100} required value={form.artist} onChange={update('artist')}
              placeholder="e.g. Arijit Singh, Pritam" list="artist-names" disabled={uploading} />
            <datalist id="artist-names">
              {(artists.data ?? []).map((a) => <option key={a.id} value={a.name} />)}
            </datalist>
            <span className="text-xs font-normal text-muted">Separate several artists with commas. New artists are created automatically.</span>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>Album <span className="text-muted">(optional)</span></span>
            <input className="input" maxLength={100} value={form.album} onChange={update('album')}
              placeholder="Single" disabled={uploading} />
          </label>

          {error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}

          {uploading && (
            <div className="flex items-center gap-3" aria-live="polite">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface">
                <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
              <span className="w-12 text-right text-xs tabular-nums text-muted">{Math.round(progress * 100)}%</span>
            </div>
          )}

          <div className="flex gap-2">
            <button type="submit" className="btn-primary" disabled={!canSubmit}>
              <FiUploadCloud /> {uploading ? 'Uploading…' : 'Add song'}
            </button>
            {(audio || cover || form.title || form.artist) && !uploading && (
              <button type="button" className="btn-ghost" onClick={reset}>Clear</button>
            )}
          </div>
        </div>
      </form>

      <section className="max-w-4xl">
        <SectionTitle>Songs added by admins</SectionTitle>
        {uploaded.loading && !uploaded.data && <Spinner />}
        {uploaded.error && <ErrorState message={uploaded.error} onRetry={uploaded.reload} />}
        {uploaded.data?.length === 0 && (
          <EmptyState icon={FiUploadCloud} title="No songs added yet">Songs you upload will be listed here.</EmptyState>
        )}
        {uploaded.data?.length > 0 && (
          <ul className="flex flex-col">
            {uploaded.data.map((song) => (
              <li key={song.id} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-raised">
                <button type="button" onClick={() => playSong(song, uploaded.data)} className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  aria-label={`Play ${song.title}`}>
                  <Cover src={song.coverImageUrl} alt="" className="h-11 w-11 shrink-0" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{song.title}</span>
                    <span className="block truncate text-xs text-muted">{song.artist} · {song.album}</span>
                  </span>
                </button>
                <span className="hidden text-xs tabular-nums text-muted sm:block">{song.duration ? formatTime(song.duration) : ''}</span>
                <button type="button" className="icon-btn hover:text-red-400" onClick={() => remove(song)}
                  aria-label={`Delete ${song.title}`} title="Delete for everyone"><FiTrash2 /></button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
