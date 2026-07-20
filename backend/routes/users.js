const express = require('express');
const router = express.Router();
const {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  changePassword,
} = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Change password (any authenticated user)
router.put('/profile/password', changePassword);

// Admin-only user management
router.get('/', adminOnly, getUsers);
router.post('/', adminOnly, createUser);
router.put('/:id', updateUser); // Self or admin
router.delete('/:id', adminOnly, deleteUser);

module.exports = router;
