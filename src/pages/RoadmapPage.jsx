// src/pages/RoadmapPage.jsx — Full roadmap management page
import { useState, useEffect } from 'react';
import { getTasks, createTask, toggleTask, deleteTask, seedTasks } from '../services/api';
import Sidebar from '../components/Sidebar';

const CATEGORIES = ['All', 'Skills', 'Projects', 'Interview Prep', 'Resume', 'Networking', 'Other'];
const CATEGORY_ICONS = { Skills: '💡', Projects: '📁', 'Interview Prep': '🎯', Resume: '📄', Networking: '🤝', Other: '📌' };
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };
const PRIORITY_COLORS = { High: 'var(--danger-light)', Medium: 'var(--warning-light)', Low: 'var(--success-light)' };

export default function RoadmapPage({ theme, onThemeToggle }) {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', category: 'Skills', priority: 'Medium' });
  const [adding, setAdding] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const fetchTasks = async () => {
    try {
      const res = await getTasks();
      setTasks(res.data.tasks || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTasks(); }, []);

  const handleToggle = async (id) => {
    await toggleTask(id);
    fetchTasks();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await deleteTask(id);
    fetchTasks();
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    setAdding(true);
    try {
      await createTask(newTask);
      setNewTask({ title: '', description: '', category: 'Skills', priority: 'Medium' });
      setShowForm(false);
      fetchTasks();
    } finally { setAdding(false); }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedTasks();
      fetchTasks();
    } catch (e) {
      alert(e.response?.data?.message || 'Seed failed.');
    } finally { setSeeding(false); }
  };

  const filtered = tasks
    .filter((t) => filter === 'All' || t.category === filter)
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

  const completed = tasks.filter((t) => t.completed).length;
  const progress = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  if (loading) return (
    <div className="app-layout">
      <Sidebar theme={theme} onThemeToggle={onThemeToggle} />
      <div className="main-content loading-screen" style={{ minHeight: '80vh' }}>
        <div className="spinner" /><p>Loading roadmap...</p>
      </div>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar theme={theme} onThemeToggle={onThemeToggle} />
      <main className="main-content">
        <div className="page-header">
          <h1>🗺️ My Roadmap</h1>
          <p>Track your placement preparation tasks and stay consistent.</p>
        </div>

        {/* Progress Summary */}
        <div className="card mb-3">
          <div className="flex-between mb-2">
            <div>
              <h3 style={{ marginBottom: '0.25rem' }}>{completed} of {tasks.length} Tasks Completed</h3>
              <p className="text-sm text-muted">Keep going — consistency is key to placement success!</p>
            </div>
            <div style={{ fontFamily: 'Outfit', fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-light)' }}>
              {progress}%
            </div>
          </div>
          <div className="progress-bar" style={{ height: 12 }}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Actions Bar */}
        <div className="flex-between mb-2" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          {/* Category Filters */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`btn btn-sm ${filter === cat ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setFilter(cat)}
              >
                {CATEGORY_ICONS[cat] || '📋'} {cat}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {tasks.length === 0 && (
              <button className="btn btn-outline btn-sm" onClick={handleSeed} disabled={seeding}>
                {seeding ? '⏳ Seeding...' : '🌱 Seed Default Tasks'}
              </button>
            )}
            <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
              {showForm ? '✕ Cancel' : '+ New Task'}
            </button>
          </div>
        </div>

        {/* Add Task Form */}
        {showForm && (
          <div className="card mb-2 animate-fade">
            <h4 style={{ marginBottom: '1rem' }}>New Task</h4>
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label className="form-label">Task Title *</label>
                <input className="form-input" placeholder="e.g. Build a CRUD project..." value={newTask.title} onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" rows={2} placeholder="Optional details..." value={newTask.description} onChange={(e) => setNewTask((p) => ({ ...p, description: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={newTask.category} onChange={(e) => setNewTask((p) => ({ ...p, category: e.target.value }))}>
                    {Object.keys(CATEGORY_ICONS).map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-select" value={newTask.priority} onChange={(e) => setNewTask((p) => ({ ...p, priority: e.target.value }))}>
                    <option>High</option><option>Medium</option><option>Low</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={adding}>
                {adding ? 'Adding...' : '+ Add Task'}
              </button>
            </form>
          </div>
        )}

        {/* Task List */}
        <div className="card">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✅</div>
              <h3>No tasks {filter !== 'All' ? `in ${filter}` : 'yet'}</h3>
              <p>Add tasks or use "Seed Default Tasks" to get started quickly.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {filtered.map((task) => (
                <div key={task._id} className="animate-fade" style={{
                  display: 'flex', alignItems: 'flex-start', gap: '1rem',
                  padding: '1rem 1.25rem',
                  background: task.completed ? 'rgba(16,185,129,0.04)' : 'var(--bg-secondary)',
                  border: `1px solid ${task.completed ? 'rgba(16,185,129,0.2)' : 'var(--border-light)'}`,
                  borderRadius: 'var(--radius-md)',
                  transition: 'all 0.2s',
                }}>
                  {/* Checkbox */}
                  <div
                    onClick={() => handleToggle(task._id)}
                    style={{
                      width: 24, height: 24, borderRadius: '8px', flexShrink: 0,
                      border: `2px solid ${task.completed ? '#10b981' : 'var(--border)'}`,
                      background: task.completed ? '#10b981' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontSize: '0.8rem', cursor: 'pointer', marginTop: '2px',
                      transition: 'all 0.2s',
                    }}
                  >{task.completed ? '✓' : ''}</div>

                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: '0.95rem', fontWeight: 600,
                      color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                      textDecoration: task.completed ? 'line-through' : 'none',
                      marginBottom: '0.25rem',
                    }}>
                      {CATEGORY_ICONS[task.category] || '📌'} {task.title}
                    </div>
                    {task.description && (
                      <p className="text-sm text-muted" style={{ marginBottom: '0.5rem' }}>{task.description}</p>
                    )}
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{task.category}</span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, color: PRIORITY_COLORS[task.priority], padding: '0.2rem 0.5rem', background: `${PRIORITY_COLORS[task.priority]}20`, borderRadius: '999px' }}>
                        {task.priority} Priority
                      </span>
                      {task.completed && task.completedAt && (
                        <span className="text-xs text-muted">
                          Completed {new Date(task.completedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(task._id)}
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--text-muted)', padding: '0.25rem 0.5rem' }}
                    title="Delete task"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
