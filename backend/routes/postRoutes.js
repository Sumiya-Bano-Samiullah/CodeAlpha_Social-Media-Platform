const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const protect = require('../middleware/authMiddleware');
const { createPost, getAllPosts, toggleLike, addComment } = require('../controllers/postController');

// Multer setup (uploads folder mein image save karne ke liye)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// Routes
router.get('/', protect, getAllPosts);                                     // GET /api/posts
router.post('/', protect, upload.single('image'), createPost);        // POST /api/posts
router.post('/:postId/like', protect, toggleLike);                    // POST /api/posts/:postId/like
router.post('/:postId/comment', protect, addComment);                 // POST /api/posts/:postId/comment

module.exports = router;
