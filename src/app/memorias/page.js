'use client';

import { useState, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Plus, Search, ChevronDown, ChevronRight, Pencil, Trash2, Brain, BookOpen } from 'lucide-react';
import ConfirmDialog from '@/components/ConfirmDialog';

const CATEGORIES = [
  { id: 'conversacion', label: 'Conversación', color: 'var(--category-conversacion)' },
  { id: 'decision', label: 'Decisión', color: 'var(--category-decision)' },
  { id: 'insight', label: 'Insight', color: 'var(--category-insight)' },
  { id: 'nota', label: 'Nota', color: 'var(--category-nota)' },
];

function MemoryForm({ memory, projects, onSave, onClose }) {
  const [form, setForm] = useState({
    title: memory?.title || '',
    content: memory?.content || '',
    category: memory?.category || 'nota',
    project_id: memory?.project_id || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({ ...form, project_id: form.project_id || null }, memory?.id);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 600 }}>
        <h3>{memory ? 'Editar memoria' : 'Nueva memoria'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Título</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Título de la memoria" autoFocus />
          </div>
          <div className="form-group">
            <label>Contenido (Markdown)</label>
            <textarea 
              value={form.content} 
              onChange={(e) => setForm({ ...form, content: e.target.value })} 
              placeholder="Escribe en markdown..." 
              rows={8}
              style={{ fontFamily: "'Courier New', monospace", fontSize: '0.82rem' }}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Categoría</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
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
            <button type="submit" className="btn btn-primary">{memory ? 'Guardar' : 'Crear'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function LongTermEditor({ entries, onSave, onCreateEntry }) {
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    if (selectedEntry) {
      setContent(selectedEntry.content);
      setTitle(selectedEntry.title);
    }
  }, [selectedEntry]);

  const handleSave = async () => {
    await fetch(`/api/long-term-memory/${selectedEntry.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content }),
    });
    setEditing(false);
    onSave();
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    await fetch('/api/long-term-memory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle, content: '# ' + newTitle + '\n\nEscribe aquí...' }),
    });
    setShowNewForm(false);
    setNewTitle('');
    onCreateEntry();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h4 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOpen size={18} /> Memoria a largo plazo
        </h4>
        <button className="btn btn-sm btn-secondary" onClick={() => setShowNewForm(true)}>
          <Plus size={14} /> Nueva entrada
        </button>
      </div>

      {showNewForm && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <input 
            value={newTitle} 
            onChange={(e) => setNewTitle(e.target.value)} 
            placeholder="Título de la entrada" 
            autoFocus 
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <button className="btn btn-sm btn-primary" onClick={handleCreate}>Crear</button>
          <button className="btn btn-sm btn-ghost" onClick={() => setShowNewForm(false)}>✕</button>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="empty-state" style={{ padding: 20 }}>
          <BookOpen size={32} />
          <p>Sin entradas de largo plazo</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {entries.map(entry => (
            <div 
              key={entry.id} 
              className="card" 
              style={{ cursor: 'pointer', padding: 12, ...(selectedEntry?.id === entry.id ? { borderColor: 'var(--accent)' } : {}) }}
              onClick={() => { setSelectedEntry(entry); setEditing(false); }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{entry.title}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Editado: {new Date(entry.updated_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedEntry && (
        <div style={{ marginTop: 20, borderTop: '1px solid var(--border-color)', paddingTop: 16 }}>
          {editing ? (
            <>
              <div className="form-group">
                <label>Título</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <textarea 
                value={content} 
                onChange={(e) => setContent(e.target.value)}
                style={{ height: 300, fontFamily: "'Courier New', monospace", fontSize: '0.82rem', resize: 'vertical' }}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button className="btn btn-primary btn-sm" onClick={handleSave}>Guardar</button>
                <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancelar</button>
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h5>{selectedEntry.title}</h5>
                <button className="btn btn-sm btn-secondary" onClick={() => setEditing(true)}>
                  <Pencil size={13} /> Editar
                </button>
              </div>
              <div className="markdown-content" style={{ fontSize: '0.85rem' }}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{selectedEntry.content}</ReactMarkdown>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function MemoriasPage() {
  const [memories, setMemories] = useState([]);
  const [longTermEntries, setLongTermEntries] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingMemory, setEditingMemory] = useState(null);
  const [deletingMemory, setDeletingMemory] = useState(null);
  const [activeTab, setActiveTab] = useState('daily');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [expandedDates, setExpandedDates] = useState({});

  const fetchMemories = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterCategory) params.set('category', filterCategory);
    if (filterProject) params.set('project_id', filterProject);
    const res = await fetch(`/api/memories?${params}`);
    const data = await res.json();
    setMemories(data);
  }, [search, filterCategory, filterProject]);

  const fetchLongTerm = useCallback(async () => {
    const res = await fetch('/api/long-term-memory');
    const data = await res.json();
    setLongTermEntries(data);
  }, []);

  const fetchProjects = useCallback(async () => {
    const res = await fetch('/api/projects?active=true');
    const data = await res.json();
    setProjects(data);
  }, []);

  useEffect(() => { fetchMemories(); fetchLongTerm(); fetchProjects(); }, [fetchMemories, fetchLongTerm, fetchProjects]);

  const handleSave = async (form, memoryId) => {
    if (memoryId) {
      await fetch(`/api/memories/${memoryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } else {
      await fetch('/api/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    }
    setShowForm(false);
    setEditingMemory(null);
    fetchMemories();
  };

  const handleDelete = async () => {
    if (!deletingMemory) return;
    await fetch(`/api/memories/${deletingMemory.id}`, { method: 'DELETE' });
    setDeletingMemory(null);
    fetchMemories();
  };

  // Group memories by date
  const grouped = memories.reduce((acc, m) => {
    const dateKey = m.created_at.substring(0, 10);
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(m);
    return acc;
  }, {});

  const toggleDate = (dateKey) => {
    setExpandedDates(prev => ({ ...prev, [dateKey]: !prev[dateKey] }));
  };

  return (
    <>
      <div className="page-header">
        <h2>Memorias</h2>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => { setEditingMemory(null); setShowForm(true); }}>
            <Plus size={16} /> Nueva memoria
          </button>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'daily' ? 'active' : ''}`} onClick={() => setActiveTab('daily')}>
          <Brain size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
          Memorias diarias
        </button>
        <button className={`tab ${activeTab === 'longterm' ? 'active' : ''}`} onClick={() => setActiveTab('longterm')}>
          <BookOpen size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
          Memoria a largo plazo
        </button>
      </div>

      {activeTab === 'daily' ? (
        <>
          <div className="filters-bar">
            <div className="search-box">
              <Search size={16} />
              <input 
                placeholder="Buscar memorias..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
              />
            </div>
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
              <option value="">Todas las categorías</option>
              {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
            <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)}>
              <option value="">Todos los proyectos</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          {Object.keys(grouped).length === 0 ? (
            <div className="empty-state">
              <Brain size={48} />
              <p>No hay memorias aún</p>
            </div>
          ) : (
            Object.entries(grouped).map(([dateKey, dateMemories]) => {
              const isExpanded = expandedDates[dateKey] !== false; // default expanded
              return (
                <div key={dateKey} className="memory-date-group">
                  <div className="memory-date-header" onClick={() => toggleDate(dateKey)}>
                    {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    {new Date(dateKey + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    <span className="kanban-column-count">{dateMemories.length}</span>
                  </div>
                  {isExpanded && dateMemories.map(m => (
                    <div key={m.id} className="memory-item">
                      <div className="memory-item-header">
                        <h5>{m.title}</h5>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn-icon" onClick={() => { setEditingMemory(m); setShowForm(true); }}>
                            <Pencil size={13} />
                          </button>
                          <button className="btn-icon" onClick={() => setDeletingMemory(m)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
                        <span className={`category-badge category-${m.category}`}>
                          {CATEGORIES.find(c => c.id === m.category)?.label || m.category}
                        </span>
                        {m.project_name && (
                          <span className="tag" style={{ background: `${m.project_color}22`, color: m.project_color, borderColor: `${m.project_color}44` }}>
                            {m.project_name}
                          </span>
                        )}
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {new Date(m.created_at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {m.content && (
                        <div className="markdown-content" style={{ fontSize: '0.82rem' }}>
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })
          )}
        </>
      ) : (
        <LongTermEditor 
          entries={longTermEntries} 
          onSave={() => fetchLongTerm()} 
          onCreateEntry={() => fetchLongTerm()} 
        />
      )}

      {showForm && (
        <MemoryForm
          memory={editingMemory}
          projects={projects}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditingMemory(null); }}
        />
      )}

      {deletingMemory && (
        <ConfirmDialog
          title="Eliminar memoria"
          message={`¿Quieres eliminar "${deletingMemory.title}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeletingMemory(null)}
        />
      )}
    </>
  );
}
