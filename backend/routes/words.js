const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/wordController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// Every word route requires a logged-in user; controllers scope data to req.user.
router.use(protect);

// Validation/sanitisation. We trim but do NOT escape — escaping would corrupt real
// vocabulary (e.g. "l'eau"); Vue escapes on output, which handles display-side XSS.
const createRules = [
  body('english').trim().notEmpty().withMessage('English is required.'),
  body('french').trim().notEmpty().withMessage('French is required.'),
  body('german').trim().notEmpty().withMessage('German is required.'),
  body('category').optional().trim(),
];
// On update, only validate fields that are actually present.
const updateRules = [
  body('english').optional().trim().notEmpty().withMessage('English cannot be empty.'),
  body('french').optional().trim().notEmpty().withMessage('French cannot be empty.'),
  body('german').optional().trim().notEmpty().withMessage('German cannot be empty.'),
  body('category').optional().trim(),
  body('favorite').optional().isBoolean().withMessage('Favorite must be true or false.'),
];

// Stats route must come before "/:id" so "stats" isn't treated as an id.
router.get('/stats/summary', ctrl.getStats);

router.get('/', ctrl.getWords);
router.get('/:id', ctrl.getWord);
router.post('/', createRules, validate, ctrl.createWord);
router.put('/:id', updateRules, validate, ctrl.updateWord);
router.delete('/:id', ctrl.deleteWord);

module.exports = router;
