import { NavLink, useNavigate } from 'react-router-dom';
import { FiLogOut } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { navItemsFor } from './SideBar';

export default function TopBar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const initial = (user?.name || '?').trim().charAt(0).toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur">
      <div className="flex items-center justify-end gap-3 px-4 py-3 md:px-8">
        <div className="flex items-center gap-2 rounded-full bg-raised py-1 pl-1 pr-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-sm font-bold" aria-hidden="true">
            {initial}
          </span>
          <span className="max-w-[10rem] truncate text-sm font-semibold">{user?.name}</span>
        </div>
        <button type="button" onClick={handleLogout} className="btn-ghost py-1.5">
          <FiLogOut /> <span className="hidden sm:inline">Log out</span>
        </button>
      </div>

      {/* Phones: the sidebar is hidden, so show the main links here. */}
      <nav className="flex gap-1 overflow-x-auto px-4 pb-3 md:hidden" aria-label="Main">
        {navItemsFor(isAdmin).map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold
            ${isActive ? 'bg-white text-base' : 'bg-raised text-white'}`}>
            <Icon /> {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
