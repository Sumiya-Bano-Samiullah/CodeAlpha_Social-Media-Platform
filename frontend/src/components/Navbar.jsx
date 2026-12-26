import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const searchState = useState('');
  const search = searchState[0];
  const setSearch = searchState[1];

  const resultsState = useState([]);
  const results = resultsState[0];
  const setResults = resultsState[1];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = async (e) => {
    const val = e.target.value;
    setSearch(val);
    if (!val.trim()) {
      setResults([]);
      return;
    }
    try {
      const res = await API.get(`/users/search?q=${val}`);
      setResults(res.data);
    } catch (err) {
      console.error('Search error', err);
    }
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/">CodeAlpha Social</Link>
      </div>

      {user && (
        <div className="nav-search">
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={handleSearch}
          />
          {results.length > 0 && (
            <div className="search-dropdown">
              {results.map((u) => (
                <Link
                  key={u.user_id}
                  to={`/profile/${u.user_id}`}
                  onClick={() => {
                    setSearch('');
                    setResults([]);
                  }}
                >
                  {u.user_name}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="nav-links">
        <Link to="/">Home</Link>
        {user ? (
          <>
            <Link to="/profile">Profile</Link>
            <span className="nav-user">Hi, {user.name}</span>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
