import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

// Structure commune : menu à gauche, page courante à droite
function RootLayout() {
  return (
    <div className="layout">
      <Sidebar />
      <main className="content">
        {/* Outlet est remplacé par la page qui correspond à l'URL */}
        <Outlet />
      </main>
    </div>
  );
}

export default RootLayout;
