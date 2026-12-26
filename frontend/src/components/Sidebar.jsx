import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null; // Agar user login nahi hai to sidebar nahi dikhega

  return (
    <aside className="sidebar">
      <div className="sidebar-user">
        <h4>{user.name || user.username}</h4>
        <p>{user.email}</p>
      </div>

      <ul className="sidebar-menu">
        <li>
          <Link to="/">Home Feed</Link>
        </li>
        <li>
          <Link to="/profile">My Profile</Link>
        </li>
        <li>
          <button onClick={handleLogout} className="sidebar-logout">
            Logout
          </button>
        </li>
      </ul>
    </aside>
  );
};

export default Sidebar;
