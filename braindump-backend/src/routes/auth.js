import express from 'express';
const router = express.Router();
import {signup,login,getProfile,updateProfile} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

// Public routes
router.post('/signup', signup);
router.post('/login', login);

// Protected routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

export default router;