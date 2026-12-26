const db = require('../config/db');

// 1. Create a New Post (Text + Optional Image)
const createPost = async (req, res) => {
    try {
        const userId = req.user.userId; // authMiddleware se mil rahi hai
        const content = req.body.content || null;
        const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

        if (!content && !imageUrl) {
            return res.status(400).json({ message: 'Post cannot be completely empty' });
        }

        const [result] = await db.query(
            'INSERT INTO posts (user_id, post_content, post_image_url) VALUES (?, ?, ?)',
            [userId, content, imageUrl]
        );

        res.status(201).json({
            message: 'Post created successfully!',
            postId: result.insertId
        });
    } catch (error) {
        console.error('Create Post Error:', error);
        res.status(500).json({ message: 'Server error while creating post' });
    }
};

// 2. Get Personalized Feed (Apni posts + Accepted followings ki posts)
const getAllPosts = async (req, res) => {
    try {
        const currentUserId = req.user.userId;

        const [posts] = await db.query(`
            SELECT 
                posts.post_id,
                posts.user_id,
                posts.post_content,
                posts.post_image_url,
                posts.post_created_at,
                users.user_name,
                (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.post_id) AS like_count
            FROM posts
            JOIN users ON posts.user_id = users.user_id
            WHERE posts.user_id = ? 
               OR posts.user_id IN (
                   SELECT following_id FROM followers 
                   WHERE follower_id = ? AND status = 'accepted'
               )
            ORDER BY posts.post_created_at DESC
        `, [currentUserId, currentUserId]);

                // Har post ke comments aur likers sath attach karein
        for (let post of posts) {
            const [comments] = await db.query(`
                SELECT 
                    comments.comment_id,
                    comments.comment_text,
                    comments.comment_created_at,
                    users.user_id,
                    users.user_name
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

        res.status(200).json(posts);
    } catch (error) {
        console.error('Get Posts Error:', error);
        res.status(500).json({ message: 'Server error while fetching posts' });
    }
};


// 3. Like / Unlike Toggle
const toggleLike = async (req, res) => {
    try {
        const userId = req.user.userId;
        const postId = req.params.postId;

        const [existing] = await db.query(
            'SELECT * FROM likes WHERE user_id = ? AND post_id = ?',
            [userId, postId]
        );

        if (existing.length > 0) {
            await db.query('DELETE FROM likes WHERE user_id = ? AND post_id = ?', [userId, postId]);
            return res.status(200).json({ message: 'Post unliked' });
        } else {
            await db.query('INSERT INTO likes (user_id, post_id) VALUES (?, ?)', [userId, postId]);
            return res.status(200).json({ message: 'Post liked' });
        }
    } catch (error) {
        console.error('Like Error:', error);
        res.status(500).json({ message: 'Server error while toggling like' });
    }
};

// 4. Add Comment on a Post
const addComment = async (req, res) => {
    try {
        const userId = req.user.userId;
        const postId = req.params.postId;
        const { comment_text } = req.body;

        if (!comment_text || !comment_text.trim()) {
            return res.status(400).json({ message: 'Comment cannot be empty' });
        }

        await db.query(
            'INSERT INTO comments (post_id, user_id, comment_text) VALUES (?, ?, ?)',
            [postId, userId, comment_text]
        );

        res.status(201).json({ message: 'Comment added!' });
    } catch (error) {
        console.error('Comment Error:', error);
        res.status(500).json({ message: 'Server error while adding comment' });
    }
};

module.exports = { createPost, getAllPosts, toggleLike, addComment };
