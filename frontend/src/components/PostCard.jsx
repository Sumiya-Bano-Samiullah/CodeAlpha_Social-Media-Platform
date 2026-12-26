import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const PostCard = ({ post, onPostUpdated }) => {
  const { user } = useContext(AuthContext);
  const likesState = useState(post.like_count || 0);
  const likes = likesState[0];
  const setLikes = likesState[1];

  const commentTextState = useState('');
  const commentText = commentTextState[0];
  const setCommentText = commentTextState[1];

  const showLikersState = useState(false);
  const showLikers = showLikersState[0];
  const setShowLikers = showLikersState[1];

  const postId = post.post_id;
  const likers = post.likers || [];

  const handleLike = async () => {
    try {
      const res = await API.post(`/posts/${postId}/like`);
      if (res.data.message === 'Post liked') {
        setLikes(likes + 1);
      } else {
        setLikes(likes - 1);
      }
      if (onPostUpdated) onPostUpdated();
    } catch (err) {
      console.error('Failed to like post', err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await API.post(`/posts/${postId}/comment`, { comment_text: commentText });
      setCommentText('');
      if (onPostUpdated) onPostUpdated();
    } catch (err) {
      console.error('Failed to add comment', err);
    }
  };

  return (
    <div className="post-card">
      <div className="post-header">
        <Link to={`/profile/${post.user_id}`} className="post-author-link">
          <strong>{post.user_name || 'User'}</strong>
        </Link>
        {post.post_created_at && (
          <span className="post-date">
            {new Date(post.post_created_at).toLocaleDateString()}
          </span>
        )}
      </div>

      <p className="post-content">{post.post_content}</p>

      {post.post_image_url && (
        <img
          src={`http://localhost:5000${post.post_image_url}`}
          alt="Post"
          className="post-image"
        />
      )}

      <div className="post-actions">
        <button onClick={handleLike} className="btn-like">
          Like ({likes})
        </button>

        {likers.length > 0 && (
          <span
            className="liked-by-text"
            onClick={() => setShowLikers(!showLikers)}
          >
            Liked by <strong>{likers[0].user_name}</strong>
            {likers.length > 1 && ` and ${likers.length - 1} other${likers.length > 2 ? 's' : ''}`}
          </span>
        )}
      </div>

      {/* Click karne par sab likers ke clickable naam dikhayein */}
      {showLikers && likers.length > 0 && (
        <div className="likers-box">
          <small>Liked by: </small>
          {likers.map((l, index) => (
            <span key={l.user_id}>
              <Link to={`/profile/${l.user_id}`} className="liker-link">
                {l.user_name}
              </Link>
              {index < likers.length - 1 ? ', ' : ''}
            </span>
          ))}
        </div>
      )}

      {/* Comments Section (Comment karne wale ke clickable naam ke sath) */}
      <div className="comments-section">
        {post.comments && post.comments.length > 0 && (
          <div className="comments-list">
            {post.comments.map((c) => (
              <p key={c.comment_id} className="comment-item">
                <Link to={`/profile/${c.user_id}`} className="liker-link">
                  <strong>{c.user_name}</strong>
                </Link>
                : {c.comment_text}
              </p>
            ))}
          </div>
        )}

        {user && (
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <input
              type="text"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit" className="btn-comment">Post</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default PostCard;
