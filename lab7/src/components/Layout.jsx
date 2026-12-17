import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import { baseApi } from '../api/baseApi';

export default function Layout() {
  const token = useSelector((s) => s.auth.token);
  const userId = useSelector((s) => s.auth.userId);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    navigate('/login');
  };

  return (
    <>
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="brand">💡 Лайк за мысль</Link>
          <div className="links">
            {token ? (
              <>
                <Link to="/">Идеи</Link>
                <Link to="/ideas/new">+ Идея</Link>
                <span>ID: {userId}</span>
                <button className="btn-link" onClick={handleLogout}>Выйти</button>
              </>
            ) : (
              <Link to="/login">Войти</Link>
            )}
          </div>
        </div>
      </nav>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}