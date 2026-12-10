import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import IssueForm from '../components/IssueForm';
import IssueCard from '../components/IssueCard';

const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function Dashboard() {
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState({});
  const [filters, setFilters] = useState({ search: '', status: '', priority: '' });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const [issuesRes, statsRes] = await Promise.all([
        api.get('/issues', { params }),
        api.get('/issues/stats'),
      ]);
      setIssues(issuesRes.data);
      setStats(Object.fromEntries(statsRes.data.map((s) => [s._id, s.count])));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data) => {
    if (editing) await api.put(`/issues/${editing._id}`, data);
    else await api.post('/issues', data);
    setEditing(null);
    await load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this issue?')) return;
    try {
      await api.delete(`/issues/${id}`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="layout">
      <aside>
        <div className="stats">
          {STATUSES.map((s) => (
            <div key={s} className="stat">
              <strong>{stats[s] || 0}</strong>
              <span>{s}</span>
            </div>
          ))}
        </div>
        <IssueForm initial={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
      </aside>

      <main>
        <div className="row filters">
          <input name="search" placeholder="Search by title..." value={filters.search} onChange={handleFilter} />
          <select name="status" value={filters.status} onChange={handleFilter}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select name="priority" value={filters.priority} onChange={handleFilter}>
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>

        {error && <p className="error">{error}</p>}
        {loading && <p>Loading...</p>}
        {!loading && !error && issues.length === 0 && <p>No issues found. Add your first one!</p>}
        {issues.map((issue) => (
          <IssueCard key={issue._id} issue={issue} onEdit={setEditing} onDelete={handleDelete} />
        ))}
      </main>
    </div>
  );
}