'use client';

import { useState, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Plus, Search, Grid3X3, List, FileText, ArrowLeft, Pencil, Trash2, Eye, X } from 'lucide-react';
import ConfirmDialog from '@/components/ConfirmDialog';

function DocumentEditor({ document, projects, categories, onSave, onClose, onAddCategory }) {
  const [form, setForm] = useState({
    title: document?.title || '',
    content: document?.content || '',
    category: document?.category || 'otro',
    project_id: document?.project_id || '',
  });
  const [newCat, setNewCat] = useState('');
  const [showNewCat, setShowNewCat] = useState(false);
  const [preview, setPreview] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({ ...form, project_id: form.project_id || null }, document?.id);
  };

  const handleAddCategory = async () => {
    if (!newCat.trim()) return;
    await fetch('/api/document-categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCat.trim() }),
    });
    setForm({ ...form, category: newCat.trim().toLowerCase() });
    setShowNewCat(false);
    setNewCat('');
    onAddCategory();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn-icon" onClick={onClose}><ArrowLeft size={20} /></button>
          <h3 style={{ fontSize: '1.1rem' }}>{document ? 'Editar documento' : 'Nuevo documento'}</h3>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`btn btn-sm ${preview ? 'btn-secondary' : 'btn-ghost'}`} onClick={() => setPreview(!preview)}>
            <Eye size={14} /> {preview ? 'Editor' : 'Vista previa'}
          </button>
          <button className="btn btn-primary btn-sm" onClick={handleSubmit}>Guardar</button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input 
            value={form.title} 
            onChange={(e) => setForm({ ...form, title: e.target.value })} 
            placeholder="Título del documento" 
            autoFocus
            style={{ fontSize: '1.2rem', fontWeight: 600, border: 'none', borderBottom: '1px solid var(--border-color)', borderRadius: 0, paddingLeft: 0 }}
          />
        </div>
        <div className="form-row" style={{ marginBottom: 16 }}>
          <div className="form-group">
            <label>Categoría</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={{ flex: 1 }}>
                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              {!showNewCat ? (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowNewCat(true)}>+ Nueva</button>
              ) : (
                <div style={{ display: 'flex', gap: 4 }}>
                  <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Nombre" style={{ width: 120 }} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCategory())} />
                  <button type="button" className="btn btn-sm btn-primary" onClick={handleAddCategory}>OK</button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowNewCat(false)}>✕</button>
                </div>
              )}
            </div>
          </div>
          <div className="form-group">
            <label>Proyecto</label>
            <select value={form.project_id} onChange={(e) => setForm({ ...form, project_id: e.target.value })}>
              <option value="">Sin proyecto</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>

        {preview ? (
          <div className="document-editor-preview" style={{ minHeight: 400, padding: 24 }}>
            <div className="markdown-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{form.content || '*Sin contenido*'}</ReactMarkdown>
            </div>
          </div>
        ) : (
          <div className="document-editor" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Escribe en markdown..."
              style={{ height: 'calc(100vh - 300px)', fontFamily: "'Courier New', monospace", fontSize: '0.82rem', resize: 'none' }}
            />
            <div className="document-editor-preview" style={{ overflow: 'auto' }}>
              <div className="markdown-content" style={{ fontSize: '0.85rem' }}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{form.content || '*Vista previa*'}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

function DocumentReader({ document, onClose, onEdit }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn-icon" onClick={onClose}><ArrowLeft size={20} /></button>
          <div>
            <h2 style={{ fontSize: '1.3rem' }}>{document.title}</h2>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 4 }}>
              <span className="tag">{document.category}</span>
              {document.project_name && (
                <span className="tag" style={{ background: `${document.project_color}22`, color: document.project_color }}>
                  {document.project_name}
                </span>
              )}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Creado: {new Date(document.created_at).toLocaleDateString('es-ES')}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Editado: {new Date(document.updated_at).toLocaleDateString('es-ES')}
              </span>
            </div>
          </div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => onEdit(document)}>
          <Pencil size={14} /> Editar
        </button>
      </div>
      <div className="card" style={{ padding: 32 }}>
        <div className="markdown-content">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{document.content || '*Sin contenido*'}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

