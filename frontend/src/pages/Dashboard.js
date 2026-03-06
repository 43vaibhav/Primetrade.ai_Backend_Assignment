import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI, usersAPI } from '../services/api';
import Navbar from '../components/Navbar';

const StatCard = ({ icon, label, value, color }) => (
  <div className="stat-card" style={{ borderTop: `4px solid ${color}` }}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-info">
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
    </div>
  </div>
);

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tasksRes = await tasksAPI.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'DESC' });
        setRecentTasks(tasksRes.data.data.tasks);

        if (isAdmin) {
          const statsRes = await usersAPI.getStats();
          setStats(statsRes.data.data.stats);
        } else {
          const allTasksRes = await tasksAPI.getAll({ limit: 100 });
          const tasks = allTasksRes.data.data.tasks;
          setStats({
            totalTasks: tasks.length,
            todoCount: tasks.filter(t => t.status === 'todo').length,
            inProgressCount: tasks.filter(t => t.status === 'in_progress').length,
            doneCount: tasks.filter(t => t.status === 'done').length,
          });
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin]);

  const statusBadge = (status) => {
    const map = { todo: 'badge-todo', in_progress: 'badge-progress', done: 'badge-done' };
    const labels = { todo: 'Todo', in_progress: 'In Progress', done: 'Done' };
    return <span className={`badge ${map[status]}`}>{labels[status]}</span>;
  };

  if (loading) return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="page-content">
          <div className="loading-text">Loading dashboard...</div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="page-content">
          <div className="page-header">
            <div>
              <h2>Welcome back, {user?.name}! 👋</h2>
              <p className="text-muted">Here's a quick snapshot of your work.</p>
            </div>
            <Link to="/tasks" className="btn btn-primary">+ New Task</Link>
          </div>

          {/* Stats Grid */}
          <div className="stats-grid">
            {isAdmin ? (
              <>
                <StatCard icon="👥" label="Total Users" value={stats?.totalUsers} color="#6366f1" />
                <StatCard icon="🛡️" label="Admin Users" value={stats?.adminUsers} color="#f59e0b" />
                <StatCard icon="📋" label="Total Tasks" value={stats?.totalTasks} color="#10b981" />
                <StatCard icon="👤" label="Regular Users" value={stats?.regularUsers} color="#3b82f6" />
              </>
            ) : (
              <>
                <StatCard icon="📋" label="Total Tasks" value={stats?.totalTasks} color="#6366f1" />
                <StatCard icon="🔵" label="Todo" value={stats?.todoCount} color="#3b82f6" />
                <StatCard icon="🟡" label="In Progress" value={stats?.inProgressCount} color="#f59e0b" />
                <StatCard icon="🟢" label="Done" value={stats?.doneCount} color="#10b981" />
              </>
            )}
          </div>

          {/* Recent Tasks */}
          <div className="card">
            <div className="card-header">
              <h3>Recent Tasks</h3>
              <Link to="/tasks" className="btn btn-outline btn-sm">View All</Link>
            </div>
            {recentTasks.length === 0 ? (
              <div className="empty-state">
                <p>No tasks yet. <Link to="/tasks">Create your first task</Link></p>
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    {isAdmin && <th>Created By</th>}
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTasks.map((task) => (
                    <tr key={task.id}>
                      <td><strong>{task.title}</strong></td>
                      <td>{statusBadge(task.status)}</td>
                      {isAdmin && <td>{task.creator?.name}</td>}
                      <td>{new Date(task.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
