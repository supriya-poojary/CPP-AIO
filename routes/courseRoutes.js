const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const verifyToken = require('../middleware/authMiddleware');

// Public Routes (Course info might be public, but let's just protect everything for simplicity or user consistency)
// Actually, course info can be public.
router.get('/:id', courseController.getCourse);
router.get('/:id/pages/:pageNumber', courseController.getPage);

// Protected Routes
router.get('/:id/quiz', verifyToken, courseController.getQuiz);
router.get('/:id/progress', verifyToken, courseController.getProgress); // Inferred user from token
router.post('/:id/progress', verifyToken, courseController.updateProgress);
router.post('/:id/quiz/submit', verifyToken, courseController.submitQuiz);

module.exports = router;
