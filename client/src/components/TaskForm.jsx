import { useState } from 'react';

const empty = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' };

export default function TaskForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial ? { ...initial, dueDate: initial.dueDate ? initial.dueDate.slice(0, 10) : '' } : empty
  );
  const [localError, setLocalError] = useState('');

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) return setLocalError('Title must be at least 3 characters');
    setLocalError('');
    const ok = await onSave({ ...form, dueDate: form.dueDate || null });
    if (ok && !initial) setForm(empty);
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{initial ? 'Edit task' : 'New task'}</h2>
      <input placeholder="Title" value={form.title} onChange={set('title')} maxLength={100} />
      <textarea placeholder="Description (optional)" value={form.description} onChange={set('description')} maxLength={500} />
      <div className="row">
        <select value={form.status} onChange={set('status')}>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <select value={form.priority} onChange={set('priority')}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input type="date" value={form.dueDate} onChange={set('dueDate')} />
      </div>
      {localError && <div className="error">{localError}</div>}
      <div className="row">
        <button type="submit">{initial ? 'Update' : 'Add task'}</button>
        {initial && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
