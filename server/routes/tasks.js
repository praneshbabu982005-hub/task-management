const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
router.post('/', auth, [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').optional(),
  body('category').isIn(['work', 'personal', 'health', 'education', 'shopping', 'other']).withMessage('Invalid category'),
  body('priority').isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
  body('status').optional().isIn(['pending', 'in-progress', 'completed', 'cancelled']).withMessage('Invalid status'),
  body('assignedTo').optional(),
  body('dueDate').isISO8601().withMessage('Valid due date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      category,
      priority,
      status,
      assignedTo,
      dueDate,
      reminderDate,
      tags
    } = req.body;

    // assignedTo is now optional - can be null for unassigned tasks
    const finalAssignedTo = assignedTo || null;

    // Check if assigned user exists (only if assignedTo is provided)
    if (assignedTo) {
      const assignedUser = await User.findById(assignedTo);
      if (!assignedUser) {
        return res.status(400).json({ message: 'Assigned user not found' });
      }
    }

    const task = new Task({
      title,
      description,
      category,
      priority,
      status: status || 'pending',
      assignedTo: finalAssignedTo,
      createdBy: req.user.userId,
      dueDate,
      reminderDate,
      tags: tags || []
    });

    await task.save();

    // Populate user details
    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');

    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tasks
// @desc    Get all tasks (with filters)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const {
      status,
      category,
      priority,
      assignedTo,
      createdBy,
      dueDate,
      search,
      page = 1,
      limit = 10
    } = req.query;

    const filter = {};

    // Add filters
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (createdBy) filter.createdBy = createdBy;

    // Date filter
    if (dueDate) {
      const date = new Date(dueDate);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.dueDate = { $gte: date, $lt: nextDay };
    }

    // Search filter
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // If user is not admin, only show tasks assigned to them, created by them, or unassigned tasks
    if (req.userData.role !== 'admin') {
      filter.$or = [
        { assignedTo: req.user.userId },
        { createdBy: req.user.userId },
        { assignedTo: null }
      ];
    }

    const skip = (page - 1) * limit;
    
    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Task.countDocuments(filter);

    res.json({
      tasks,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalTasks: total,
        hasNext: skip + tasks.length < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get task by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('comments.user', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user has access to this task
    if (req.userData.role !== 'admin' && 
        (task.assignedTo && task.assignedTo._id.toString() !== req.user.userId) && 
        task.createdBy._id.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update task
// @access  Private
router.put('/:id', auth, [
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('category').optional().isIn(['work', 'personal', 'health', 'education', 'shopping', 'other']).withMessage('Invalid category'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user can update this task
    if (req.userData.role !== 'admin' && 
        (task.assignedTo && task.assignedTo.toString() !== req.user.userId) && 
        task.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Update fields
    const updateFields = ['title', 'description', 'category', 'priority', 'dueDate', 'reminderDate', 'tags'];
    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    // Handle assignedTo specially to convert empty string to null
    if (req.body.assignedTo !== undefined) {
      task.assignedTo = req.body.assignedTo === '' ? null : req.body.assignedTo;
    }

    // Validate assignedTo if provided and not empty
    if (task.assignedTo && task.assignedTo !== null) {
      const assignedUser = await User.findById(task.assignedTo);
      if (!assignedUser) {
        return res.status(400).json({ message: 'Assigned user not found' });
      }
    }

    // Handle status change
    if (req.body.status && req.body.status !== task.status) {
      task.status = req.body.status;
      if (req.body.status === 'completed') {
        task.completedAt = new Date();
      } else {
        task.completedAt = null;
      }
    }

    await task.save();

    // Populate user details
    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');

    res.json(task);
  } catch (error) {
    console.error('Update task error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      taskId: req.params.id,
      userId: req.user?.userId,
      body: req.body
    });
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete task
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user can delete this task
    if (req.userData.role !== 'admin' && task.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/tasks/:id/comments
// @desc    Add comment to task
// @access  Private
router.post('/:id/comments', auth, [
  body('text').notEmpty().withMessage('Comment text is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user has access to this task
    if (req.userData.role !== 'admin' && 
        task.assignedTo.toString() !== req.user.userId && 
        task.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    task.comments.push({
      user: req.user.userId,
      text: req.body.text
    });

    await task.save();

    // Populate comment user details
    await task.populate('comments.user', 'name email');

    res.json(task.comments[task.comments.length - 1]);
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tasks/stats/overview
// @desc    Get task statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const filter = {};
    
    // If user is not admin, only show their tasks
    if (req.userData.role !== 'admin') {
      filter.$or = [
        { assignedTo: req.user.userId },
        { createdBy: req.user.userId }
      ];
    }

    const stats = await Task.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const categoryStats = await Task.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await Task.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get overdue tasks
    const overdueTasks = await Task.countDocuments({
      ...filter,
      dueDate: { $lt: new Date() },
      status: { $nin: ['completed', 'cancelled'] }
    });

    res.json({
      statusStats: stats,
      categoryStats,
      priorityStats,
      overdueTasks
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 