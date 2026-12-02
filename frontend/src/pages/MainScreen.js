import { Link } from 'react-router-dom';
import { artistApi, songApi } from '../api/dhunApi';
import ArtistSwiper from '../components/artistSwiper';
import MusicSwiper from '../components/musicSwiper';
import RecentSongs from '../components/RecentSongs';
import { ErrorState, SectionTitle, Spinner } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { greeting } from '../utils/format';

/** Dashboard: rows of artists and songs so there is something to play right away. */
export default function MainScreen() {
  const { user } = useAuth();
  const dashboard = useApi(async () => {
    const [favorites, artists, trending, songs] = await Promise.all([
      artistApi.favorites(), artistApi.all(), songApi.trending(), songApi.all(),
    ]);
    return { favorites, artists, trending, songs };
  }, []);

  const firstName = user?.name?.split(' ')[0];

  return (
    <div className="flex flex-col gap-10">
      <h1 className="pt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
        {greeting()}{firstName ? `, ${firstName}` : ''}
      </h1>

      {dashboard.loading && !dashboard.data && <Spinner />}
      {dashboard.error && <ErrorState message={dashboard.error} onRetry={dashboard.reload} />}

      {dashboard.data && (
        <>
          {dashboard.data.favorites.length > 0 ? (
            <section>
              <SectionTitle action={<Link to="/artist" className="text-sm font-semibold text-muted hover:text-white">Show all</Link>}>
                Your favorite artists
              </SectionTitle>
              <ArtistSwiper artists={dashboard.data.favorites} />
            </section>
          ) : (
            <section>
              <SectionTitle action={<Link to="/artist" className="text-sm font-semibold text-muted hover:text-white">Pick favorites</Link>}>
                Artists for you
              </SectionTitle>
              <ArtistSwiper artists={dashboard.data.artists} />
            </section>
          )}

          <RecentSongs />

          <section>
            <SectionTitle>Trending now</SectionTitle>
            <MusicSwiper songs={dashboard.data.trending} />
          </section>

          <section>
            <SectionTitle>Songs for you</SectionTitle>
            <MusicSwiper songs={dashboard.data.songs} />
          </section>
        </>
      )}
    </div>
  );
}
