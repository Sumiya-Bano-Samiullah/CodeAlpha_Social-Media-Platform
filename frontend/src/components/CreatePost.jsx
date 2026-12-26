import { useState, useContext } from 'react';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const CreatePost = ({ onPostCreated }) => {
  const { user } = useContext(AuthContext);
  const [content, setContent] = useState('');
  const imageState = useState(null);
  const image = imageState[0];
  const setImage = imageState[1];
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('');

  if (!user) return null; // Sirf logged-in user hi post bana sakta hai

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !image) return;

    setLoading(true);
    setError('');

    try {
      // Image upload ke liye FormData zaroori hota hai
      const formData = new FormData();
      formData.append('content', content);
      if (image) {
        formData.append('image', image);
      }

      await API.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setContent('');
      setImage(null);
      e.target.reset(); // File input clear karne ke liye
      if (onPostCreated) onPostCreated(); // Feed refresh karne ke liye
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post-card">
      <h3>Create a Post</h3>
      {error && <p className="error-msg">{error}</p>}
      <form onSubmit={handleSubmit} className="create-post-form">
        <textarea
          rows="3"
          placeholder={`What's on your mind, ${user.name || user.username}?`}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="create-post-actions">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;
