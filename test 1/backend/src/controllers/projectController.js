const Project = require('../models/Project');

const ProjectController = {
  // Get all projects
  async getAllProjects(req, res) {
    try {
      const projects = await Project.find()
        .populate('teamMembers', 'name email status')
        .populate('tasks')
        .populate('createdBy', 'name email')
        .exec();

      res.json({
        status: 'success',
        data: { projects },
      });
    } catch (error) {
      console.error('Get all projects error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء جلب المشاريع',
      });
    }
  },

  // Get project by ID
  async getProjectById(req, res) {
    try {
      const project = await Project.findById(req.params.id)
        .populate('teamMembers', 'name email status')
        .populate('tasks')
        .populate('createdBy', 'name email')
        .exec();

      if (!project) {
        return res.status(404).json({
          status: 'error',
          message: 'المشروع غير موجود',
        });
      }

      res.json({
        status: 'success',
        data: { project },
      });
    } catch (error) {
      console.error('Get project by ID error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء جلب المشروع',
      });
    }
  },

  // Create new project
  async createProject(req, res) {
    try {
      // Check required fields
      const { title } = req.body;
      if (!title) {
        return res.status(400).json({
          status: 'error',
          message: 'حقل العنوان مطلوب'
        });
      }

      const project = new Project({
        ...req.body,
        createdBy: req.user._id,
      });

      await project.save();

      const populatedProject = await Project.findById(project._id)
        .populate('teamMembers', 'name email status')
        .populate('tasks')
        .populate('createdBy', 'name email')
        .exec();

      res.status(201).json({
        status: 'success',
        data: { project: populatedProject },
      });
    } catch (error) {
      console.error('Create project error:', error);
      // Check if this is a validation error
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          status: 'error',
          message: 'حقول إلزامية مفقودة',
          errors: Object.keys(error.errors).reduce((acc, key) => {
            acc[key] = error.errors[key].message;
            return acc;
          }, {})
        });
      }
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء إنشاء المشروع',
      });
    }
  },

  // Update project
  async updateProject(req, res) {
    try {
      const project = await Project.findByIdAndUpdate(
        req.params.id,
        { ...req.body },
        { new: true, runValidators: true }
      )
        .populate('teamMembers', 'name email status')
        .populate('tasks')
        .populate('createdBy', 'name email')
        .exec();

      if (!project) {
        return res.status(404).json({
          status: 'error',
          message: 'المشروع غير موجود',
        });
      }

      res.json({
        status: 'success',
        data: { project },
      });
    } catch (error) {
      console.error('Update project error:', error);
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          status: 'error',
          message: 'بيانات غير صالحة',
          errors: Object.keys(error.errors).reduce((acc, key) => {
            acc[key] = error.errors[key].message;
            return acc;
          }, {})
        });
      }
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء تحديث المشروع',
      });
    }
  },

  // Delete project
  async deleteProject(req, res) {
    try {
      const project = await Project.findByIdAndDelete(req.params.id);

      if (!project) {
        return res.status(404).json({
          status: 'error',
          message: 'المشروع غير موجود',
        });
      }

      res.json({
        status: 'success',
        message: 'تم حذف المشروع بنجاح',
      });
    } catch (error) {
      console.error('Delete project error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء حذف المشروع',
      });
    }
  },

  // Add team member to project
  async addTeamMember(req, res) {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({
          status: 'error',
          message: 'معرف المستخدم مطلوب',
        });
      }

      // Find and update project
      const project = await Project.findById(req.params.id)
        .populate('teamMembers', 'name email status')
        .populate('tasks')
        .populate('createdBy', 'name email')
        .exec();

      if (!project) {
        return res.status(404).json({
          status: 'error',
          message: 'المشروع غير موجود',
        });
      }

      // Initialize teamMembers array if it doesn't exist
      project.teamMembers = project.teamMembers || [];

      // Check if user is already a team member
      const memberExists = project.teamMembers.some(
        member => member && member._id && member._id.toString() === userId
      );

      if (!memberExists) {
        project.teamMembers.push(userId);
        const savedProject = await project.save();

        // Return populated project
        const populatedProject = await Project.findById(savedProject._id)
          .populate('teamMembers', 'name email status')
          .populate('tasks')
          .populate('createdBy', 'name email')
          .exec();

        res.json({
          status: 'success',
          data: { project: populatedProject },
        });
      } else {
        res.json({
          status: 'success',
          data: { project },
        });
      }
    } catch (error) {
      console.error('Add team member error:', error);
      if (error.name === 'CastError') {
        return res.status(400).json({
          status: 'error',
          message: 'معرف المستخدم غير صالح',
        });
      }
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء إضافة عضو الفريق',
      });
    }
  },

  // Remove team member from project
  async removeTeamMember(req, res) {
    try {
      // Find and update project
      const project = await Project.findById(req.params.id)
        .populate('teamMembers', 'name email status')
        .populate('tasks')
        .populate('createdBy', 'name email')
        .exec();

      if (!project) {
        return res.status(404).json({
          status: 'error',
          message: 'المشروع غير موجود',
        });
      }

      // Initialize teamMembers array if it doesn't exist
      project.teamMembers = project.teamMembers || [];

      // Filter out the member to remove
      project.teamMembers = project.teamMembers.filter(member => 
        member && member._id && member._id.toString() !== req.params.userId.toString()
      );

      // Save project with updated team members
      const savedProject = await project.save();

      // Return populated project
      const populatedProject = await Project.findById(savedProject._id)
        .populate('teamMembers', 'name email status')
        .populate('tasks')
        .populate('createdBy', 'name email')
        .exec();

      res.json({
        status: 'success',
        data: { project: populatedProject },
      });
    } catch (error) {
      console.error('Remove team member error:', error);
      if (error.name === 'CastError') {
        return res.status(400).json({
          status: 'error',
          message: 'معرف المستخدم غير صالح',
        });
      }
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء إزالة عضو الفريق',
      });
    }
  },

  // Get project stats
  async getProjectStats(req, res) {
    try {
      console.log('Getting stats for project:', req.params.id);
      // Add proper population
      const project = await Project.findById(req.params.id)
        .populate('tasks')
        .exec();

      if (!project) {
        return res.status(404).json({
          status: 'error',
          message: 'المشروع غير موجود',
        });
      }

      const totalTasks = project.tasks.length;
      const completedTasks = project.tasks.filter(task => task && task.status === 'مكتمل').length;
      const completionPercentage = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

      res.json({
        status: 'success',
        data: {
          stats: {
            totalTasks,
            completedTasks,
            completionPercentage,
          },
        },
      });
    } catch (error) {
      console.error('Get project stats error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء جلب إحصائيات المشروع',
      });
    }
  },
};

module.exports = ProjectController;