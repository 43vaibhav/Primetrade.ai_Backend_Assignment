import React, { useState, useEffect, useCallback } from 'react';
import { usersAPI } from '../services/api';
import Navbar from '../components/Navbar';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [page, setPage] = useState(1);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await usersAPI.getAll({ page, limit: 10 });
      setUsers(res.data.data.users);
      setMeta(res.data.meta);
    } catch (err) {
      showToast('Failed to load users.', 'error');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleDelete = async (userId) => {
    try {
      await usersAPI.delete(userId);
      showToast('User deleted successfully!');
      setDeleteConfirm(null);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="page-content">
          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === 'success' ? '✅' : '❌'} {toast.message}
            </div>
          )}

          <div className="page-header">
            <div>
              <h2>User Management</h2>
              <p className="text-muted">{meta.total ?? 0} registered users</p>
            </div>
          </div>

          <div className="card">
            {loading ? (
              <div className="loading-text">Loading users...</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Last Login</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-done' : 'badge-todo'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : '—'}</td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button onClick={() => setDeleteConfirm(u)} className="btn btn-danger btn-sm">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {meta.totalPages > 1 && (
              <div className="pagination">
                <button onClick={() => setPage(p => p - 1)} disabled={!meta.hasPrev} className="btn btn-outline btn-sm">← Prev</button>
                <span>Page {meta.page} of {meta.totalPages}</span>
                <button onClick={() => setPage(p => p + 1)} disabled={!meta.hasNext} className="btn btn-outline btn-sm">Next →</button>
              </div>
            )}
          </div>

          {deleteConfirm && (
            <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
              <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Delete User</h3>
                  <button onClick={() => setDeleteConfirm(null)} className="modal-close">✕</button>
                </div>
                <p>Delete <strong>{deleteConfirm.name}</strong>?</p>
                <p className="text-muted" style={{ fontSize: '13px' }}>All their tasks will also be deleted.</p>
                <div className="modal-actions">
                  <button onClick={() => setDeleteConfirm(null)} className="btn btn-outline">Cancel</button>
                  <button onClick={() => handleDelete(deleteConfirm.id)} className="btn btn-danger">Delete User</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminUsers;
