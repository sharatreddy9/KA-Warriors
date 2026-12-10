import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function DeleteConfirmModal({ topic, onClose, onConfirm }) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!topic) return;
    setDeleting(false);
    function onKeyDown(e) {
      if (e.key === 'Escape' && !deleting) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [topic, deleting, onClose]);

  if (!topic) return null;

  async function handleConfirm() {
    setDeleting(true);
    try {
      await onConfirm(topic);
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onClose();
      }}
    >
      <div className="modal-panel modal-panel-sm">
        <div className="modal-header">
          <div className="danger-badge">
            <AlertTriangle size={20} />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={deleting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <h2 id="delete-modal-title" className="delete-title">
          Delete &ldquo;{topic.title}&rdquo;?
        </h2>
        <p className="delete-copy">
          This permanently removes the topic from the <code>topic</code> collection in{' '}
          <code>ghost_paper</code>. This action cannot be undone.
        </p>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete Topic'}
          </button>
        </div>
      </div>
    </div>
  );
}
