import express from 'express';
const router = express.Router();
import {getNotes,createNote,updateNote,deleteNote,togglePin,toggleArchive,getTags,getCategories} from '../controllers/notesController.js';
import { protect } from '../middleware/auth.js';


// All routes are protected 
router.use(protect);

// Main CRUD routes
router.route('/').get(getNotes).post(createNote);

// Special action routes
router.patch('/:id/pin', togglePin);
router.patch('/:id/archive', toggleArchive);

// Utility routes
router.get('/user/tags', getTags);
router.get('/user/categories', getCategories);

export default router;