const mongoose = require('mongoose');
const Task = require('../models/Task');
const { HttpError } = require('../middleware/errorHandler');

const ALLOWED = ['title', 'description', 'status', 'priority', 'dueDate'];
const pick = (body) => Object.fromEntries(Object.entries(body || {}).filter(([k]) => ALLOWED.includes(k)));

function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid task id');
}

function positiveInteger(value, fallback) {
  if (typeof value !== 'string' && typeof value !== 'number') return fallback;
  if (!/^\d+$/.test(String(value))) return fallback;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

// GET /api/tasks?status=&priority=&q=&page=&limit=
exports.listTasks = async (req, res) => {
  const { status, priority, q } = req.query;
  const page = positiveInteger(req.query.page, 1);
  const limit = Math.min(positiveInteger(req.query.limit, 10), 50);
  const rawSkip = (page - 1) * limit;
  const skip = Number.isSafeInteger(rawSkip) ? rawSkip : 0;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const [tasks, total] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);
  res.json({ tasks, total, page, limit });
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
