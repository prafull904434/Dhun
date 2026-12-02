import { usePlayer } from '../context/PlayerContext';
import { SectionTitle } from './Status';
import MusicSwiper from './musicSwiper';

/** "Recently played" row on the dashboard. Hidden for new users. */
export default function RecentSongs() {
  const { recent } = usePlayer();
  if (recent.length === 0) return null;
  return (
    <section>
      <SectionTitle>Recently played</SectionTitle>
      <MusicSwiper songs={recent} />
    </section>
  );
}
