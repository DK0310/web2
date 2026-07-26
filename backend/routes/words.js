const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/wordController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// router.use puts protect in front of all the routes below, so every one of them
// needs a login token.
router.use(protect);

// Rules that check the request body before it reaches the controller. They trim
// spaces but do not escape the text, because escaping would wreck real words like
// "l'eau". Vue escapes everything when it displays it, which is what stops XSS.
const createRules = [
  body('english').trim().notEmpty().withMessage('English is required.'),
  body('french').trim().notEmpty().withMessage('French is required.'),
  body('japanese').trim().notEmpty().withMessage('Japanese is required.'),
  body('category').optional().trim(),
];
// Update is different: the form may only send some fields, so each rule is
// optional and only runs if that field is actually there.
const updateRules = [
  body('english').optional().trim().notEmpty().withMessage('English cannot be empty.'),
  body('french').optional().trim().notEmpty().withMessage('French cannot be empty.'),
  body('japanese').optional().trim().notEmpty().withMessage('Japanese cannot be empty.'),
  body('category').optional().trim(),
  body('favorite').optional().isBoolean().withMessage('Favorite must be true or false.'),
];

// This one has to be above '/:id', otherwise Express reads "stats" as an id.
router.get('/stats/summary', ctrl.getStats);

router.get('/', ctrl.getWords);
router.get('/:id', ctrl.getWord);
router.post('/', createRules, validate, ctrl.createWord);
router.put('/:id', updateRules, validate, ctrl.updateWord);
router.delete('/:id', ctrl.deleteWord);

module.exports = router;
