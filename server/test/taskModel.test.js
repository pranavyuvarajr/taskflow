const test = require('node:test');
const assert = require('node:assert/strict');
const Task = require('../src/models/Task');

test('rejects a title that is too short', async () => {
  const task = new Task({ title: 'AB' });

  await assert.rejects(task.validate(), (error) => {
    assert.ok(error.errors.title);
    assert.equal(error.errors.title.message, 'Title must be at least 3 characters');
    return true;
  });
});

test('rejects an invalid status', async () => {
  const task = new Task({ title: 'Valid title', status: 'blocked' });

  await assert.rejects(task.validate(), (error) => {
    assert.ok(error.errors.status);
    assert.equal(error.errors.status.message, 'Invalid status');
    return true;
  });
});

test('accepts a valid task', async () => {
  const task = new Task({
    title: 'Write validation tests',
    description: 'Cover the Task model rules',
    status: 'todo',
    priority: 'high',
  });

  await assert.doesNotReject(task.validate());
});
