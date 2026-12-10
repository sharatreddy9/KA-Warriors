import { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Clock,
  FileText,
  Ghost,
  LayoutGrid,
  List,
  LogOut,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { topicsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import TopicCard from './TopicCard';
import TopicModal from './TopicModal';
import DeleteConfirmModal from './DeleteConfirmModal';

const FILTER_PILLS = [
  { key: 'all', label: 'All Topics' },
  { key: 'active', label: 'Active' },
  { key: 'draft', label: 'Draft' },
  { key: 'archived', label: 'Archived' },
];

export default function Dashboard({ onNotify }) {
  const { user, logout } = useAuth();
  const [topics, setTopics] = useState([]);
  const [counts, setCounts] = useState({ total: 0, active: 0, draft: 0, archived: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [deletingTopic, setDeletingTopic] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 200);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchTopics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await topicsApi.list({
        search: debouncedSearch,
        status: statusFilter,
      });
      setTopics(data.topics || []);
      setCounts(data.counts || { total: 0, active: 0, draft: 0, archived: 0 });
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message || 'Failed to load topics');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, logout]);

  useEffect(() => {
    fetchTopics();
  }, [fetchTopics]);

  function openCreateModal() {
    setEditingTopic(null);
    setModalOpen(true);
  }

  function openEditModal(topic) {
    setEditingTopic(topic);
    setModalOpen(true);
  }

  async function handleSaveTopic(payload) {
    if (editingTopic?._id) {
      await topicsApi.update(editingTopic._id, payload);
      onNotify?.('Topic updated');
    } else {
      await topicsApi.create(payload);
      onNotify?.('Topic created');
    }
    await fetchTopics();
  }

  async function handleQuickStatusChange(topic, nextStatus) {
    if (nextStatus === (topic.status || '').toLowerCase()) return;
    try {
      await topicsApi.update(topic._id, { status: nextStatus });
      onNotify?.(`Marked "${topic.title}" as ${nextStatus}`);
      await fetchTopics();
    } catch (err) {
      onNotify?.(err.message || 'Could not update status', 'error');
    }
  }

  async function handleDeleteTopic(topic) {
    try {
      await topicsApi.remove(topic._id);
      onNotify?.(`Deleted "${topic.title}"`);
      await fetchTopics();
    } catch (err) {
      onNotify?.(err.message || 'Could not delete topic', 'error');
    }
  }

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <div className="brand-mark">
              <Ghost size={19} />
            </div>
            <div>
              <span className="brand-name">Ghost Paper</span>
              <span className="brand-db-tag">ghost_paper</span>
            </div>
          </div>

          <div className="topbar-user">
            <div className="user-chip">
              <div className="user-avatar" aria-hidden="true">
                {initials}
              </div>
              <div className="user-info">
                <span className="user-name">{user?.name}</span>
                <span className="user-email">{user?.email}</span>
              </div>
              <span className="role-pill">{user?.role || 'user'}</span>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="page-header">
          <div>
            <h1>Topic Workspace</h1>
            <p>Manage, draft, and organize all topics stored in your Ghost Paper database.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={17} />
            <span>New Topic</span>
          </button>
        </section>

        <section className="stats-grid" aria-label="Topic counts">
          <button
            type="button"
            className={`stat-card ${statusFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            <div className="stat-icon stat-icon-total">
              <FileText size={18} />
            </div>
            <div>
              <span className="stat-label">Total Topics</span>
              <strong className="stat-value">{counts.total}</strong>
            </div>
          </button>

          <button
            type="button"
            className={`stat-card ${statusFilter === 'active' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('active')}
          >
            <div className="stat-icon stat-icon-active">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <span className="stat-label">Active</span>
              <strong className="stat-value">{counts.active}</strong>
            </div>
          </button>

          <button
            type="button"
            className={`stat-card ${statusFilter === 'draft' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('draft')}
          >
            <div className="stat-icon stat-icon-draft">
              <Clock size={18} />
            </div>
            <div>
              <span className="stat-label">Drafts</span>
              <strong className="stat-value">{counts.draft}</strong>
            </div>
          </button>

          <button
            type="button"
            className={`stat-card ${statusFilter === 'archived' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('archived')}
          >
            <div className="stat-icon stat-icon-archived">
              <Archive size={18} />
            </div>
            <div>
              <span className="stat-label">Archived</span>
              <strong className="stat-value">{counts.archived}</strong>
            </div>
          </button>
        </section>

        <section className="toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="search"
              placeholder="Search topics by title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search topics"
            />
            {search && (
              <button
                type="button"
                className="icon-btn-inline"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="toolbar-right">
            <div className="filter-pills" role="group" aria-label="Filter by status">
              {FILTER_PILLS.map((pill) => (
                <button
                  key={pill.key}
                  type="button"
                  className={`filter-pill ${statusFilter === pill.key ? 'is-active' : ''}`}
                  onClick={() => setStatusFilter(pill.key)}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="view-toggle" role="group" aria-label="Layout view">
              <button
                type="button"
                className={`icon-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                title="Grid view"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className={`icon-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-label="List view"
                title="List view"
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className="alert-error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={fetchTopics}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="topics-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="topic-skeleton" aria-hidden="true" />
            ))}
          </div>
        ) : topics.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Ghost size={28} />
            </div>
            <h3>No matching topics found</h3>
            <p>
              {search || statusFilter !== 'all'
                ? 'Try clearing your search or switching the status filter.'
                : 'Your topic workspace is empty. Create your first topic to get started.'}
            </p>
            {search || statusFilter !== 'all' ? (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                }}
              >
                Reset Filters
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                <Plus size={16} />
                <span>Create Topic</span>
              </button>
            )}
          </div>
        ) : (
          <section
            className={viewMode === 'list' ? 'topics-list' : 'topics-grid'}
            aria-label="Topics"
          >
            {topics.map((topic) => (
              <TopicCard
                key={topic._id}
                topic={topic}
                viewMode={viewMode}
                onEdit={openEditModal}
                onDelete={setDeletingTopic}
                onStatusChange={handleQuickStatusChange}
              />
            ))}
          </section>
        )}
      </main>

      <TopicModal
        open={modalOpen}
        initialTopic={editingTopic}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTopic}
      />

      <DeleteConfirmModal
        topic={deletingTopic}
        onClose={() => setDeletingTopic(null)}
        onConfirm={handleDeleteTopic}
      />
    </div>
  );
}
