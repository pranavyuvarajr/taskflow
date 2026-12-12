const mongoose = require('mongoose');
const Task = require('../models/Task');
const { HttpError } = require('../middleware/errorHandler');

const ALLOWED = ['title', 'description', 'status', 'priority', 'dueDate'];
const pick = (body) => Object.fromEntries(Object.entries(body || {}).filter(([k]) => ALLOWED.includes(k)));

function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid task id');
}

// GET /api/tasks?status=&priority=&q=
exports.listTasks = async (req, res) => {
  const { status, priority, q } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.json(tasks);
};

// GET /api/tasks/stats
exports.getStats = async (req, res) => {
  const rows = await Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = { todo: 0, 'in-progress': 0, done: 0 };
  rows.forEach((r) => (stats[r._id] = r.count));
  res.json(stats);
};

exports.getTask = async (req, res) => {
  assertValidId(req.params.id);
  const task = await Task.findById(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found');
  res.json(task);
};

exports.createTask = async (req, res) => {
  const task = await Task.create(pick(req.body));
  res.status(201).json(task);
};

exports.updateTask = async (req, res) => {
  assertValidId(req.params.id);
  const task = await Task.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!task) throw new HttpError(404, 'Task not found');
  res.json(task);
};

exports.deleteTask = async (req, res) => {
  assertValidId(req.params.id);
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found');
  res.status(204).end();
};
