const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/quizController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// All the quiz routes need a login token, the same as the word routes.
router.use(protect);

// Checks on a submitted quiz. answers has to be a list of { wordId, correct }.
// The score is not accepted from the browser, it is worked out on the server.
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
