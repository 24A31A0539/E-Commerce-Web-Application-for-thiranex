import express from 'express';
import {
  registerUser,
  loginUser,
  getUserProfile,
  forgotPasswordSimulation,
  toggleWishlist,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPasswordSimulation);
router.get('/profile', protect, getUserProfile);
router.post('/wishlist', protect, toggleWishlist);

export default router;
