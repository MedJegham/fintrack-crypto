import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';
import { useTheme } from '../context/ThemeContext';

function Sidebar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <h2 className="logo">FinTrack Crypto</h2>
      <nav>
        <NavLink to="/" end>Tableau de bord</NavLink>
        <NavLink to="/portfolios">Mes portefeuilles</NavLink>
        <NavLink to="/cryptos">Cryptomonnaies</NavLink>
        <NavLink to="/transactions">Transactions</NavLink>
        <NavLink to="/profile">Profil</NavLink>
        {/* Lien visible seulement pour un administrateur */}
        {user.role === 'admin' && <NavLink to="/admin">Administration</NavLink>}
      </nav>
      <div className="sidebar-footer">
        <p>{user.name}</p>
        <button className="btn-side" onClick={toggleTheme}>
          {theme === 'light' ? 'Thème sombre' : 'Thème clair'}
        </button>
        <button className="btn-side" onClick={handleLogout}>Déconnexion</button>
      </div>
    </aside>
  );
}

export default Sidebar;
