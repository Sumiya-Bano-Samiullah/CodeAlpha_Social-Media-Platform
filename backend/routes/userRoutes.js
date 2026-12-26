const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { searchUsers, getUserProfile, toggleFollow, respondFollowRequest, updateUserProfile } = require('../controllers/userController');

router.get('/search', protect, searchUsers);
router.put('/profile', protect, updateUserProfile);
router.get('/:userId', protect, getUserProfile);
router.post('/:userId/follow', protect, toggleFollow);
router.post('/requests/:requesterId', protect, respondFollowRequest);

module.exports = router;
