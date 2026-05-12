// src/components/RoadmapSection.jsx — Interactive roadmap task list on dashboard
import { useState } from 'react';
import { toggleTask, deleteTask, createTask } from '../services/api';

const CATEGORY_ICONS = {
  Skills: '💡',
  Projects: '📁',
  'Interview Prep': '🎯',
  Resume: '📄',
  Networking: '🤝',
  Other: '📌',
};

const PRIORITY_COLORS = {
  High: 'var(--danger-light)',
  Medium: 'var(--warning-light)',
  Low: 'var(--success-light)',
};

export default function RoadmapSection({ tasks = [], onUpdate }) {
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', category: 'Skills', priority: 'Medium' });
  const [adding, setAdding] = useState(false);

  const completed = tasks.filter((t) => t.completed).length;
  const total = tasks.length;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const handleToggle = async (id) => {
    try {
      await toggleTask(id);
      onUpdate();
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      onUpdate();
    } catch (e) { console.error(e); }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    setAdding(true);
    try {
      await createTask(newTask);
      setNewTask({ title: '', category: 'Skills', priority: 'Medium' });
      setShowForm(false);
      onUpdate();
    } catch (e) { console.error(e); }
    finally { setAdding(false); }
  };

  return (
    <div>
      {/* Progress Bar */}
      <div style={{ marginBottom: '1rem' }}>
        <div className="flex-between mb-1">
          <span className="text-sm text-secondary">{completed} of {total} tasks completed</span>
          <span className="text-sm font-bold" style={{ color: 'var(--primary-light)' }}>{progressPercent}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      {/* Add Task Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.75rem' }}>
        <button className="btn btn-outline btn-sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Task'}
        </button>
      </div>

      {/* Add Task Form */}
      {showForm && (
        <form onSubmit={handleAdd} style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem',
          marginBottom: '1rem',
          animation: 'fadeIn 0.2s ease',
        }}>
          <div className="form-group">
            <input className="form-input" placeholder="Task title..." value={newTask.title} onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <select className="form-select" style={{ flex: 1 }} value={newTask.category} onChange={(e) => setNewTask((p) => ({ ...p, category: e.target.value }))}>
              {Object.keys(CATEGORY_ICONS).map((c) => <option key={c}>{c}</option>)}
            </select>
            <select className="form-select" style={{ flex: 1 }} value={newTask.priority} onChange={(e) => setNewTask((p) => ({ ...p, priority: e.target.value }))}>
              <option>High</option><option>Medium</option><option>Low</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm" disabled={adding}>
              {adding ? '...' : 'Add'}
            </button>
          </div>
        </form>
      )}

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '320px', overflowY: 'auto' }}>
        {tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✅</div>
            <h3>No tasks yet</h3>
            <p>Add tasks to track your preparation progress</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task._id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem',
                background: task.completed ? 'rgba(16,185,129,0.05)' : 'var(--bg-secondary)',
                border: `1px solid ${task.completed ? 'rgba(16,185,129,0.2)' : 'var(--border-light)'}`,
                borderRadius: 'var(--radius-md)',
                transition: 'all 0.2s',
              }}
            >
              {/* Checkbox */}
              <div
                onClick={() => handleToggle(task._id)}
                style={{
                  width: 22, height: 22,
                  borderRadius: '6px',
                  border: `2px solid ${task.completed ? '#10b981' : 'var(--border)'}`,
                  background: task.completed ? '#10b981' : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  flexShrink: 0,
                  color: 'white', fontSize: '0.75rem',
                }}
              >
                {task.completed ? '✓' : ''}
              </div>

              {/* Icon + Title */}
              <span style={{ fontSize: '1rem' }}>{CATEGORY_ICONS[task.category] || '📌'}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                  textDecoration: task.completed ? 'line-through' : 'none',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {task.title}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                  {task.category}
                </div>
              </div>

              {/* Priority */}
              <span style={{
                fontSize: '0.7rem',
                fontWeight: 600,
                color: PRIORITY_COLORS[task.priority],
                flexShrink: 0,
              }}>
                {task.priority}
              </span>

              {/* Delete */}
              <button
                onClick={() => handleDelete(task._id)}
                style={{
                  background: 'none', border: 'none', color: 'var(--text-muted)',
                  cursor: 'pointer', fontSize: '0.85rem', padding: '0.25rem',
                  borderRadius: '4px', transition: 'color 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--danger-light)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
                title="Delete task"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
