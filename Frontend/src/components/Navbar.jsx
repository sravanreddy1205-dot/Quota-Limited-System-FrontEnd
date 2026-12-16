import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="navbar">
      <strong>Quota Request Manager</strong>
      {user && (
        <div className="nav-right">
          <span className="muted">
            {user.name} <span className={`badge ${user.role === 'ADMIN' ? 'admin' : 'user'}`}>{user.role}</span>
          </span>
          <button
            className="btn ghost"
            onClick={() => {
              logout();
              nav('/login');
            }}
          >
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
