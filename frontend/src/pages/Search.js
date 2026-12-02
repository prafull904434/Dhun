import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiX } from 'react-icons/fi';
import { errorMessage } from '../api/client';
import { searchApi } from '../api/dhunApi';
import FavArt from '../components/FavArt';
import { SongList } from '../components/SongRow';
import { EmptyState, ErrorState, SectionTitle, Spinner } from '../components/Status';
import { useDebounce } from '../hooks/useDebounce';

// Short-term cache of recent searches: going back to a query does not call the API again.
const CACHE_TTL_MS = 2 * 60 * 1000;
const CACHE_MAX = 30;
const cache = new Map();

function readCache(key) {
  const hit = cache.get(key);
  if (!hit || Date.now() - hit.time > CACHE_TTL_MS) return null;
  return hit.data;
}

function writeCache(key, data) {
  cache.delete(key);
  cache.set(key, { data, time: Date.now() });
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value); // drop the oldest
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [input, setInput] = useState(params.get('q') ?? '');
  const query = useDebounce(input.trim(), 400); // only search after the user stops typing
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  // Keep the query in the URL, so Back and refresh keep the search.
  useEffect(() => {
    setParams(query ? { q: query } : {}, { replace: true });
  }, [query, setParams]);

  useEffect(() => {
    setError(null);
    if (!query) {
      setResult(null);
      setLoading(false);
      return undefined;
    }
    const key = query.toLowerCase();
    const cached = readCache(key);
    if (cached) {
      setResult(cached);
      setLoading(false);
      return undefined;
    }

    // Cancel the old request if the user types again before it finishes.
    const controller = new AbortController();
    setLoading(true);
    searchApi.search(query, controller.signal)
      .then((data) => {
        writeCache(key, data);
        setResult(data);
        setLoading(false);
      })
      .catch((e) => {
        if (axios.isCancel(e)) return;
        setError(errorMessage(e));
        setLoading(false);
      });
    return () => controller.abort();
  }, [query, attempt]);

  const external = result?.externalSongs ?? [];
  const nothingFound = result && result.songs.length === 0 && result.artists.length === 0 && external.length === 0;
  const externalDown = result && result.songs.length === 0 && result.externalAvailable === false;

  return (
    <div className="flex flex-col gap-8 pt-2">
      <div className="relative max-w-xl">
        <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-muted" />
        <input type="search" autoFocus value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="What do you want to listen to?" aria-label="Search songs and artists"
          className="w-full rounded-full border border-line bg-raised py-3 pl-12 pr-12 text-sm text-white placeholder:text-muted focus:border-brand focus:outline-none" />
        {input && (
          <button type="button" onClick={() => setInput('')} className="icon-btn absolute right-1.5 top-1/2 -translate-y-1/2" aria-label="Clear search">
            <FiX />
          </button>
        )}
      </div>

      {!query && (
        <EmptyState icon={FiSearch} title="Search Dhun">Find songs by title, or search for an artist.</EmptyState>
      )}
      {loading && !result && <Spinner label="Searching" />}
      {error && <ErrorState message={error} onRetry={() => setAttempt((n) => n + 1)} />}
      {query && nothingFound && !loading && (
        <EmptyState title={`No results for "${query}"`}>
          {externalDown
            ? 'Not on Dhun yet, and online search (iTunes) could not be reached from this network.'
            : 'Check the spelling, or try another song or artist.'}
        </EmptyState>
      )}

      {query && result && !nothingFound && (
        <div className={`flex flex-col gap-8 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          {result.artists.length > 0 && (
            <section>
              <SectionTitle>Artists</SectionTitle>
              <div className="flex flex-wrap gap-1">
                {result.artists.map((artist) => <FavArt key={artist.id} artist={artist} showFavorite />)}
              </div>
            </section>
          )}
          {result.songs.length > 0 && (
            <section>
              <SectionTitle>Songs</SectionTitle>
              <SongList songs={result.songs} />
            </section>
          )}
          {external.length > 0 && (
            <section>
              <SectionTitle>From iTunes</SectionTitle>
              <p className="-mt-2 mb-4 text-sm text-muted">
                &ldquo;{query}&rdquo; isn&apos;t on Dhun yet. Here are 30-second previews from the iTunes catalog.
              </p>
              <SongList songs={external} />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
