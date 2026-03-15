'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, AlertTriangle, Archive, Pencil, ChevronLeft, FolderKanban, Clock, FileText, Brain } from 'lucide-react';
import ConfirmDialog from '@/components/ConfirmDialog';

const PROJECT_COLORS = ['#6366f1', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#22c55e', '#ef4444', '#06b6d4', '#f97316', '#84cc16'];

function ProjectForm({ project, onSave, onClose }) {
  const [form, setForm] = useState({
    name: project?.name || '',
    description: project?.description || '',
    color: project?.color || '#6366f1',
    icon: project?.icon || 'folder',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave(form, project?.id);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>{project ? 'Editar proyecto' : 'Nuevo proyecto'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre del proyecto" autoFocus />
          </div>
          <div className="form-group">
            <label>Descripción</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción breve" rows={3} />
          </div>
          <div className="form-group">
            <label>Color</label>
            <div className="color-picker">
              {PROJECT_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  className={`color-swatch ${form.color === c ? 'selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => setForm({ ...form, color: c })}
                />
              ))}
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">{project ? 'Guardar' : 'Crear'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ProjectDetail({ project, onBack, onEdit, onArchive }) {
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    fetch(`/api/projects/${project.id}`).then(r => r.json()).then(setDetail);
  }, [project.id]);

  if (!detail) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Cargando...</div>;

  const tasksByStatus = {
    pendiente: detail.tasks?.filter(t => t.status === 'pendiente') || [],
    en_progreso: detail.tasks?.filter(t => t.status === 'en_progreso') || [],
    revision: detail.tasks?.filter(t => t.status === 'revision') || [],
    terminado: detail.tasks?.filter(t => t.status === 'terminado') || [],
  };

  const STATUS_LABELS = { pendiente: 'Pendientes', en_progreso: 'En Progreso', revision: 'Revisión', terminado: 'Terminado' };
  const STATUS_COLORS = { pendiente: 'var(--status-pendiente)', en_progreso: 'var(--status-en-progreso)', revision: 'var(--status-revision)', terminado: 'var(--status-terminado)' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn-icon" onClick={onBack}><ChevronLeft size={20} /></button>
        <div className="project-card-icon" style={{ background: `${detail.color}22`, color: detail.color, flexShrink: 0 }}>
          <FolderKanban size={20} />
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{detail.name}</h2>
          {detail.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{detail.description}</p>}
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => onEdit(detail)}><Pencil size={14} /> Editar</button>
        <button className="btn btn-secondary btn-sm" onClick={() => onArchive(detail)}>
          <Archive size={14} /> {detail.archived ? 'Restaurar' : 'Archivar'}
        </button>
      </div>

      <h3 style={{ fontSize: '1rem', marginBottom: 16 }}>Tareas por columna</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16, marginBottom: 32 }}>
        {Object.entries(tasksByStatus).map(([status, statusTasks]) => (
          <div key={status} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span className="status-dot" style={{ background: STATUS_COLORS[status] }}></span>
              <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{STATUS_LABELS[status]}</span>
              <span className="kanban-column-count">{statusTasks.length}</span>
            </div>
            {statusTasks.length === 0 ? (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Sin tareas</p>
            ) : (
              statusTasks.map(t => (
                <div key={t.id} style={{ padding: '6px 0', borderBottom: '1px solid var(--border-light)' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{t.title}</div>
                  <span className={`priority-badge priority-${t.priority}`} style={{ marginTop: 4 }}>{t.priority}</span>
                </div>
              ))
            )}
          </div>
        ))}
      </div>

      {detail.memories?.length > 0 && (
        <>
          <h3 style={{ fontSize: '1rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Brain size={18} /> Memorias relacionadas
          </h3>
          <div style={{ display: 'grid', gap: 8, marginBottom: 32 }}>
            {detail.memories.map(m => (
              <div key={m.id} className="card" style={{ padding: 12 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{m.title}</div>
                <span className={`category-badge category-${m.category}`}>{m.category}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {detail.documents?.length > 0 && (
        <>
          <h3 style={{ fontSize: '1rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={18} /> Documentos asociados
          </h3>
          <div style={{ display: 'grid', gap: 8 }}>
            {detail.documents.map(d => (
              <div key={d.id} className="card" style={{ padding: 12 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{d.title}</div>
                <span className="tag">{d.category}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function ProyectosPage() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [viewingProject, setViewingProject] = useState(null);
  const [showArchived, setShowArchived] = useState(false);

  const fetchProjects = useCallback(async () => {
    const res = await fetch(`/api/projects${!showArchived ? '?active=true' : ''}`);
    const data = await res.json();
    setProjects(data);
  }, [showArchived]);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  const handleSave = async (form, projectId) => {
    if (projectId) {
      await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } else {
      await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    }
    setShowForm(false);
    setEditingProject(null);
    fetchProjects();
  };

  const handleArchive = async (project) => {
    await fetch(`/api/projects/${project.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archived: !project.archived }),
    });
    setViewingProject(null);
    fetchProjects();
  };

  const getDaysSinceActivity = (lastActivity) => {
    if (!lastActivity) return 999;
    const diff = Date.now() - new Date(lastActivity).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  if (viewingProject) {
    return (
      <ProjectDetail
        project={viewingProject}
        onBack={() => setViewingProject(null)}
        onEdit={(p) => { setEditingProject(p); setShowForm(true); }}
        onArchive={handleArchive}
      />
    );
  }

  return (
    <>
      <div className="page-header">
        <h2>Proyectos</h2>
        <div className="page-header-actions">
          <button className={`btn btn-ghost btn-sm ${showArchived ? '' : 'active'}`} onClick={() => setShowArchived(!showArchived)}>
            <Archive size={14} /> {showArchived ? 'Ocultar archivados' : 'Ver archivados'}
          </button>
          <button className="btn btn-primary" onClick={() => { setEditingProject(null); setShowForm(true); }}>
            <Plus size={16} /> Nuevo proyecto
          </button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <FolderKanban size={48} />
          <p>No hay proyectos aún. ¡Crea el primero!</p>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(p => {
            const days = getDaysSinceActivity(p.last_activity);
            const progress = p.task_total > 0 ? Math.round((p.task_completed / p.task_total) * 100) : 0;
            return (
              <div key={p.id} className="project-card" onClick={() => setViewingProject(p)} style={{ opacity: p.archived ? 0.6 : 1 }}>
                {days > 7 && !p.archived && (
                  <div className="project-warning" title={`${days} días sin actividad`}>
                    <AlertTriangle size={18} />
                  </div>
                )}
                <div className="project-card-header">
                  <div className="project-card-icon" style={{ background: `${p.color}22`, color: p.color }}>
                    <FolderKanban size={20} />
                  </div>
                  <div>
                    <h4>{p.name}</h4>
                    {p.archived && <span className="tag" style={{ marginLeft: 0 }}>Archivado</span>}
                  </div>
                </div>
                {p.description && <div className="project-card-desc">{p.description}</div>}
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="project-card-stats">
                  <span>{progress}% completado</span>
                  <span><Clock size={12} /> {p.task_pending || 0} pendientes</span>
                  <span style={days > 7 ? { color: 'var(--warning)' } : {}}>
                    {days === 0 ? 'Hoy' : `${days}d`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <ProjectForm
          project={editingProject}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditingProject(null); }}
        />
      )}
    </>
  );
}
