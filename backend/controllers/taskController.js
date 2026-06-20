const TaskModel = require('../models/taskModel');

const TaskController = {
  async createTask(req, res) {
    try {
      const { title, description, status } = req.body;
      const userId = req.user.id;

      // Validations
      if (!title || title.trim().length === 0) {
        return res.status(400).json({ error: 'Task title is required.' });
      }
      if (!description || description.trim().length < 20) {
        return res.status(400).json({ error: 'Description must be at least 20 characters long.' });
      }

      const validStatuses = ['Pending', 'In Progress', 'Completed'];
      const finalStatus = status && validStatuses.includes(status) ? status : 'Pending';

      const newTask = await TaskModel.createTask(
        title.trim(),
        description.trim(),
        finalStatus,
        userId
      );

      res.status(201).json({
        message: 'Task created successfully!',
        task: newTask
      });
    } catch (error) {
      console.error('Create task error:', error);
      res.status(500).json({ error: 'Internal Server Error during task creation.' });
    }
  },

  async getTasks(req, res) {
    try {
      const userId = req.user.id;
      const { search = '', status = 'All', sortBy = 'created_at', sortOrder = 'DESC', page = 1, limit = 6 } = req.query;

      const currentPage = Math.max(1, parseInt(page));
      const itemsPerPage = Math.max(1, parseInt(limit));
      const offset = (currentPage - 1) * itemsPerPage;

      const totalItems = await TaskModel.getTaskCount({ userId, search, status });
      const totalPages = Math.ceil(totalItems / itemsPerPage);

      const tasks = await TaskModel.getTasks({
        userId,
        search,
        status,
        sortBy,
        sortOrder,
        limit: itemsPerPage,
        offset
      });

      res.status(200).json({
        tasks,
        pagination: {
          totalItems,
          totalPages,
          currentPage,
          limit: itemsPerPage
        }
      });
    } catch (error) {
      console.error('Get tasks error:', error);
      res.status(500).json({ error: 'Internal Server Error while retrieving tasks.' });
    }
  },

  async updateTaskStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = req.user.id;

      if (!status) {
        return res.status(400).json({ error: 'Status is required.' });
      }

      const validStatuses = ['Pending', 'In Progress', 'Completed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid task status. Must be Pending, In Progress, or Completed.' });
      }

      // Check if task exists and belongs to user
      const task = await TaskModel.findByIdAndUser(id, userId);
      if (!task) {
        return res.status(404).json({ error: 'Task not found or unauthorized.' });
      }

      const updated = await TaskModel.updateTaskStatus(id, userId, status);
      if (updated) {
        res.status(200).json({
          message: `Task status updated to ${status} successfully!`,
          task: { ...task, status }
        });
      } else {
        res.status(400).json({ error: 'Failed to update task status.' });
      }
    } catch (error) {
      console.error('Update task status error:', error);
      res.status(500).json({ error: 'Internal Server Error updating task status.' });
    }
  },

  async deleteTask(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const task = await TaskModel.findByIdAndUser(id, userId);
      if (!task) {
        return res.status(404).json({ error: 'Task not found or unauthorized.' });
      }

      const deleted = await TaskModel.deleteTask(id, userId);
      if (deleted) {
        res.status(200).json({ message: 'Task deleted successfully!' });
      } else {
        res.status(400).json({ error: 'Failed to delete task.' });
      }
    } catch (error) {
      console.error('Delete task error:', error);
      res.status(500).json({ error: 'Internal Server Error deleting task.' });
    }
  },

  async getStats(req, res) {
    try {
      const userId = req.user.id;
      const stats = await TaskModel.getTaskStats(userId);
      res.status(200).json(stats);
    } catch (error) {
      console.error('Get stats error:', error);
      res.status(500).json({ error: 'Internal Server Error fetching statistics.' });
    }
  }
};

module.exports = TaskController;
