import { Archive, CheckCircle2, Clock, Edit3, Trash2, User } from 'lucide-react';

const STATUS_META = {
  active: { label: 'Active', icon: CheckCircle2, className: 'badge-active' },
  draft: { label: 'Draft', icon: Clock, className: 'badge-draft' },
  archived: { label: 'Archived', icon: Archive, className: 'badge-archived' },
};

function formatDate(isoString) {
  if (!isoString) return null;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function TopicCard({ topic, viewMode, onEdit, onDelete, onStatusChange }) {
  const statusKey = (topic.status || 'active').toLowerCase();
  const meta = STATUS_META[statusKey] || {
    label: topic.status || 'Active',
    icon: CheckCircle2,
    className: 'badge-active',
  };
  const StatusIcon = meta.icon;
  const formattedDate = formatDate(topic.updatedAt || topic.createdAt);

  return (
    <article className={`topic-card ${viewMode === 'list' ? 'topic-card-list' : ''}`}>
      <div className="topic-card-top">
        <span className={`status-badge ${meta.className}`}>
          <StatusIcon size={13} />
          <span>{meta.label}</span>
        </span>

        <div className="topic-actions">
          <select
            aria-label={`Change status for ${topic.title}`}
            className="status-quick-select"
            value={statusKey}
            onChange={(e) => onStatusChange(topic, e.target.value)}
          >
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(topic)}
            aria-label={`Edit ${topic.title}`}
            title="Edit topic"
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            onClick={() => onDelete(topic)}
            aria-label={`Delete ${topic.title}`}
            title="Delete topic"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="topic-body">
        <h3 className="topic-title">{topic.title}</h3>
        <p className="topic-description">
          {topic.description ? topic.description : 'No description added yet.'}
        </p>
      </div>

      <div className="topic-footer">
        <span className="topic-meta-item">
          <User size={13} />
          <span>{topic.createdBy?.name || 'Workspace record'}</span>
        </span>
        {formattedDate && <span className="topic-meta-date">{formattedDate}</span>}
      </div>
    </article>
  );
}
