import { NavLink } from 'react-router-dom';
import { FiFeather, FiHome, FiSearch, FiUploadCloud, FiUsers } from 'react-icons/fi';
import { MdLibraryMusic } from 'react-icons/md';
import { FaHeart } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import Cover from './Cover';
import Logo from './Logo';

export const NAV_ITEMS = [
  { to: '/home', label: 'Home', icon: FiHome },
  { to: '/search', label: 'Search', icon: FiSearch },
  { to: '/library', label: 'Library', icon: MdLibraryMusic },
  { to: '/liked', label: 'Liked Songs', icon: FaHeart },
  { to: '/artist', label: 'Artists', icon: FiUsers },
  { to: '/memories', label: 'Memories', icon: FiFeather },
  { to: '/admin/songs', label: 'Add Songs', icon: FiUploadCloud, adminOnly: true },
];

export const navItemsFor = (isAdmin) => NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

/** Always-visible left sidebar (desktop). It stays mounted while pages change. */
export default function SideBar() {
  const { recent, currentSong, playSong } = usePlayer();
  const { isAdmin } = useAuth();

  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-2 p-2 md:flex lg:w-72">
      <nav className="rounded-xl bg-surface px-3 py-4" aria-label="Main">
        <div className="mb-2 px-1"><Logo className="h-20" /></div>
        <ul className="flex flex-col gap-1">
          {navItemsFor(isAdmin).map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} className={({ isActive }) =>
                `flex items-center gap-4 rounded-lg px-3 py-2.5 text-sm font-semibold transition
                ${isActive ? 'bg-raised text-white' : 'text-muted hover:text-white'}`}>
                <Icon className="text-lg" /> {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <section className="flex min-h-0 flex-1 flex-col rounded-xl bg-surface py-4" aria-label="Recently played">
        <h2 className="px-6 pb-3 text-xs font-semibold uppercase tracking-wider text-muted">Recently played</h2>
        {recent.length === 0 ? (
          <p className="px-6 text-sm text-muted">Songs you play will show up here.</p>
        ) : (
          <ul className="min-h-0 flex-1 overflow-y-auto px-3">
            {recent.map((song) => (
              <li key={song.id}>
                <button type="button" onClick={() => playSong(song, recent)}
                  className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-raised">
                  <Cover src={song.coverImageUrl} alt="" className="h-10 w-10 shrink-0" />
                  <span className="min-w-0">
                    <span className={`block truncate text-sm font-medium ${currentSong?.id === song.id ? 'text-brand-hover' : ''}`}>
                      {song.title}
                    </span>
                    <span className="block truncate text-xs text-muted">{song.artist}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}
