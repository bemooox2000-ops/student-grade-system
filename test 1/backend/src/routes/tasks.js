const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const TaskController = require('../controllers/taskController');

router.get('/', auth, TaskController.getAllTasks);
router.post('/', auth, TaskController.createTask);
router.get('/:id', auth, TaskController.getTaskById);
router.put('/:id', auth, TaskController.updateTask);
router.delete('/:id', auth, TaskController.deleteTask);
router.post('/:id/comments', auth, TaskController.addComment);
router.delete('/:id/comments/:commentId', auth, TaskController.deleteComment);

module.exports = router;