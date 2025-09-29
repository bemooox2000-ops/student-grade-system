const Task = require('../models/Task');
const Project = require('../models/Project');

const TaskController = {
  // Get all tasks
  async getAllTasks(req, res) {
    try {
      const tasks = await Task.find()
        .populate('assignedTo', 'name email')
        .populate('project', 'name')
        .populate('createdBy', 'name email');

      res.json({
        status: 'success',
        data: { tasks },
      });
    } catch (error) {
      console.error('Get all tasks error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء جلب المهام',
      });
    }
  },

  // Get task by ID
  async getTaskById(req, res) {
    try {
      const task = await Task.findById(req.params.id)
        .populate('assignedTo', 'name email')
        .populate('project', 'name')
        .populate('createdBy', 'name email');

      if (!task) {
        return res.status(404).json({
          status: 'error',
          message: 'المهمة غير موجودة',
        });
      }

      res.json({
        status: 'success',
        data: { task },
      });
    } catch (error) {
      console.error('Get task by ID error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء جلب المهمة',
      });
    }
  },

  // Create new task
  async createTask(req, res) {
    try {
      const task = new Task({
        ...req.body,
        createdBy: req.user._id,
      });

      await task.save();

      // Add task to project's tasks array
      if (task.project) {
        await Project.findByIdAndUpdate(task.project, {
          $push: { tasks: task._id }
        });
      }

      const populatedTask = await Task.findById(task._id)
        .populate('assignedTo', 'name email')
        .populate('project', 'name')
        .populate('createdBy', 'name email');

      res.status(201).json({
        status: 'success',
        data: { task: populatedTask },
      });
    } catch (error) {
      console.error('Create task error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء إنشاء المهمة',
      });
    }
  },

  // Update task
  async updateTask(req, res) {
    try {
      const task = await Task.findByIdAndUpdate(
        req.params.id,
        { ...req.body },
        { new: true }
      )
        .populate('assignedTo', 'name email')
        .populate('project', 'name')
        .populate('createdBy', 'name email');

      if (!task) {
        return res.status(404).json({
          status: 'error',
          message: 'المهمة غير موجودة',
        });
      }

      res.json({
        status: 'success',
        data: { task },
      });
    } catch (error) {
      console.error('Update task error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء تحديث المهمة',
      });
    }
  },

  // Delete task
  async deleteTask(req, res) {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({
          status: 'error',
          message: 'المهمة غير موجودة',
        });
      }

      // Remove task from project's tasks array
      if (task.project) {
        await Project.findByIdAndUpdate(task.project, {
          $pull: { tasks: task._id }
        });
      }

      await task.remove();

      res.json({
        status: 'success',
        message: 'تم حذف المهمة بنجاح',
      });
    } catch (error) {
      console.error('Delete task error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء حذف المهمة',
      });
    }
  },

  // Assign task to user
  async assignTask(req, res) {
    try {
      const task = await Task.findByIdAndUpdate(
        req.params.id,
        { assignedTo: req.body.userId },
        { new: true }
      )
        .populate('assignedTo', 'name email')
        .populate('project', 'name')
        .populate('createdBy', 'name email');

      if (!task) {
        return res.status(404).json({
          status: 'error',
          message: 'المهمة غير موجودة',
        });
      }

      res.json({
        status: 'success',
        data: { task },
      });
    } catch (error) {
      console.error('Assign task error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء إسناد المهمة',
      });
    }
  },

  // Update task status
  async updateStatus(req, res) {
    try {
      const task = await Task.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true }
      )
        .populate('assignedTo', 'name email')
        .populate('project', 'name')
        .populate('createdBy', 'name email');

      if (!task) {
        return res.status(404).json({
          status: 'error',
          message: 'المهمة غير موجودة',
        });
      }

      res.json({
        status: 'success',
        data: { task },
      });
    } catch (error) {
      console.error('Update task status error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء تحديث حالة المهمة',
      });
    }
  },

  // Add comment to task
  async addComment(req, res) {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({
          status: 'error',
          message: 'المهمة غير موجودة',
        });
      }

      const comment = {
        text: req.body.text,
        user: req.user._id,
        createdAt: new Date()
      };

      task.comments.push(comment);
      await task.save();

      const updatedTask = await Task.findById(task._id)
        .populate('assignedTo', 'name email')
        .populate('project', 'name')
        .populate('createdBy', 'name email')
        .populate('comments.user', 'name email');

      res.status(201).json({
        status: 'success',
        data: { task: updatedTask },
      });
    } catch (error) {
      console.error('Add comment error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء إضافة التعليق',
      });
    }
  },

  // Delete comment from task
  async deleteComment(req, res) {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({
          status: 'error',
          message: 'المهمة غير موجودة',
        });
      }

      const comment = task.comments.id(req.params.commentId);

      if (!comment) {
        return res.status(404).json({
          status: 'error',
          message: 'التعليق غير موجود',
        });
      }

      // Check if user is authorized to delete the comment
      if (comment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({
          status: 'error',
          message: 'غير مصرح لك بحذف هذا التعليق',
        });
      }

      comment.remove();
      await task.save();

      const updatedTask = await Task.findById(task._id)
        .populate('assignedTo', 'name email')
        .populate('project', 'name')
        .populate('createdBy', 'name email')
        .populate('comments.user', 'name email');

      res.json({
        status: 'success',
        data: { task: updatedTask },
      });
    } catch (error) {
      console.error('Delete comment error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء حذف التعليق',
      });
    }
  },
};

module.exports = TaskController;