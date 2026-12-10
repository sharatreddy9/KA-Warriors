import { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active', hint: 'Currently visible & in progress' },
  { value: 'draft', label: 'Draft', hint: 'Work in progress' },
  { value: 'archived', label: 'Archived', hint: 'Stored for reference' },
];

export default function TopicModal({ open, initialTopic, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('active');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(initialTopic?._id);

  useEffect(() => {
    if (!open) return;
    setTitle(initialTopic?.title || '');
    setDescription(initialTopic?.description || '');
    setStatus((initialTopic?.status || 'active').toLowerCase());
    setError('');
    setSaving(false);
  }, [open, initialTopic]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === 'Escape' && !saving) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Topic title is required.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onSave({
        title: trimmedTitle,
        description: description.trim(),
        status,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save topic.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="topic-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="topic-modal-title">{isEditing ? 'Edit Topic' : 'New Topic'}</h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update the title, description, or status of this topic.'
                : 'Add a new topic to your Ghost Paper workspace.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="alert-error" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="field">
            <label htmlFor="topic-title">Title</label>
            <input
              id="topic-title"
              type="text"
              placeholder="e.g., Distributed Consensus Notes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={160}
              autoFocus
              required
            />
          </div>

          <div className="field">
            <label htmlFor="topic-description">Description</label>
            <textarea
              id="topic-description"
              rows={4}
              placeholder="Write a concise summary or outline for this topic..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
            />
          </div>

          <div className="field">
            <label>Status</label>
            <div className="status-selector">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`status-option ${status === opt.value ? 'is-selected' : ''}`}
                  onClick={() => setStatus(opt.value)}
                >
                  <span className={`status-dot status-${opt.value}`} />
                  <span className="status-option-text">
                    <strong>{opt.label}</strong>
                    <small>{opt.hint}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Topic'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
