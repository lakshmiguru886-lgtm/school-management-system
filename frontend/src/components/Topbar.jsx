import { useNavigate } from 'react-router-dom';
import './Topbar.css';

function Topbar() {
  const navigate = useNavigate();
  let user = {};

  try {
    user = JSON.parse(localStorage.getItem('user') || '{}');
  } catch {
    user = {};
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <header className="topbar">
      <div>
        <p className="topbar-eyebrow">SCHOOL ADMINISTRATION</p>
        <p className="topbar-welcome">Welcome back{user.name ? `, ${user.name}` : ''}</p>
      </div>
      <button className="logout-button" onClick={handleLogout} type="button">
        Log out
      </button>
    </header>
  );
}

export default Topbar;
