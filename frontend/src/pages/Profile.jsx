import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import PostCard from '../components/PostCard';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const { userId } = useParams();

  const targetId = userId || user?.id;
  const isOwnProfile = user && String(user.id) === String(targetId);

  const profileState = useState(null);
  const profileData = profileState[0];
  const setProfileData = profileState[1];

  const loadingState = useState(true);
  const loading = loadingState[0];
  const setLoading = loadingState[1];

  const activeTabState = useState(null);
  const activeTab = activeTabState[0];
  const setActiveTab = activeTabState[1];

  // Edit Profile States
  const isEditingState = useState(false);
  const isEditing = isEditingState[0];
  const setIsEditing = isEditingState[1];

  const bioInputState = useState('');
  const bioInput = bioInputState[0];
  const setBioInput = bioInputState[1];

  const isPrivateInputState = useState(true);
  const isPrivateInput = isPrivateInputState[0];
  const setIsPrivateInput = isPrivateInputState[1];

  const fetchProfile = async () => {
    try {
      const res = await API.get(`/users/${targetId}`);
      setProfileData(res.data);
      setBioInput(res.data.user.user_bio || '');
      setIsPrivateInput(res.data.user.is_private === 1);
    } catch (err) {
      console.error('Profile error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (targetId) {
      setLoading(true);
      setActiveTab(null);
      setIsEditing(false);
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [targetId]);

  const handleFollowToggle = async () => {
    try {
      await API.post(`/users/${targetId}/follow`);
      fetchProfile();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  const handleRequestRespond = async (requesterId, action) => {
    try {
      await API.post(`/users/requests/${requesterId}`, { action });
      fetchProfile();
    } catch (err) {
      alert('Failed to respond');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await API.put('/users/profile', {
        bio: bioInput,
        is_private: isPrivateInput,
      });
      setIsEditing(false);
      fetchProfile();
    } catch (err) {
      alert('Failed to update profile');
    }
  };

  if (!targetId) return <div className="container"><p>Please login first.</p></div>;
  if (loading) return <div className="container"><p>Loading profile...</p></div>;
  if (!profileData) return <div className="container"><p className="error-msg">User not found.</p></div>;

  const { user: userInfo, followers, following, followStatus, pendingRequests, posts } = profileData;
  const isPublic = userInfo.is_private === 0;
  const canSeePosts = isOwnProfile || isPublic || followStatus === 'accepted';

  return (
    <div className="container">
      {/* Follow Requests Box */}
      {isOwnProfile && pendingRequests && pendingRequests.length > 0 && (
        <div className="requests-box">
          <h4>Follow Requests ({pendingRequests.length})</h4>
          {pendingRequests.map((reqUser) => (
            <div key={reqUser.user_id} className="request-item">
              <Link to={`/profile/${reqUser.user_id}`}><strong>{reqUser.user_name}</strong></Link>
              <div className="request-actions">
                <button onClick={() => handleRequestRespond(reqUser.user_id, 'accept')} className="btn-accept">Accept</button>
                <button onClick={() => handleRequestRespond(reqUser.user_id, 'reject')} className="btn-reject">Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-top">
          <div>
            <h2>
              {userInfo.user_name}{' '}
              <span className="privacy-badge">{isPublic ? '🌐 Public' : '🔒 Private'}</span>
            </h2>
            <p className="profile-email">{userInfo.user_email}</p>
          </div>

          {isOwnProfile ? (
            <button onClick={() => setIsEditing(!isEditing)} className="btn-primary">
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </button>
          ) : (
            user && (
              <button onClick={handleFollowToggle} className="btn-primary">
                {followStatus === 'none' && 'Follow'}
                {followStatus === 'pending' && 'Requested'}
                {followStatus === 'accepted' && 'Unfollow'}
              </button>
            )
          )}
        </div>

        {/* Edit Profile Form */}
        {isEditing ? (
          <form onSubmit={handleUpdateProfile} className="edit-profile-form">
            <label>Bio:</label>
            <textarea
              rows="2"
              placeholder="Write something about yourself..."
              value={bioInput}
              onChange={(e) => setBioInput(e.target.value)}
            />

            <div className="privacy-toggle">
              <label>Account Privacy:</label>
              <select
                value={isPrivateInput ? 'private' : 'public'}
                onChange={(e) => setIsPrivateInput(e.target.value === 'private')}
              >
                <option value="private">🔒 Private (Approve followers first)</option>
                <option value="public">🌐 Public (Anyone can see posts)</option>
              </select>
            </div>

            <button type="submit" className="btn-primary">Save Changes</button>
          </form>
        ) : (
          userInfo.user_bio && <p className="profile-bio">{userInfo.user_bio}</p>
        )}

        {/* Clickable Stats: Followers, Following, Posts */}
        <div className="profile-stats">
          <span
            className={`clickable-stat ${activeTab === 'followers' ? 'active-stat' : ''}`}
            onClick={() => setActiveTab(activeTab === 'followers' ? null : 'followers')}
          >
            <strong>{followers.length}</strong> Followers
          </span>

          <span
            className={`clickable-stat ${activeTab === 'following' ? 'active-stat' : ''}`}
            onClick={() => setActiveTab(activeTab === 'following' ? null : 'following')}
          >
            <strong>{following.length}</strong> Following
          </span>

          <span
            className={`clickable-stat ${activeTab === 'posts' ? 'active-stat' : ''}`}
            onClick={() => setActiveTab(activeTab === 'posts' ? null : 'posts')}
          >
            <strong>{posts.length}</strong> Posts
          </span>
        </div>
      </div>

      {/* Tab 1: Followers List */}
      {activeTab === 'followers' && (
        !canSeePosts ? (
          <div className="private-box">
            <h3>🔒 This Account is Private</h3>
            <p>Follow this account to see their followers, following, and posts.</p>
          </div>
        ) : (
          <div className="follow-list-card">
            <h3>Followers ({followers.length})</h3>
            {followers.length === 0 ? (
              <p className="empty-msg">No followers yet.</p>
            ) : (
              followers.map((u) => (
                <div key={u.user_id} className="follow-list-item">
                  <Link to={`/profile/${u.user_id}`}>{u.user_name}</Link>
                </div>
              ))
            )}
          </div>
        )
      )}

      {/* Tab 2: Following List */}
      {activeTab === 'following' && (
        !canSeePosts ? (
          <div className="private-box">
            <h3>🔒 This Account is Private</h3>
            <p>Follow this account to see their followers, following, and posts.</p>
          </div>
        ) : (
          <div className="follow-list-card">
            <h3>Following ({following.length})</h3>
            {following.length === 0 ? (
              <p className="empty-msg">Not following anyone yet.</p>
            ) : (
              following.map((u) => (
                <div key={u.user_id} className="follow-list-item">
                  <Link to={`/profile/${u.user_id}`}>{u.user_name}</Link>
                </div>
              ))
            )}
          </div>
        )
      )}

      {/* Tab 3: Posts Section */}
      {activeTab === 'posts' && (
        !canSeePosts ? (
          <div className="private-box">
            <h3>🔒 This Account is Private</h3>
            <p>Follow this account to see their followers, following, and posts.</p>
          </div>
        ) : (
          <>
            <h3>{isOwnProfile ? 'My Posts' : `${userInfo.user_name}'s Posts`} ({posts.length})</h3>
            {posts.length === 0 ? (
              <p className="empty-msg">No posts yet.</p>
            ) : (
              <div className="posts-feed">
                {posts.map((post) => (
                  <PostCard
                    key={post.post_id}
                    post={{ ...post, user_name: userInfo.user_name }}
                    onPostUpdated={fetchProfile}
                  />
                ))}
              </div>
            )}
          </>
        )
      )}
    </div>
  );
};

export default Profile;
