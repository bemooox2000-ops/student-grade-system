const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ProjectController = require('../controllers/projectController');

router.get('/', auth, ProjectController.getAllProjects);
router.post('/', auth, ProjectController.createProject);
router.get('/:id', auth, ProjectController.getProjectById);
router.put('/:id', auth, ProjectController.updateProject);
router.delete('/:id', auth, ProjectController.deleteProject);
router.post('/:id/team', auth, ProjectController.addTeamMember);
router.delete('/:id/team/:userId', auth, ProjectController.removeTeamMember);
router.get('/:id/stats', auth, ProjectController.getProjectStats);

module.exports = router;