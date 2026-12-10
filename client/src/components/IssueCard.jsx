export default function IssueCard({ issue, onEdit, onDelete }) {
  return (
    <div className="card">
      <div className="row between">
        <h4>{issue.title}</h4>
        <span className={`badge ${issue.priority}`}>{issue.priority}</span>
      </div>
      {issue.description && <p>{issue.description}</p>}
      <div className="row between">
        <span className="status">{issue.status}</span>
        <small>{new Date(issue.createdAt).toLocaleDateString()}</small>
      </div>
      <div className="row">
        <button className="secondary" onClick={() => onEdit(issue)}>Edit</button>
        <button className="danger" onClick={() => onDelete(issue._id)}>Delete</button>
      </div>
    </div>
  );
}