import { useCallback, useEffect, useState } from 'react';
import * as api from './api.js';
import TaskForm from './components/TaskForm.jsx';
import TaskItem from './components/TaskItem.jsx';
import Filters from './components/Filters.jsx';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ todo: 0, 'in-progress': 0, done: 0 });
  const [filters, setFilters] = useState({ status: '', priority: '', q: '' });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const [t, s] = await Promise.all([api.getTasks(filters), api.getStats()]);
      setTasks(Array.isArray(t) ? t : (t.tasks || []));
      setStats(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  // Wraps any API action: runs it, refreshes the list, surfaces errors
  const run = async (action) => {
    try {
      setError('');
      await action();
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  };

  const handleSave = (data) =>
    run(() => (editing ? api.updateTask(editing._id, data) : api.createTask(data))).then((ok) => {
      if (ok) setEditing(null);
      return ok;
    });

  const handleDelete = (id) => {
    if (window.confirm('Delete this task?')) run(() => api.deleteTask(id));
  };

  return (
    <div className="container">
      <h1>TaskFlow</h1>
      <div className="stats">
        <span>To do: {stats.todo}</span>
        <span>In progress: {stats['in-progress']}</span>
        <span>Done: {stats.done}</span>
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      <TaskForm key={editing?._id || 'new'} initial={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
      <Filters filters={filters} onChange={setFilters} />

      {loading ? (
        <p>Loading…</p>
      ) : tasks.length === 0 ? (
        <p className="empty">No tasks found. Add one above!</p>
      ) : (
        <ul className="task-list">
          {tasks.map((t) => (
            <TaskItem
              key={t._id}
              task={t}
              onEdit={() => setEditing(t)}
              onDelete={() => handleDelete(t._id)}
              onStatus={(status) => run(() => api.updateTask(t._id, { status }))}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
