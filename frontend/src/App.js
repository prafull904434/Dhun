import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Bottom from './components/Bottom';
import PrivateCom, { AdminRoute, PublicOnly } from './components/PrivateCom';
import SideBar from './components/SideBar';
import TopBar from './components/TopBar';
import AddSong from './pages/AddSong';
import ArtistPage from './pages/ArtistPage';
import Artists from './pages/Artists';
import Library from './pages/Library';
import LikedSong from './pages/LikedSong';
import Login from './pages/Login';
import MainScreen from './pages/MainScreen';
import Memories from './pages/Memories';
import PlaylistPage from './pages/PlaylistPage';
import Search from './pages/Search';
import SignUp from './pages/SignUp';

/**
 * Sidebar and music bar are always mounted. React Router only swaps the page inside <Outlet />,
 * so the player (and the music) keeps going when the user changes pages.
 */
function AppLayout() {
  return (
    <div className="flex h-full flex-col bg-base">
      <div className="flex min-h-0 flex-1">
        <SideBar />
        <main className="m-0 min-w-0 flex-1 overflow-y-auto bg-surface md:my-2 md:mr-2 md:rounded-xl">
          <TopBar />
          <div className="px-4 pb-10 pt-2 md:px-8">
            <Outlet />
          </div>
        </main>
      </div>
      <Bottom />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/signup" element={<PublicOnly><SignUp /></PublicOnly>} />

      <Route element={<PrivateCom><AppLayout /></PrivateCom>}>
        <Route path="/home" element={<MainScreen />} />
        <Route path="/search" element={<Search />} />
        <Route path="/library" element={<Library />} />
        <Route path="/library/playlist/:id" element={<PlaylistPage />} />
        <Route path="/liked" element={<LikedSong />} />
        <Route path="/artist" element={<Artists />} />
        <Route path="/artist/:id" element={<ArtistPage />} />
        <Route path="/memories" element={<Memories />} />
        <Route path="/admin/songs" element={<AdminRoute><AddSong /></AdminRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}
