import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';
import Navbar from '../components/Navbar';

const STATUS_OPTIONS = ['todo', 'in_progress', 'done'];
const STATUS_LABELS = { todo: 'Todo', in_progress: 'In Progress', done: 'Done' };
const STATUS_COLORS = { todo: 'badge-todo', in_progress: 'badge-progress', done: 'badge-done' };

const initialForm = { title: '', description: '', status: 'todo' };

const Tasks = () => {
  const { isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [filters, setFilters] = useState({ page: 1, limit: 10, status: '', search: '' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      if (!params.status) delete params.status;
      if (!params.search) delete params.search;
      const res = await tasksAPI.getAll(params);
      setTasks(res.data.data.tasks);
      setMeta(res.data.meta);
    } catch (err) {
      showToast('Failed to load tasks.', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const openCreate = () => {
    setEditingTask(null);
    setForm(initialForm);
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({ title: task.title, description: task.description || '', status: task.status });
    setFormError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      if (editingTask) {
        await tasksAPI.update(editingTask.id, form);
        showToast('Task updated successfully!');
      } else {
        await tasksAPI.create(form);
        showToast('Task created successfully!');
      }
      setShowModal(false);
      fetchTasks();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Operation failed. Please try again.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await tasksAPI.delete(taskId);
      showToast('Task deleted successfully!');
      setDeleteConfirm(null);
      fetchTasks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="page-content">
          {/* Toast Notification */}
          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === 'success' ? '✅' : '❌'} {toast.message}
            </div>
          )}

          <div className="page-header">
            <div>
              <h2>Tasks {isAdmin && <span className="text-muted">(All Users)</span>}</h2>
              <p className="text-muted">
                {meta.total ?? 0} task{meta.total !== 1 ? 's' : ''} found
              </p>
            </div>
            <button onClick={openCreate} className="btn btn-primary">+ New Task</button>
          </div>

          {/* Filters */}
          <div className="filter-bar">
            <input
              type="text"
              placeholder="🔍 Search tasks..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="filter-input"
            />
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="filter-select"
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>

          {/* Tasks Table */}
          <div className="card">
            {loading ? (
              <div className="loading-text">Loading tasks...</div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                <p>No tasks found. <button onClick={openCreate} className="btn-link">Create one</button></p>
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Status</th>
                    {isAdmin && <th>Owner</th>}
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td><strong>{task.title}</strong></td>
                      <td className="text-muted text-truncate">{task.description || '—'}</td>
                      <td>
                        <span className={`badge ${STATUS_COLORS[task.status]}`}>
                          {STATUS_LABELS[task.status]}
                        </span>
                      </td>
                      {isAdmin && <td>{task.creator?.name || '—'}</td>}
                      <td>{new Date(task.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="action-buttons">
                          <button onClick={() => openEdit(task)} className="btn btn-outline btn-sm">Edit</button>
                          <button onClick={() => setDeleteConfirm(task)} className="btn btn-danger btn-sm">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => handleFilterChange('page', filters.page - 1)}
                  disabled={!meta.hasPrev}
                  className="btn btn-outline btn-sm"
                >← Prev</button>
                <span>Page {meta.page} of {meta.totalPages}</span>
                <button
                  onClick={() => handleFilterChange('page', filters.page + 1)}
                  disabled={!meta.hasNext}
                  className="btn btn-outline btn-sm"
                >Next →</button>
              </div>
            )}
          </div>

          {/* Create/Edit Modal */}
          {showModal && (
            <div className="modal-overlay" onClick={() => setShowModal(false)}>
              <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>{editingTask ? 'Edit Task' : 'Create New Task'}</h3>
                  <button onClick={() => setShowModal(false)} className="modal-close">✕</button>
                </div>
                {formError && <div className="alert alert-error">{formError}</div>}
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label>Title *</label>
                    <input
                      type="text"
                      placeholder="Task title"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                      minLength={3}
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      placeholder="Optional description..."
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="modal-actions">
                    <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline">
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={formLoading}>
                      {formLoading ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {deleteConfirm && (
            <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
              <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Delete Task</h3>
                  <button onClick={() => setDeleteConfirm(null)} className="modal-close">✕</button>
                </div>
                <p>Are you sure you want to delete <strong>"{deleteConfirm.title}"</strong>?</p>
                <p className="text-muted" style={{ fontSize: '13px' }}>This action cannot be undone.</p>
                <div className="modal-actions">
                  <button onClick={() => setDeleteConfirm(null)} className="btn btn-outline">Cancel</button>
                  <button onClick={() => handleDelete(deleteConfirm.id)} className="btn btn-danger">
                    Delete Task
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Tasks;
