const express = require('express');
const router = express.Router();
const TaskController = require('../controllers/taskController');
const authMiddleware = require('../middlewares/authMiddleware');

// Secure all task routes
router.use(authMiddleware);

// Specific routes first to prevent pattern matching issues
router.get('/stats', TaskController.getStats);

// General CRUD
router.get('/', TaskController.getTasks);
router.post('/', TaskController.createTask);
router.put('/:id', TaskController.updateTaskStatus);
router.delete('/:id', TaskController.deleteTask);

module.exports = router;
