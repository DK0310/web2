const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/quizController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// Every quiz route requires a logged-in user; controllers scope data to req.user.
router.use(protect);

// Validation for a submitted quiz result. `answers` is a non-empty array of
// { wordId, correct } — score/total are derived server-side from it.
const resultRules = [
  body('direction').trim().notEmpty().withMessage('Direction is required.'),
  body('answers').isArray({ min: 1 }).withMessage('At least one answer is required.'),
  body('answers.*.wordId').notEmpty().withMessage('Each answer needs a wordId.'),
  body('answers.*.correct').isBoolean().withMessage('Each answer needs a boolean correct flag.'),
];

router.post('/results', resultRules, validate, ctrl.submitResult);
router.get('/weak-words', ctrl.getWeakWords);
router.get('/stats', ctrl.getQuizStats);

module.exports = router;
