const db = require('../config/db');

// 1. Search Users by Name
const searchUsers = async (req, res) => {
    try {
        const query = req.query.q || '';
        const [users] = await db.query(
            'SELECT user_id, user_name, user_bio, is_private FROM users WHERE user_name LIKE ? LIMIT 10',
            [`%${query}%`]
        );
        res.status(200).json(users);
    } catch (error) {
        console.error('Search Error:', error);
        res.status(500).json({ message: 'Search failed' });
    }
};

// 2. Get User Profile + Followers List + Pending Requests
const getUserProfile = async (req, res) => {
    try {
        const targetUserId = req.params.userId;
        const currentUserId = req.user.userId;

        const [users] = await db.query(
            'SELECT user_id, user_name, user_email, user_bio, is_private, user_created_at FROM users WHERE user_id = ?',
            [targetUserId]
        );
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });

        const targetUser = users[0];

        // Accepted Followers List
        const [followersList] = await db.query(`
            SELECT users.user_id, users.user_name 
            FROM followers 
            JOIN users ON followers.follower_id = users.user_id 
            WHERE followers.following_id = ? AND followers.status = 'accepted'
        `, [targetUserId]);

        // Accepted Following List
        const [followingList] = await db.query(`
            SELECT users.user_id, users.user_name 
            FROM followers 
            JOIN users ON followers.following_id = users.user_id 
            WHERE followers.follower_id = ? AND followers.status = 'accepted'
        `, [targetUserId]);

        // Follow status check ('none', 'pending', 'accepted')
        let followStatus = 'none';
        if (String(currentUserId) !== String(targetUserId)) {
            const [rel] = await db.query(
                'SELECT status FROM followers WHERE follower_id = ? AND following_id = ?',
                [currentUserId, targetUserId]
            );
            if (rel.length > 0) followStatus = rel[0].status;
        }

        // Pending Follow Requests (sirf apni profile par)
        let pendingRequests = [];
        if (String(currentUserId) === String(targetUserId)) {
            const [reqs] = await db.query(`
                SELECT users.user_id, users.user_name 
                FROM followers 
                JOIN users ON followers.follower_id = users.user_id 
                WHERE followers.following_id = ? AND followers.status = 'pending'
            `, [targetUserId]);
            pendingRequests = reqs;
        }

        // Posts tab dikhayein agar apni profile ho, account Public ho, ya request Accepted ho
        let userPosts = [];
        const isPublic = targetUser.is_private === 0;
        if (String(currentUserId) === String(targetUserId) || isPublic || followStatus === 'accepted') {
            const [posts] = await db.query(
                'SELECT * FROM posts WHERE user_id = ? ORDER BY post_created_at DESC',
                [targetUserId]
            );
            for (let post of posts) {
                const [comments] = await db.query(`
                    SELECT comments.comment_id, comments.comment_text, users.user_id, users.user_name
                    FROM comments
                    JOIN users ON comments.user_id = users.user_id
                    WHERE comments.post_id = ?
                    ORDER BY comments.comment_created_at ASC
                `, [post.post_id]);

                const [likers] = await db.query(`
                    SELECT users.user_id, users.user_name
                    FROM likes
                    JOIN users ON likes.user_id = users.user_id
                    WHERE likes.post_id = ?
                `, [post.post_id]);

                post.comments = comments;
                post.likers = likers;
            }
            userPosts = posts;
        }

        res.status(200).json({
            user: targetUser,
            followers: followersList,
            following: followingList,
            followStatus,
            pendingRequests,
            posts: userPosts
        });
    } catch (error) {
        console.error('Get Profile Error:', error);
        res.status(500).json({ message: 'Server error while fetching profile' });
    }
};

// 3. Follow / Request / Unfollow Toggle (Public vs Private ke hisab se)
const toggleFollow = async (req, res) => {
    try {
        const followerId = req.user.userId;
        const followingId = req.params.userId;

        if (String(followerId) === String(followingId)) {
            return res.status(400).json({ message: 'You cannot follow yourself' });
        }

        const [existing] = await db.query(
            'SELECT * FROM followers WHERE follower_id = ? AND following_id = ?',
            [followerId, followingId]
        );

        if (existing.length > 0) {
            await db.query(
                'DELETE FROM followers WHERE follower_id = ? AND following_id = ?',
                [followerId, followingId]
            );
            return res.status(200).json({ status: 'none', message: 'Unfollowed / Request cancelled' });
        } else {
            // Check karein target account public hai ya private
            const [target] = await db.query('SELECT is_private FROM users WHERE user_id = ?', [followingId]);
            const newStatus = (target.length > 0 && target[0].is_private === 0) ? 'accepted' : 'pending';

            await db.query(
                'INSERT INTO followers (follower_id, following_id, status) VALUES (?, ?, ?)',
                [followerId, followingId, newStatus]
            );
            return res.status(200).json({
                status: newStatus,
                message: newStatus === 'accepted' ? 'Followed user!' : 'Follow request sent!'
            });
        }
    } catch (error) {
        console.error('Follow Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// 4. Accept or Reject Follow Request
const respondFollowRequest = async (req, res) => {
    try {
        const myUserId = req.user.userId;
        const requesterId = req.params.requesterId;
        const { action } = req.body;

        if (action === 'accept') {
            await db.query(
                'UPDATE followers SET status = "accepted" WHERE follower_id = ? AND following_id = ?',
                [requesterId, myUserId]
            );
            return res.status(200).json({ message: 'Request accepted' });
        } else {
            await db.query(
                'DELETE FROM followers WHERE follower_id = ? AND following_id = ?',
                [requesterId, myUserId]
            );
            return res.status(200).json({ message: 'Request rejected' });
        }
    } catch (error) {
        console.error('Respond Request Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// 5. Update User Bio & Privacy (Public / Private)
const updateUserProfile = async (req, res) => {
    try {
        const myUserId = req.user.userId;
        const { bio, is_private } = req.body;

        await db.query(
            'UPDATE users SET user_bio = ?, is_private = ? WHERE user_id = ?',
            [bio || '', is_private ? 1 : 0, myUserId]
        );

        res.status(200).json({ message: 'Profile updated successfully!' });
    } catch (error) {
        console.error('Update Profile Error:', error);
        res.status(500).json({ message: 'Server error while updating profile' });
    }
};

module.exports = { searchUsers, getUserProfile, toggleFollow, respondFollowRequest, updateUserProfile };
