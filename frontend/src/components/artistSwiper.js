import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode, Mousewheel } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/free-mode';
import FavArt from './FavArt';

export default function ArtistSwiper({ artists }) {
  return (
    <Swiper modules={[FreeMode, Mousewheel]} slidesPerView="auto" spaceBetween={4} freeMode
      mousewheel={{ forceToAxis: true }} className="!overflow-visible md:!overflow-hidden">
      {artists.map((artist) => (
        <SwiperSlide key={artist.id}>
          <FavArt artist={artist} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