export default function DocumentosPage() {
  const [documents, setDocuments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [editingDoc, setEditingDoc] = useState(null);
  const [viewingDoc, setViewingDoc] = useState(null);
  const [creating, setCreating] = useState(false);
  const [deletingDoc, setDeletingDoc] = useState(null);

  const fetchDocuments = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterCategory) params.set('category', filterCategory);
    const res = await fetch(`/api/documents?${params}`);
    const data = await res.json();
    setDocuments(data);
  }, [search, filterCategory]);

  const fetchCategories = useCallback(async () => {
    const res = await fetch('/api/document-categories');
    const data = await res.json();
    setCategories(data);
  }, []);

  const fetchProjects = useCallback(async () => {
    const res = await fetch('/api/projects?active=true');
    const data = await res.json();
    setProjects(data);
  }, []);

  useEffect(() => { fetchDocuments(); fetchCategories(); fetchProjects(); }, [fetchDocuments, fetchCategories, fetchProjects]);

  const handleSave = async (form, docId) => {
    if (docId) {
      await fetch(`/api/documents/${docId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } else {
      await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    }
    setEditingDoc(null);
    setCreating(false);
    fetchDocuments();
  };

  const handleDelete = async () => {
    if (!deletingDoc) return;
    await fetch(`/api/documents/${deletingDoc.id}`, { method: 'DELETE' });
    setDeletingDoc(null);
    fetchDocuments();
  };

  // Show editor
  if (creating || editingDoc) {
    return (
      <DocumentEditor
        document={editingDoc}
        projects={projects}
        categories={categories}
        onSave={handleSave}
        onClose={() => { setEditingDoc(null); setCreating(false); }}
        onAddCategory={fetchCategories}
      />
    );
  }

  // Show reader
  if (viewingDoc) {
    return (
      <DocumentReader
        document={viewingDoc}
        onClose={() => setViewingDoc(null)}
        onEdit={(doc) => { setViewingDoc(null); setEditingDoc(doc); }}
      />
    );
  }

  const getPreview = (content) => {
    if (!content) return 'Sin contenido';
    return content.replace(/[#*_`\[\]>]/g, '').substring(0, 150);
  };

  return (
    <>
      <div className="page-header">
        <h2>Documentos</h2>
        <div className="page-header-actions">
          <div className="view-toggle">
            <button className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')}>
              <Grid3X3 size={14} />
            </button>
            <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}>
              <List size={14} />
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => setCreating(true)}>
            <Plus size={16} /> Nuevo documento
          </button>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <Search size={16} />
          <input placeholder="Buscar documentos..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
          <option value="">Todas las categorías</option>
          {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      {documents.length === 0 ? (
        <div className="empty-state">
          <FileText size={48} />
          <p>No hay documentos aún</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="documents-grid">
          {documents.map(doc => (
            <div key={doc.id} className="document-card" onClick={() => setViewingDoc(doc)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h4>{doc.title}</h4>
                <div style={{ display: 'flex', gap: 2, flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                  <button className="btn-icon" onClick={() => setEditingDoc(doc)}><Pencil size={13} /></button>
                  <button className="btn-icon" onClick={() => setDeletingDoc(doc)}><Trash2 size={13} /></button>
                </div>
              </div>
              <div className="document-card-meta">
                <span className="tag">{doc.category}</span>
                {doc.project_name && <span style={{ color: doc.project_color }}>{doc.project_name}</span>}
                <span>{new Date(doc.updated_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}</span>
              </div>
              <div className="document-card-preview">{getPreview(doc.content)}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="documents-list">
          {documents.map(doc => (
            <div key={doc.id} className="document-card" onClick={() => setViewingDoc(doc)} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <FileText size={20} style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <h4 style={{ marginBottom: 2 }}>{doc.title}</h4>
                <div className="document-card-preview" style={{ WebkitLineClamp: 1 }}>{getPreview(doc.content)}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
                <span className="tag">{doc.category}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {new Date(doc.updated_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                </span>
                <div style={{ display: 'flex', gap: 2 }} onClick={(e) => e.stopPropagation()}>
                  <button className="btn-icon" onClick={() => setEditingDoc(doc)}><Pencil size={13} /></button>
                  <button className="btn-icon" onClick={() => setDeletingDoc(doc)}><Trash2 size={13} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {deletingDoc && (
        <ConfirmDialog
          title="Eliminar documento"
          message={`¿Quieres eliminar "${deletingDoc.title}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeletingDoc(null)}
        />
      )}
    </>
  );
}
