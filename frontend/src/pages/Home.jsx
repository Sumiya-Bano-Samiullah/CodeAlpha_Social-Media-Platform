import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';

const Home = () => {
  const { user } = useContext(AuthContext);

  const postsState = useState([]);
  const posts = postsState[0];
  const setPosts = postsState[1];

  const loadingState = useState(true);
  const loading = loadingState[0];
  const setLoading = loadingState[1];

  const errorState = useState('');
  const error = errorState[0];
  const setError = errorState[1];

  const fetchPosts = async () => {
    try {
      const res = await API.get('/posts');
      setPosts(res.data);
    } catch (err) {
      setError('Failed to load posts. Make sure your backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchPosts();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="container">
        <div className="private-box">
          <h3>Welcome to CodeAlpha Social</h3>
          <p style={{ margin: '0.75rem 0' }}>Please login or create an account to see posts from people you follow.</p>
          <Link to="/login" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  if (loading) return <div className="container"><p>Loading posts...</p></div>;
  if (error) return <div className="container"><p className="error-msg">{error}</p></div>;

  return (
    <div className="container">
      <CreatePost onPostCreated={fetchPosts} />
      <h2>Latest Posts</h2>
      {posts.length === 0 ? (
        <p className="empty-msg">No posts yet. Create a post or follow people to see their updates!</p>
      ) : (
        <div className="posts-feed">
          {posts.map((post) => (
            <PostCard key={post.post_id} post={post} onPostUpdated={fetchPosts} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
