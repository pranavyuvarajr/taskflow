const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title must be at most 100 characters'],
    },
    description: { type: String, trim: true, maxlength: [500, 'Description must be at most 500 characters'], default: '' },
    status: { type: String, enum: { values: ['todo', 'in-progress', 'done'], message: 'Invalid status' }, default: 'todo' },
    priority: { type: String, enum: { values: ['low', 'medium', 'high'], message: 'Invalid priority' }, default: 'medium' },
    dueDate: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
