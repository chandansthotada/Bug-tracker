import { useEffect, useState } from 'react';
import { getErrorMessage } from '../services/api';

const EMPTY = { title: '', description: '', priority: 'Medium', status: 'Open' };

export default function IssueForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(initial ? { ...EMPTY, ...initial } : EMPTY);
    setError('');
  }, [initial]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title is required');
    if (form.title.length > 100) return setError('Title must be 100 characters or less');
    try {
      await onSave({
        title: form.title,
        description: form.description,
        priority: form.priority,
        status: form.status,
      });
      setForm(EMPTY);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>{initial ? 'Edit issue' : 'New issue'}</h3>
      {error && <p className="error">{error}</p>}
      <input name="title" placeholder="Title" value={form.title} onChange={handleChange} />
      <textarea name="description" placeholder="Description" rows="3" value={form.description} onChange={handleChange} />
      <div className="row">
        <select name="priority" value={form.priority} onChange={handleChange}>
          {['Low', 'Medium', 'High', 'Critical'].map((p) => <option key={p}>{p}</option>)}
        </select>
        <select name="status" value={form.status} onChange={handleChange}>
          {['Open', 'In Progress', 'Resolved', 'Closed'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="row">
        <button type="submit">{initial ? 'Update' : 'Add issue'}</button>
        {initial && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}