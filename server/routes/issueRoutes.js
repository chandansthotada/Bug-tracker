const express = require('express');
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validateRequest');
const {
  getIssues,
  getIssueStats,
  getIssue,
  createIssue,
  updateIssue,
  deleteIssue,
} = require('../controllers/issueController');

const router = express.Router();

router.use(auth);

router.get('/stats', getIssueStats);
router.get('/', getIssues);
router.get('/:id', getIssue);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
    body('priority').optional().isIn(['Low', 'Medium', 'High', 'Critical']).withMessage('Invalid priority'),
    body('status').optional().isIn(['Open', 'In Progress', 'Resolved', 'Closed']).withMessage('Invalid status'),
  ],
  validate,
  createIssue
);

router.put(
  '/:id',
  [
    body('title').optional().trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
    body('priority').optional().isIn(['Low', 'Medium', 'High', 'Critical']).withMessage('Invalid priority'),
    body('status').optional().isIn(['Open', 'In Progress', 'Resolved', 'Closed']).withMessage('Invalid status'),
  ],
  validate,
  updateIssue
);

router.delete('/:id', deleteIssue);

module.exports = router;
