import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode, Mousewheel } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/free-mode';
import MusicCard from './MusicCard';

/** Horizontal, swipeable row of songs. Playing a song queues the whole row. */
export default function MusicSwiper({ songs }) {
  return (
    <Swiper modules={[FreeMode, Mousewheel]} slidesPerView="auto" spaceBetween={12} freeMode
      mousewheel={{ forceToAxis: true }} className="!overflow-visible md:!overflow-hidden">
      {songs.map((song) => (
        <SwiperSlide key={song.id}>
          <MusicCard song={song} list={songs} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
