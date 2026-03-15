'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  DndContext,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, Pencil, Trash2, User, Bot, GripVertical } from 'lucide-react';
import ConfirmDialog from '@/components/ConfirmDialog';

const COLUMNS = [
  { id: 'pendiente', label: 'Pendientes', color: 'var(--status-pendiente)' },
  { id: 'en_progreso', label: 'En Progreso', color: 'var(--status-en-progreso)' },
  { id: 'revision', label: 'Revisión', color: 'var(--status-revision)' },
  { id: 'terminado', label: 'Terminado', color: 'var(--status-terminado)' },
];

function SortableTaskCard({ task, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id.toString(),
    data: { task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isRevision = task.status === 'revision';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`kanban-card ${isDragging ? 'dragging' : ''} ${isRevision ? 'revision-card' : ''}`}
      {...attributes}
    >
      <div className="kanban-card-actions">
        <button onClick={() => onEdit(task)} title="Editar"><Pencil size={13} /></button>
        <button className="delete" onClick={() => onDelete(task)} title="Eliminar"><Trash2 size={13} /></button>
      </div>
      <div {...listeners} style={{ cursor: 'grab', paddingRight: 40 }}>
        <div className="kanban-card-title">{task.title}</div>
        {task.description && <div className="kanban-card-desc">{task.description}</div>}
        <div className="kanban-card-meta">
          <span className={`priority-badge priority-${task.priority}`}>{task.priority}</span>
          <div className="kanban-card-assignee">
            {task.assignee === 'agente' ? <Bot size={12} /> : <User size={12} />}
            {task.assignee === 'agente' ? 'Agente' : 'Yo'}
          </div>
        </div>
        <div className="kanban-card-meta" style={{ marginTop: 6 }}>
          <span className="kanban-card-date">
            {new Date(task.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
          </span>
          {task.project_name && (
            <span className="kanban-card-project" style={{ background: `${task.project_color}22`, color: task.project_color, border: `1px solid ${task.project_color}44` }}>
              {task.project_name}
            </span>
          )}
        </div>
        {task.completed_at && (
          <div className="kanban-card-date" style={{ marginTop: 4, color: 'var(--success)' }}>
            ✓ {new Date(task.completed_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
      </div>
    </div>
  );
}

function KanbanColumn({ column, tasks, onEdit, onDelete }) {
  const { setNodeRef, isOver } = useSortable({
    id: `column-${column.id}`,
    data: { type: 'column', columnId: column.id },
    disabled: true,
  });

  return (
    <div
      ref={setNodeRef}
      className={`kanban-column ${column.id === 'revision' ? 'revision' : ''} ${isOver ? 'drag-over' : ''}`}
    >
      <div className="kanban-column-header">
        <div className="kanban-column-title">
          <span className="status-dot" style={{ background: column.color }}></span>
          {column.label}
        </div>
        <span className="kanban-column-count">{tasks.length}</span>
      </div>
      <SortableContext items={tasks.map(t => t.id.toString())} strategy={verticalListSortingStrategy}>
        <div className="kanban-column-body">
          {tasks.length === 0 && (
            <div className="empty-state" style={{ padding: '20px 10px' }}>
              <p style={{ fontSize: '0.78rem' }}>Sin tareas</p>
            </div>
          )}
          {tasks.map(task => (
            <SortableTaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

function TaskFormModal({ task, projects, onSave, onClose }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'pendiente',
    priority: task?.priority || 'media',
    assignee: task?.assignee || 'yo',
    project_id: task?.project_id || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({ ...form, project_id: form.project_id || null }, task?.id);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>{task ? 'Editar tarea' : 'Nueva tarea'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Título</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Título de la tarea" autoFocus />
          </div>
          <div className="form-group">
            <label>Descripción</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción breve" rows={3} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Prioridad</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
            <div className="form-group">
              <label>Asignado</label>
              <select value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}>
                <option value="yo">Yo</option>
                <option value="agente">Agente</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Estado</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {COLUMNS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Proyecto</label>
              <select value={form.project_id} onChange={(e) => setForm({ ...form, project_id: e.target.value })}>
                <option value="">Sin proyecto</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">{task ? 'Guardar' : 'Crear'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function KanbanPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const fetchTasks = useCallback(async () => {
    const res = await fetch('/api/tasks');
    const data = await res.json();
    setTasks(data);
  }, []);

  const fetchProjects = useCallback(async () => {
    const res = await fetch('/api/projects?active=true');
    const data = await res.json();
    setProjects(data);
  }, []);

  useEffect(() => {
    fetchTasks();
    fetchProjects();
  }, [fetchTasks, fetchProjects]);

  const handleSave = async (form, taskId) => {
    if (taskId) {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } else {
      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    }
    setShowForm(false);
    setEditingTask(null);
    fetchTasks();
  };

  const handleDelete = async () => {
    if (!deletingTask) return;
    await fetch(`/api/tasks/${deletingTask.id}`, { method: 'DELETE' });
    setDeletingTask(null);
    fetchTasks();
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = async (event) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const task = tasks.find(t => t.id.toString() === active.id);
    if (!task) return;

    let targetStatus = null;

    // Check if dropped directly on a column
    if (over.id.toString().startsWith('column-')) {
      targetStatus = over.id.replace('column-', '');
    } else {
      // Dropped on another task — find which column that task belongs to
      const overTask = tasks.find(t => t.id.toString() === over.id);
      if (overTask) {
        targetStatus = overTask.status;
      }
    }

    if (targetStatus && targetStatus !== task.status) {
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus }),
      });
      fetchTasks();
    }
  };

  const getColumnTasks = (columnId) => tasks.filter(t => t.status === columnId);
  const activeTask = tasks.find(t => t.id.toString() === activeId);

  return (
    <>
      <div className="page-header">
        <h2>Tablero Kanban</h2>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => { setEditingTask(null); setShowForm(true); }}>
            <Plus size={16} /> Nueva tarea
          </button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="kanban-board">
          {COLUMNS.map(column => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={getColumnTasks(column.id)}
              onEdit={(task) => { setEditingTask(task); setShowForm(true); }}
              onDelete={(task) => setDeletingTask(task)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="kanban-card" style={{ boxShadow: 'var(--shadow-lg)', opacity: 0.9 }}>
              <div className="kanban-card-title">{activeTask.title}</div>
              <span className={`priority-badge priority-${activeTask.priority}`}>{activeTask.priority}</span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {showForm && (
        <TaskFormModal
          task={editingTask}
          projects={projects}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditingTask(null); }}
        />
      )}

      {deletingTask && (
        <ConfirmDialog
          title="Eliminar tarea"
          message={`¿Quieres eliminar "${deletingTask.title}"? Esta acción no se puede deshacer.`}
          onConfirm={handleDelete}
          onCancel={() => setDeletingTask(null)}
        />
      )}
    </>
  );
}
