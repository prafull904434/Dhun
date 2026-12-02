import { artistApi } from '../api/dhunApi';
import FavArt from '../components/FavArt';
import { ErrorState, SectionTitle, Spinner } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';

export default function Artists() {
  const { favoriteArtistIds } = useAuth();
  const artists = useApi(() => artistApi.all(), []);

  const all = artists.data ?? [];
  const favorites = all.filter((a) => favoriteArtistIds.has(a.id));

  return (
    <div className="flex flex-col gap-10 pt-2">
      {artists.loading && !artists.data && <Spinner />}
      {artists.error && <ErrorState message={artists.error} onRetry={artists.reload} />}

      {artists.data && (
        <>
          <section>
            <SectionTitle>Your favorite artists</SectionTitle>
            {favorites.length === 0 ? (
              <p className="text-sm text-muted">Tap the heart on an artist below to add them here and to your Home page.</p>
            ) : (
              <div className="flex flex-wrap gap-1">
                {favorites.map((artist) => <FavArt key={artist.id} artist={artist} showFavorite />)}
              </div>
            )}
          </section>
          <section>
            <SectionTitle>All artists</SectionTitle>
            <div className="flex flex-wrap gap-1">
              {all.map((artist) => <FavArt key={artist.id} artist={artist} showFavorite />)}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
